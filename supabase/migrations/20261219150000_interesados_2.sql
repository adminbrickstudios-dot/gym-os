-- Interesados (19/12, etapa 9 del plan) · campañas con link propio (/i/{codigo}) y código para WhatsApp ("Hola, vengo por [A12]"),
-- lo invertido por campaña y por mes, y cuánto cuesta cada socio. Sin APIs pagas: Meta Lead Ads y WhatsApp Cloud API NO se conectan (decidido).
-- Detrás de la llave "interesados_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
-- Punto de entrada futuro (profesionalización): una función que cree el interesado por ID externo idempotente; hoy no existe y no se conecta nada.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.prospectos') is null or to_regclass('public.dominios_gimnasio') is null
     or to_regprocedure('privado.telefono_normalizado(text,text)') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, los interesados, los dominios o el normalizador de teléfonos';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''interesados_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''interesados_2'', ''titulo'', ''Campañas de interesados'', ''plata'', true,\n'
      || E'      ''explicacion'', ''Un link y un código por campaña, lo invertido en anuncios y cuánto te cuesta cada socio.'',\n'
      || E'      ''novedad'', ''Ahora cada campaña tiene su link y su código de WhatsApp, y ves cuánto te cuesta cada socio que llega por ella.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'interesados_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create table if not exists public.campanas_interesados (
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  codigo text not null check (codigo ~ '^[A-Z][A-Z0-9]{1,11}$'),
  nombre text not null check (length(trim(nombre)) between 1 and 80),
  canal text not null check (canal in ('instagram', 'whatsapp', 'anuncio', 'facebook', 'otro')),
  activa boolean not null default true,
  creado_en timestamptz not null default now(),
  primary key (gimnasio_id, codigo)
);
alter table public.campanas_interesados enable row level security;
revoke all on table public.campanas_interesados from public, anon, authenticated;
grant all on table public.campanas_interesados to service_role;

create table if not exists public.inversion_campana (
  gimnasio_id uuid not null,
  codigo text not null,
  mes date not null check (extract(day from mes) = 1),
  monto numeric(14,2) not null check (monto > 0),
  actualizado_en timestamptz not null default now(),
  primary key (gimnasio_id, codigo, mes),
  foreign key (gimnasio_id, codigo) references public.campanas_interesados(gimnasio_id, codigo) on delete cascade
);
alter table public.inversion_campana enable row level security;
revoke all on table public.inversion_campana from public, anon, authenticated;
grant all on table public.inversion_campana to service_role;

-- Crear o editar una campaña. Sin código, se arma uno solo (A1, A2, …).
create or replace function public.guardar_campana_interesados(p_gimnasio_id uuid, p_codigo text, p_nombre text, p_canal text, p_activa boolean default true) returns text
language plpgsql security definer set search_path = '' as $$
declare cod text := upper(nullif(trim(coalesce(p_codigo, '')), '')); n int;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'interesados_2');
  if p_nombre is null or length(trim(p_nombre)) = 0 then raise exception 'Escribí el nombre de la campaña' using errcode = '22023'; end if;
  if p_canal is null or p_canal not in ('instagram', 'whatsapp', 'anuncio', 'facebook', 'otro') then raise exception 'Elegí por dónde sale la campaña' using errcode = '22023'; end if;
  if cod is null then
    select coalesce(max(substring(codigo from 2)::int), 0) + 1 into n from public.campanas_interesados where gimnasio_id = p_gimnasio_id and codigo ~ '^A[0-9]+$';
    cod := 'A' || n;
  end if;
  if cod !~ '^[A-Z][A-Z0-9]{1,11}$' then raise exception 'El código: letras y números, sin espacios (por ejemplo A12)' using errcode = '22023'; end if;
  insert into public.campanas_interesados (gimnasio_id, codigo, nombre, canal, activa) values (p_gimnasio_id, cod, trim(p_nombre), p_canal, coalesce(p_activa, true))
  on conflict (gimnasio_id, codigo) do update set nombre = excluded.nombre, canal = excluded.canal, activa = excluded.activa;
  return cod;
end $$;

-- Lo invertido en una campaña en un mes (monto en blanco o cero lo saca).
create or replace function public.guardar_inversion_campana(p_gimnasio_id uuid, p_codigo text, p_mes date, p_monto numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare m date := date_trunc('month', p_mes)::date;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'interesados_2');
  if not exists (select 1 from public.campanas_interesados where gimnasio_id = p_gimnasio_id and codigo = upper(trim(p_codigo))) then raise exception 'Esa campaña no existe' using errcode = '42501'; end if;
  if p_monto is null or p_monto <= 0 then delete from public.inversion_campana where gimnasio_id = p_gimnasio_id and codigo = upper(trim(p_codigo)) and mes = m; return; end if;
  if p_monto > 100000000 then raise exception 'Ese monto es demasiado grande' using errcode = '22023'; end if;
  insert into public.inversion_campana (gimnasio_id, codigo, mes, monto) values (p_gimnasio_id, upper(trim(p_codigo)), m, p_monto)
  on conflict (gimnasio_id, codigo, mes) do update set monto = excluded.monto, actualizado_en = now();
end $$;

-- Cada campaña con lo que trajo (consultas, vinieron a probar, socios) y lo que costó (invertido y costo por socio).
create or replace function public.campanas_interesados_resumen(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'interesados_2');
  return coalesce((select jsonb_agg(x order by x->>'codigo') from (
    select jsonb_build_object('codigo', c.codigo, 'nombre', c.nombre, 'canal', c.canal, 'activa', c.activa,
      'consultas', coalesce(p.consultas, 0), 'vinieron', coalesce(p.vinieron, 0), 'socios', coalesce(p.socios, 0),
      'invertido', coalesce(i.total, 0),
      'costo_por_socio', case when coalesce(p.socios, 0) > 0 and coalesce(i.total, 0) > 0 then round(i.total / p.socios, 2) end,
      'meses', coalesce(i.meses, '{}'::jsonb)) as x
    from public.campanas_interesados c
    left join lateral (select count(*)::int consultas, count(*) filter (where estado in ('vino', 'socio'))::int vinieron, count(*) filter (where estado = 'socio')::int socios
                         from public.prospectos where gimnasio_id = c.gimnasio_id and campana = c.codigo) p on true
    left join lateral (select sum(monto) total, jsonb_object_agg(to_char(mes, 'YYYY-MM'), monto) meses from public.inversion_campana where gimnasio_id = c.gimnasio_id and codigo = c.codigo) i on true
    where c.gimnasio_id = p_gimnasio_id) t), '[]'::jsonb);
end $$;

-- Público (anónimo, como quiero_probar): el formulario de /i/{codigo}. El gimnasio sale del dominio; el interesado queda con su campaña.
create or replace function public.interesado_por_campana(p_host text, p_codigo text, p_nombre text, p_telefono text, p_interes text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; c public.campanas_interesados; tel text; nom text := trim(coalesce(p_nombre, '')); v_interes text := nullif(trim(coalesce(p_interes, '')), '');
        origen_p text;
begin
  select d.gimnasio_id into g from public.dominios_gimnasio d where d.host = lower(p_host);
  if g is null then raise exception 'No pudimos saber de qué gimnasio es este link.'; end if;
  if not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g and f.clave = 'interesados_2' and f.activa) then raise exception 'Este link no está disponible.'; end if;
  select * into c from public.campanas_interesados where gimnasio_id = g and codigo = upper(trim(coalesce(p_codigo, ''))) and activa;
  if not found then raise exception 'Este link no está disponible.'; end if;
  if length(nom) = 0 then raise exception 'Escribí tu nombre.'; end if;
  if length(nom) > 80 then raise exception 'El nombre es muy largo (hasta 80 letras).'; end if;
  if v_interes is not null and length(v_interes) > 200 then raise exception 'Lo que te interesa: hasta 200 letras.'; end if;
  begin tel := privado.telefono_normalizado(p_telefono, 'WhatsApp'); exception when others then raise exception 'Revisá el WhatsApp: con característica, por ejemplo 387 555 1234.'; end;
  if tel is null then raise exception 'Dejanos tu WhatsApp para escribirte.'; end if;
  origen_p := case c.canal when 'instagram' then 'instagram' when 'whatsapp' then 'whatsapp' when 'anuncio' then 'anuncio' when 'facebook' then 'facebook' else 'otro' end;
  if exists (select 1 from public.prospectos p where p.gimnasio_id = g and p.telefono = tel) then
    update public.prospectos p set nombre = nom, interes = coalesce(v_interes, p.interes), actualizado_en = now(), campana = coalesce(p.campana, c.codigo),
      estado = case when p.estado = 'no' then 'nuevo' else p.estado end where p.gimnasio_id = g and p.telefono = tel;
    return jsonb_build_object('ok', true, 'repetido', true);
  end if;
  if (select count(*) from public.prospectos p where p.gimnasio_id = g and p.origen <> 'recepcion' and p.creado_en > now() - interval '1 hour') >= 30 then
    raise exception 'Recibimos muchos pedidos en este momento. Probá en un rato o escribinos por WhatsApp.';
  end if;
  insert into public.prospectos (gimnasio_id, nombre, telefono, interes, origen, campana) values (g, nom, tel, v_interes, origen_p, c.codigo);
  return jsonb_build_object('ok', true, 'repetido', false);
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.guardar_campana_interesados(uuid,text,text,text,boolean)', 'public.guardar_inversion_campana(uuid,text,date,numeric)', 'public.campanas_interesados_resumen(uuid)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
  revoke all on function public.interesado_por_campana(text, text, text, text, text) from public;
  grant execute on function public.interesado_por_campana(text, text, text, text, text) to anon, authenticated, service_role;
end $perm$;

do $v$
begin
  if position('''interesados_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: interesados_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'interesados_2' and not g.es_demo) then
    raise exception 'Verificación: interesados_2 no puede estar prendida en un gimnasio real';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'public.campanas_interesados'::regclass) or not (select relrowsecurity from pg_class where oid = 'public.inversion_campana'::regclass) then raise exception 'Verificación: las tablas nuevas necesitan RLS'; end if;
end $v$;
