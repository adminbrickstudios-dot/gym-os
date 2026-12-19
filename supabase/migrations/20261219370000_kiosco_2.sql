-- Kiosco 2 (19/12, etapa 15 · C16) · antirrebote de 2 minutos en la tablet: si el mismo socio toca otra vez en la MISMA tablet antes de 2 minutos,
-- no se anota nada y la tablet dice «Ya entraste hace 1 min». Detrás de la llave "kiosco_2" (apagada = se comporta exactamente como kiosco_entrar).
-- El QR firmado que cambia cada 30 s ya existe (mi_qr / validar_qr: vale en su ventana y la anterior, una sola vez); acá solo se prueba, en supabase/pruebas/kiosco-2.test.mjs.
-- Aditiva e idempotente: no toca kiosco_entrar, registrar_ingreso, privado.vender ni privado.confirmar_venta.
do $g$ begin
  if to_regprocedure('public.kiosco_entrar(text, text)') is null or to_regprocedure('privado.tablet_del_token(text)') is null or to_regprocedure('privado.validar_qr(uuid, text, timestamptz)') is null then
    raise exception 'Guarda: faltan el kiosco o la validación del QR';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''kiosco_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''kiosco_2'', ''titulo'', ''Tablet: antirrebote de 2 minutos'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Si alguien toca dos veces seguidas en la misma tablet, la segunda no anota otra entrada: dice «Ya entraste hace 1 min».'',\n'
      || E'      ''novedad'', ''La tablet no anota dos veces a quien toca de más.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'kiosco_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create or replace function public.kiosco_entrar_2(p_token text, p_codigo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.dispositivos; sid uuid; s public.socios; v public.veredicto_acceso; r jsonb; v_dni text; prev public.ingresos; v_min int;
begin
  d := privado.tablet_del_token(p_token);
  -- Sin la llave del gimnasio, es el kiosco de siempre.
  if not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = d.gimnasio_id and f.clave = 'kiosco_2' and f.activa) then
    return public.kiosco_entrar(p_token, p_codigo);
  end if;
  if (select count(*) from public.ingresos i where i.dispositivo_id = d.id and i.momento > now() - interval '1 minute') >= 30 then
    raise exception 'Demasiados intentos: esperá un minuto.' using errcode = '54000';
  end if;
  if exists (select 1 from public.configuracion_gimnasio c where c.gimnasio_id = d.gimnasio_id and 'nfc' = any (c.accesos_activos)) then
    select so.id into sid from public.socios so
     where so.gimnasio_id = d.gimnasio_id and so.llavero = privado.normalizar_llavero(p_codigo) and so.dado_de_baja_en is null;
  end if;
  if sid is not null then
    null;
  elsif trim(coalesce(p_codigo, '')) ~ '^GYMOS1\.' then
    if not exists (select 1 from public.configuracion_gimnasio c where c.gimnasio_id = d.gimnasio_id and 'qr_socio' = any (c.accesos_activos)) then
      raise exception 'Este gimnasio no usa QR: escribí tu DNI.' using errcode = '22023';
    end if;
    -- Un QR viejo (más de 2 ventanas de 30 s) o ya usado se rechaza acá, antes de mirar nada más.
    sid := privado.validar_qr(d.gimnasio_id, p_codigo, now());
  else
    v_dni := regexp_replace(coalesce(p_codigo, ''), '\D', '', 'g');
    if v_dni !~ '^[0-9]{6,9}$' then raise exception 'Escribí tu DNI, sin puntos.' using errcode = '22023'; end if;
    select so.id into sid from public.socios so where so.gimnasio_id = d.gimnasio_id and so.dni = v_dni and so.dado_de_baja_en is null;
    if sid is null then raise exception 'No encontramos ese DNI. Pasá por recepción.' using errcode = '22023'; end if;
  end if;
  select * into s from public.socios where id = sid;
  -- Mismo candado por socio que registrar_ingreso: dos toques a la vez se hacen de a uno.
  perform pg_advisory_xact_lock(hashtextextended('gymos:ingreso:' || sid::text, 0));
  select * into prev from public.ingresos i
   where i.socio_id = sid and i.anulado_en is null and i.dispositivo_id = d.id and i.via_acceso in ('kiosco', 'qr_socio', 'nfc')
     and i.resultado in ('entro', 'entro_modo_aviso', 'forzado') and i.momento > now() - interval '2 minutes' and i.momento <= now()
     and not exists (select 1 from public.salidas sa where sa.ingreso_id = i.id)
   order by i.momento desc limit 1;
  if prev.id is not null then
    v_min := greatest(floor(extract(epoch from (now() - prev.momento)) / 60)::int, 0);
    update public.dispositivos set ultimo_uso = now() where id = d.id;
    return jsonb_build_object('nombre', s.nombre, 'resultado', prev.resultado, 'repetido', true, 'antirrebote', true, 'color', prev.color,
      'texto', 'Ya entraste ' || case when v_min < 1 then 'hace menos de 1 min' else 'hace ' || v_min || ' min' end || ' ✓');
  end if;
  update public.dispositivos set ultimo_uso = now() where id = d.id;
  r := privado.registrar_ingreso(sid, d.sede_id, 'kiosco', null, d.id, null, null);
  v := privado.calcular_acceso(sid, now() - interval '1 second', d.sede_id);
  return jsonb_build_object('nombre', s.nombre, 'resultado', r ->> 'resultado', 'repetido', (r ->> 'repetido')::boolean,
    'color', coalesce(r #>> '{veredicto,color}', r ->> 'color', v.color),
    'texto', regexp_replace(replace(coalesce(r #>> '{veredicto,texto}', r ->> 'texto', v.texto), ' · avisale', ''), ' · debe [^·]*', '', 'g'));
end $$;

revoke all on function public.kiosco_entrar_2(text, text) from public;
grant execute on function public.kiosco_entrar_2(text, text) to anon, authenticated, service_role;

do $v$
begin
  if not exists (select 1 from pg_proc where oid = 'public.kiosco_entrar_2(text, text)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: kiosco_entrar_2 sin search_path vacío'; end if;
  if has_function_privilege('public', 'public.kiosco_entrar_2(text, text)', 'execute') then raise exception 'Verificación: PUBLIC puede ejecutar kiosco_entrar_2'; end if;
end $v$;
