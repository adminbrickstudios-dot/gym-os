-- Pantalla de la puerta (19/12, etapa 2 del plan) · un monitor mirando al socio, sin menú ni botones, que se vincula con un código de 6 dígitos a
-- una sede y muestra lo que pasó en la puerta: PASÁ (verde o amarillo), UN MOMENTO (rojo, sin motivo ni deuda) o plan congelado, y vuelve sola al reposo.
-- Detrás de la llave "puerta_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.ingresos') is null or to_regclass('public.dominios_gimnasio') is null
     or to_regclass('public.coberturas') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, las entradas, los dominios o las coberturas';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''puerta_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''puerta_2'', ''titulo'', ''Pantalla de la puerta'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Un monitor mirando al socio que muestra si pasa o no, sin decir el motivo, y se vincula con un código.'',\n'
      || E'      ''novedad'', ''Ahora podés poner un monitor en la puerta que le dice al socio si pasa.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'puerta_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create table if not exists public.pantallas_puerta (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  sede_id uuid references public.sedes(id) on delete set null,
  nombre text check (nombre is null or length(trim(nombre)) between 1 and 60),
  codigo text check (codigo is null or codigo ~ '^[0-9]{6}$'),
  token_hash text not null unique,
  reposo_segundos int not null default 8 check (reposo_segundos between 3 and 60),
  sonido boolean not null default true,
  creado_en timestamptz not null default now(),
  vinculada_en timestamptz,
  revocada_en timestamptz,
  check ((vinculada_en is null) = (sede_id is null) or revocada_en is not null)
);
create unique index if not exists pantallas_puerta_codigo_pendiente on public.pantallas_puerta (gimnasio_id, codigo) where codigo is not null;
alter table public.pantallas_puerta enable row level security;
revoke all on table public.pantallas_puerta from public, anon, authenticated;
grant all on table public.pantallas_puerta to service_role;

-- La pantalla (anónima, por el dominio del gimnasio) pide un código para vincularse. Devuelve el código (se muestra en grande) y su llave secreta.
create or replace function public.puerta_pantalla_nueva(p_host text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; cod text; tok text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''); intentos int := 0;
begin
  select d.gimnasio_id into g from public.dominios_gimnasio d where d.host = lower(p_host);
  if g is null or not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g and f.clave = 'puerta_2' and f.activa) then
    raise exception 'Esta pantalla no está disponible.';
  end if;
  if (select count(*) from public.pantallas_puerta p where p.gimnasio_id = g and p.vinculada_en is null and p.creado_en > now() - interval '1 hour') >= 20 then
    raise exception 'Hay demasiadas pantallas esperando. Probá en un rato.';
  end if;
  delete from public.pantallas_puerta p where p.gimnasio_id = g and p.vinculada_en is null and p.creado_en < now() - interval '15 minutes';
  loop
    cod := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.pantallas_puerta p where p.gimnasio_id = g and p.codigo = cod);
    intentos := intentos + 1; if intentos > 20 then raise exception 'No se pudo armar el código. Probá de nuevo.'; end if;
  end loop;
  insert into public.pantallas_puerta (gimnasio_id, codigo, token_hash) values (g, cod, encode(sha256(convert_to(tok, 'utf8')), 'hex'));
  return jsonb_build_object('codigo', cod, 'token', tok);
end $$;

-- Recepción vincula el código que ve en el monitor a una sede.
create or replace function public.vincular_pantalla_puerta(p_gimnasio_id uuid, p_codigo text, p_sede_id uuid, p_nombre text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare pid uuid; n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'puerta_2');
  if not exists (select 1 from public.sedes s where s.id = p_sede_id and s.gimnasio_id = p_gimnasio_id) then raise exception 'Elegí una sede de este gimnasio' using errcode = '22023'; end if;
  select p.id into pid from public.pantallas_puerta p
   where p.gimnasio_id = p_gimnasio_id and p.codigo = trim(coalesce(p_codigo, '')) and p.vinculada_en is null and p.revocada_en is null and p.creado_en > now() - interval '15 minutes';
  if pid is null then raise exception 'Ese código no existe o ya venció. Mirá el monitor: muestra uno nuevo.' using errcode = '22023'; end if;
  update public.pantallas_puerta set sede_id = p_sede_id, nombre = nullif(trim(coalesce(p_nombre, '')), ''), codigo = null, vinculada_en = now()
   where id = pid and vinculada_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo vincular la pantalla' using errcode = '22023'; end if;
  return pid;
end $$;

create or replace function public.desvincular_pantalla_puerta(p_gimnasio_id uuid, p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'puerta_2');
  update public.pantallas_puerta set revocada_en = now() where id = p_id and gimnasio_id = p_gimnasio_id and revocada_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'Esa pantalla no existe o ya estaba desvinculada' using errcode = '22023'; end if;
end $$;

create or replace function public.pantallas_puerta_gimnasio(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'puerta_2');
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nombre', coalesce(p.nombre, 'Pantalla'), 'sede', s.nombre, 'vinculada_en', p.vinculada_en) order by p.vinculada_en desc)
                     from public.pantallas_puerta p join public.sedes s on s.id = p.sede_id where p.gimnasio_id = p_gimnasio_id and p.vinculada_en is not null and p.revocada_en is null), '[]'::jsonb);
end $$;

-- Lo que muestra la pantalla: lo último que pasó en la puerta de su sede (últimos 12 s) o el reposo. NUNCA el motivo ni montos.
create or replace function public.puerta_pantalla_estado(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare p public.pantallas_puerta; i public.ingresos; zona text; nombre_g text; sede_n text; estado text; hasta date; entrenando int; clase_n text;
begin
  select * into p from public.pantallas_puerta where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'utf8')), 'hex');
  if not found or p.revocada_en is not null then raise exception 'Esta pantalla ya no está vinculada.' using errcode = '42501'; end if;
  if not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = p.gimnasio_id and f.clave = 'puerta_2' and f.activa) then raise exception 'Esta pantalla no está disponible.' using errcode = '42501'; end if;
  if p.vinculada_en is null then return jsonb_build_object('vinculada', false); end if;
  select g.nombre, g.zona_horaria into nombre_g, zona from public.gimnasios g where g.id = p.gimnasio_id;
  select s.nombre into sede_n from public.sedes s where s.id = p.sede_id;
  select * into i from public.ingresos x where x.gimnasio_id = p.gimnasio_id and x.sede_id = p.sede_id and x.anulado_en is null and x.momento > now() - interval '12 seconds' order by x.momento desc limit 1;
  select count(distinct x.socio_id)::int into entrenando from public.ingresos x
   where x.gimnasio_id = p.gimnasio_id and x.sede_id = p.sede_id and x.anulado_en is null and x.resultado <> 'rechazado' and x.momento > now() - interval '90 minutes';
  select a.nombre into clase_n from public.clases c join public.actividades a on a.id = c.actividad_id
   where c.gimnasio_id = p.gimnasio_id and c.sede_id = p.sede_id and c.cancelada_en is null and c.inicio <= now() and c.fin > now() order by c.inicio limit 1;
  if i.id is not null then
    estado := case when i.resultado = 'rechazado' or i.color in ('rojo', 'naranja') then 'no_pasa' when i.color = 'gris' then 'congelado' when i.color = 'amarillo' then 'pasa_aviso' else 'pasa' end;
    select max(c.hasta)::date into hasta from public.coberturas c where c.socio_id = i.socio_id and c.anulada_en is null;
  end if;
  return jsonb_build_object('vinculada', true, 'gimnasio', nombre_g, 'sede', sede_n, 'sonido', p.sonido, 'reposo_segundos', p.reposo_segundos,
    'ahora', now(), 'zona', zona, 'entrenando', entrenando, 'clase_ahora', clase_n,
    'ultimo', case when i.id is null then null else jsonb_build_object('id', i.id, 'estado', estado, 'en', i.momento,
        'nombre', case when estado in ('pasa', 'pasa_aviso') then (select split_part(trim(s.nombre), ' ', 1) from public.socios s where s.id = i.socio_id) end,
        'hasta', case when estado in ('pasa', 'pasa_aviso') then hasta end) end);
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.vincular_pantalla_puerta(uuid,text,uuid,text)', 'public.desvincular_pantalla_puerta(uuid,uuid)', 'public.pantallas_puerta_gimnasio(uuid)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
  revoke all on function public.puerta_pantalla_nueva(text) from public;
  revoke all on function public.puerta_pantalla_estado(text) from public;
  grant execute on function public.puerta_pantalla_nueva(text) to anon, authenticated, service_role;
  grant execute on function public.puerta_pantalla_estado(text) to anon, authenticated, service_role;
end $perm$;

do $v$
begin
  if position('''puerta_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: puerta_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'puerta_2' and not g.es_demo) then raise exception 'Verificación: puerta_2 no puede estar prendida en un gimnasio real'; end if;
  if not (select relrowsecurity from pg_class where oid = 'public.pantallas_puerta'::regclass) then raise exception 'Verificación: pantallas_puerta necesita RLS'; end if;
end $v$;
