-- Sueldos 2 (19/12, etapa 15 · C12) · pagar un sueldo o un adelanto deja UN gasto «sueldos» en el Resultado, con motivo obligatorio, y se puede bajar el recibo.
-- Se apoya en lo que ya existe (reglas fijo/por hora/por clase, pagar_profe, adelanto_equipo, anular_pago_profe) SIN modificarlo: acá solo se agrega
-- el gasto vinculado, el candado por persona, el motivo y el recibo. Solo el dueño; sin permisos nuevos. Detrás de la llave "sueldos_2".
-- Si el pago fue en efectivo, el gasto queda atado al MISMO retiro de caja (índice único de gastos): el Resultado lo cuenta una sola vez. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('public.pagar_profe(uuid, uuid, date, numeric, text, text, uuid, text)') is null or to_regprocedure('public.adelanto_equipo(uuid, uuid, date, numeric, text, text, uuid, text)') is null
     or to_regprocedure('public.anular_pago_profe(uuid, text, uuid)') is null or to_regclass('public.gastos') is null then
    raise exception 'Guarda: faltan los pagos de sueldos o los gastos';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''sueldos_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''sueldos_2'', ''titulo'', ''Sueldos: el pago queda como gasto, con motivo y recibo'', ''plata'', true,\n'
      || E'      ''explicacion'', ''Al pagar un sueldo o un adelanto queda anotado como gasto «Sueldos» del mes (una sola vez, aunque salga de la caja), con el motivo que escribas, y se puede bajar el recibo. Solo el dueño.'',\n'
      || E'      ''novedad'', ''Pagar un sueldo lo suma a los gastos del mes y da un recibo descargable.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'sueldos_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

alter table public.gastos add column if not exists pago_profe_id uuid;
create unique index if not exists gastos_pago_profe on public.gastos (gimnasio_id, pago_profe_id) where pago_profe_id is not null;

create or replace function public.pagar_sueldo(p_gimnasio_id uuid, p_persona_id uuid, p_mes date, p_monto numeric, p_medio text, p_motivo text,
                                               p_turno_id uuid, p_clave text, p_tipo text default 'pago') returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_eq public.equipo; v_motivo text := trim(coalesce(p_motivo, '')); v_pago uuid; v_zona text; v_hoy date; v_nom text; v_mov uuid; v_monto numeric; v_mes date;
begin
  v_eq := privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'sueldos_2');
  if length(v_motivo) < 3 or length(v_motivo) > 120 then raise exception 'Escribí el motivo del pago (de 3 a 120 letras).' using errcode = '22023'; end if;
  if p_clave is null or length(p_clave) < 8 then raise exception 'Falta la clave que evita pagar dos veces.' using errcode = '22023'; end if;
  if p_tipo not in ('pago', 'adelanto') then raise exception 'Es un pago o un adelanto.' using errcode = '22023'; end if;
  -- Candado por persona: dos pagos a la vez a la misma persona se hacen de a uno.
  perform pg_advisory_xact_lock(hashtextextended('gymos:sueldo:' || coalesce(p_persona_id::text, ''), 0));
  if p_tipo = 'pago' then
    v_pago := public.pagar_profe(p_gimnasio_id, p_persona_id, p_mes, p_monto, p_medio, v_motivo, p_turno_id, p_clave);
  else
    v_pago := public.adelanto_equipo(p_gimnasio_id, p_persona_id, p_mes, p_monto, p_medio, v_motivo, p_turno_id, p_clave);
  end if;
  if v_pago is null then raise exception 'No se pudo registrar el pago.'; end if;
  if not exists (select 1 from public.gastos x where x.gimnasio_id = p_gimnasio_id and x.pago_profe_id = v_pago) then
    select g.zona_horaria into v_zona from public.gimnasios g where g.id = p_gimnasio_id;
    v_hoy := (now() at time zone v_zona)::date;
    select q.nombre into v_nom from public.equipo q where q.id = p_persona_id;
    select pp.monto, pp.movimiento_caja_id, pp.mes into v_monto, v_mov, v_mes from public.pagos_profe pp where pp.id = v_pago;
    insert into public.gastos (gimnasio_id, mes, fecha, categoria, detalle, monto, creado_por, movimiento_caja_id, pago_profe_id)
    values (p_gimnasio_id, date_trunc('month', v_hoy)::date, v_hoy, 'sueldos',
            left((case when p_tipo = 'adelanto' then 'Adelanto: ' else 'Sueldo: ' end) || v_nom || ' · ' || to_char(v_mes, 'MM/YYYY'), 120), v_monto, v_eq.id, v_mov, v_pago);
  end if;
  return v_pago;
end $$;

create or replace function public.anular_sueldo(p_pago_id uuid, p_motivo text, p_turno_id uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_g uuid; v_eq public.equipo;
begin
  select pp.gimnasio_id into v_g from public.pagos_profe pp where pp.id = p_pago_id;
  if v_g is null then raise exception 'Sin permiso o pago inexistente' using errcode = '42501'; end if;
  v_eq := privado.exigir_equipo(v_g, array['dueno']);
  perform privado.exigir_funcion(v_g, 'sueldos_2');
  perform pg_advisory_xact_lock(hashtextextended('gymos:sueldo:' || (select pp.profe_id::text from public.pagos_profe pp where pp.id = p_pago_id), 0));
  perform public.anular_pago_profe(p_pago_id, p_motivo, p_turno_id);
  update public.gastos set anulado_en = now(), anulado_por = v_eq.id where gimnasio_id = v_g and pago_profe_id = p_pago_id and anulado_en is null;
end $$;

create or replace function public.recibo_sueldo(p_pago_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_p public.pagos_profe; v_gym text; v_per record; v_por text;
begin
  select * into v_p from public.pagos_profe where id = p_pago_id;
  if not found then raise exception 'Sin permiso o pago inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(v_p.gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(v_p.gimnasio_id, 'sueldos_2');
  select g.nombre into v_gym from public.gimnasios g where g.id = v_p.gimnasio_id;
  select q.nombre, q.rol into v_per from public.equipo q where q.id = v_p.profe_id;
  select q.nombre into v_por from public.equipo q where q.id = v_p.pagado_por;
  return jsonb_build_object('numero', upper(left(v_p.id::text, 8)), 'gimnasio', v_gym, 'persona', v_per.nombre, 'rol', v_per.rol, 'tipo', v_p.tipo, 'mes', v_p.mes,
    'monto', v_p.monto, 'medio', v_p.medio, 'motivo', v_p.nota, 'pagado_en', v_p.pagado_en, 'pagado_por', v_por,
    'anulado', v_p.anulado_en is not null, 'anulado_motivo', v_p.anulado_motivo);
end $$;

revoke all on function public.pagar_sueldo(uuid, uuid, date, numeric, text, text, uuid, text, text), public.anular_sueldo(uuid, text, uuid), public.recibo_sueldo(uuid) from public, anon, authenticated;
grant execute on function public.pagar_sueldo(uuid, uuid, date, numeric, text, text, uuid, text, text), public.anular_sueldo(uuid, text, uuid), public.recibo_sueldo(uuid) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.pagar_sueldo(uuid, uuid, date, numeric, text, text, uuid, text, text)', 'public.anular_sueldo(uuid, text, uuid)', 'public.recibo_sueldo(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if position('''sueldos_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: sueldos_2 no quedó en el catálogo'; end if;
end $v$;
