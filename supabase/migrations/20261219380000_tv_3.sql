-- TV 3 (19/12, etapa 15 · C17) · (1) vincular la TV con un código de 6 dígitos (sin romper el link viejo), (2) un bloque de promos propio
-- (título, precio, hasta cuándo, imagen) y (3) el ranking de «los más constantes» cuenta días DISTINTOS (se prueba). Detrás de la llave que ya existe, "tv_2".
-- Aditiva e idempotente: el link /tv/activar?t=… sigue andando igual; no toca privado.vender ni privado.confirmar_venta.
do $g$ begin
  if to_regclass('public.pantallas_tv') is null or to_regprocedure('public.tv_bloques(text)') is null or to_regprocedure('public.configurar_tv_bloques(uuid, uuid, text[], time, time, int)') is null then
    raise exception 'Guarda: faltan las TVs o sus bloques';
  end if;
end $g$;

-- 1) Código de 6 dígitos: la TV lo muestra, el equipo lo escribe en el panel y la TV queda autorizada.
create table if not exists public.tv_codigos (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  codigo text not null check (codigo ~ '^[0-9]{6}$'),
  token_hash text not null unique,
  creado_en timestamptz not null default now(),
  usado_en timestamptz
);
create unique index if not exists tv_codigos_pendiente on public.tv_codigos (gimnasio_id, codigo) where usado_en is null;
alter table public.tv_codigos enable row level security;
revoke all on table public.tv_codigos from public, anon, authenticated;
grant all on table public.tv_codigos to service_role;

create or replace function public.tv_codigo_nuevo(p_host text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; cod text; tok text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''); intentos int := 0;
begin
  select d.gimnasio_id into g from public.dominios_gimnasio d where d.host = lower(coalesce(p_host, ''));
  if g is null or not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g and f.clave = 'tv_2' and f.activa) then
    raise exception 'Esta pantalla no está disponible.' using errcode = '42501';
  end if;
  if (select count(*) from public.tv_codigos c where c.gimnasio_id = g and c.usado_en is null and c.creado_en > now() - interval '1 hour') >= 20 then
    raise exception 'Hay demasiadas pantallas esperando. Probá en un rato.' using errcode = '54000';
  end if;
  delete from public.tv_codigos c where c.gimnasio_id = g and c.usado_en is null and c.creado_en < now() - interval '15 minutes';
  loop
    cod := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.tv_codigos c where c.gimnasio_id = g and c.codigo = cod and c.usado_en is null);
    intentos := intentos + 1; if intentos > 20 then raise exception 'No se pudo armar el código. Probá de nuevo.'; end if;
  end loop;
  insert into public.tv_codigos (gimnasio_id, codigo, token_hash) values (g, cod, encode(extensions.digest(tok, 'sha256'), 'hex'));
  return jsonb_build_object('codigo', cod, 'token', tok);
end $$;

create or replace function public.tv_vincular_codigo(p_gimnasio_id uuid, p_codigo text, p_sede_id uuid, p_nombre text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; c public.tv_codigos; nom text := nullif(trim(coalesce(p_nombre, '')), ''); v_id uuid; n int;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'tv_2');
  if nom is null or length(nom) > 40 then raise exception 'Ponele un nombre a la TV (hasta 40 letras).' using errcode = '22023'; end if;
  if not exists (select 1 from public.sedes s where s.id = p_sede_id and s.gimnasio_id = p_gimnasio_id) then raise exception 'Esa sede no es de este gimnasio.' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('gymos:tv:' || p_gimnasio_id::text, 0));
  if (select count(*) from public.pantallas_tv t where t.gimnasio_id = p_gimnasio_id and t.revocada_en is null) >= 10 then raise exception 'Hay 10 TVs: sacá alguna que no se use.' using errcode = '22023'; end if;
  select * into c from public.tv_codigos x where x.gimnasio_id = p_gimnasio_id and x.codigo = trim(coalesce(p_codigo, '')) and x.usado_en is null and x.creado_en > now() - interval '15 minutes' for update;
  if c.id is null then raise exception 'Ese código no existe o ya venció. Mirá la TV: muestra uno nuevo.' using errcode = '22023'; end if;
  insert into public.pantallas_tv (gimnasio_id, sede_id, nombre, token_hash, creado_por) values (p_gimnasio_id, p_sede_id, nom, c.token_hash, e.id) returning id into v_id;
  update public.tv_codigos set usado_en = now() where id = c.id and usado_en is null;
  get diagnostics n = row_count;
  if n <> 1 or v_id is null then raise exception 'No se pudo vincular la TV' using errcode = '22023'; end if;
  return v_id;
end $$;

-- La TV pregunta si ya la vincularon (con el token que le dimos). Sin datos del gimnasio.
create or replace function public.tv_codigo_estado(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare h text := encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex'); c public.tv_codigos;
begin
  if exists (select 1 from public.pantallas_tv t where t.token_hash = h and t.revocada_en is null) then return jsonb_build_object('vinculada', true); end if;
  select * into c from public.tv_codigos x where x.token_hash = h;
  if c.id is null or c.usado_en is not null or c.creado_en < now() - interval '15 minutes' then raise exception 'Ese código venció.' using errcode = '42501'; end if;
  return jsonb_build_object('vinculada', false);
end $$;

-- 2) Promos propias de la TV.
create table if not exists public.tv_promos (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  titulo text not null check (length(trim(titulo)) between 1 and 60),
  precio numeric(12, 2) check (precio is null or precio >= 0),
  hasta date,
  imagen_url text check (imagen_url is null or (imagen_url ~ '^https://[^ ]+$' and length(imagen_url) <= 500)),
  creado_por uuid references public.equipo(id) on delete set null,
  creado_en timestamptz not null default now(),
  quitado_en timestamptz
);
create index if not exists tv_promos_gimnasio on public.tv_promos (gimnasio_id) where quitado_en is null;
alter table public.tv_promos enable row level security;
revoke all on table public.tv_promos from public, anon, authenticated;
grant all on table public.tv_promos to service_role;

create or replace function public.guardar_tv_promo(p_gimnasio_id uuid, p_id uuid, p_titulo text, p_precio numeric, p_hasta date, p_imagen_url text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; v_id uuid := p_id; n int; t text := trim(coalesce(p_titulo, '')); img text := nullif(trim(coalesce(p_imagen_url, '')), '');
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'tv_2');
  if length(t) < 1 or length(t) > 60 then raise exception 'El título de la promo: de 1 a 60 letras.' using errcode = '22023'; end if;
  if p_precio is not null and p_precio < 0 then raise exception 'El precio no puede ser negativo.' using errcode = '22023'; end if;
  if img is not null and (img !~ '^https://[^ ]+$' or length(img) > 500) then raise exception 'La imagen tiene que ser un link que empiece con https://' using errcode = '22023'; end if;
  if v_id is null then
    if (select count(*) from public.tv_promos x where x.gimnasio_id = p_gimnasio_id and x.quitado_en is null) >= 12 then raise exception 'Hay 12 promos: sacá alguna.' using errcode = '22023'; end if;
    insert into public.tv_promos (gimnasio_id, titulo, precio, hasta, imagen_url, creado_por) values (p_gimnasio_id, t, p_precio, p_hasta, img, e.id) returning id into v_id;
  else
    update public.tv_promos set titulo = t, precio = p_precio, hasta = p_hasta, imagen_url = img where id = v_id and gimnasio_id = p_gimnasio_id and quitado_en is null;
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'Esa promo no existe o ya se sacó.' using errcode = '22023'; end if;
  end if;
  return v_id;
end $$;

create or replace function public.quitar_tv_promo(p_gimnasio_id uuid, p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'tv_2');
  update public.tv_promos set quitado_en = now() where id = p_id and gimnasio_id = p_gimnasio_id and quitado_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'Esa promo no existe o ya se sacó.' using errcode = '22023'; end if;
end $$;

create or replace function public.tv_promos_panel(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe']);
  perform privado.exigir_funcion(p_gimnasio_id, 'tv_2');
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'titulo', p.titulo, 'precio', p.precio, 'hasta', p.hasta, 'imagen_url', p.imagen_url,
                      'vencida', p.hasta is not null and p.hasta < (now() at time zone g.zona_horaria)::date) order by p.creado_en desc)
                     from public.tv_promos p join public.gimnasios g on g.id = p.gimnasio_id where p.gimnasio_id = p_gimnasio_id and p.quitado_en is null), '[]'::jsonb);
end $$;

-- tv_ajustes aceptaba solo 4 bloques: se amplía el chequeo para «promos» (idempotente; lo que ya estaba guardado sigue cumpliéndolo).
alter table public.tv_ajustes drop constraint if exists tv_ajustes_bloques_check;
alter table public.tv_ajustes add constraint tv_ajustes_bloques_check check (bloques <@ array['clase', 'constantes', 'cumples', 'novedades', 'promos'] and cardinality(bloques) >= 1);

-- Los bloques pueden incluir «promos». Misma regla que configurar_tv_bloques, con un bloque más.
create or replace function public.configurar_tv_bloques_2(p_gimnasio_id uuid, p_tv_id uuid, p_bloques text[], p_noche_desde time default null, p_noche_hasta time default null, p_rotar_segundos int default 12) returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'tv_2');
  if not exists (select 1 from public.pantallas_tv t where t.id = p_tv_id and t.gimnasio_id = p_gimnasio_id and t.revocada_en is null) then raise exception 'Esa TV no existe' using errcode = '22023'; end if;
  if p_bloques is null or cardinality(p_bloques) < 1 or not (p_bloques <@ array['clase', 'constantes', 'cumples', 'novedades', 'promos']) then raise exception 'Elegí al menos un bloque válido' using errcode = '22023'; end if;
  if (p_noche_desde is null) <> (p_noche_hasta is null) then raise exception 'El modo noche necesita desde y hasta' using errcode = '22023'; end if;
  if p_rotar_segundos is null or p_rotar_segundos < 5 or p_rotar_segundos > 60 then raise exception 'Cambia cada 5 a 60 segundos.' using errcode = '22023'; end if;
  insert into public.tv_ajustes (tv_id, gimnasio_id, bloques, noche_desde, noche_hasta, rotar_segundos) values (p_tv_id, p_gimnasio_id, p_bloques, p_noche_desde, p_noche_hasta, p_rotar_segundos)
  on conflict (tv_id) do update set bloques = excluded.bloques, noche_desde = excluded.noche_desde, noche_hasta = excluded.noche_hasta, rotar_segundos = excluded.rotar_segundos, actualizado_en = now();
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar' using errcode = '22023'; end if;
end $$;

-- Lo que rota en la TV: lo de tv_bloques + las promos vigentes (si el bloque está elegido y hay alguna; un bloque vacío no se dibuja).
create or replace function public.tv_bloques_2(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r jsonb := public.tv_bloques(p_token); t public.pantallas_tv; zona text;
begin
  if not coalesce((r ->> 'activa')::boolean, false) then return r; end if;
  select * into t from public.pantallas_tv where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  select g.zona_horaria into zona from public.gimnasios g where g.id = t.gimnasio_id;
  return r || jsonb_build_object('promos', case when r -> 'bloques' ? 'promos' then coalesce((
      select jsonb_agg(jsonb_build_object('titulo', p.titulo, 'precio', p.precio, 'hasta', p.hasta, 'imagen_url', p.imagen_url) order by p.creado_en desc)
        from public.tv_promos p where p.gimnasio_id = t.gimnasio_id and p.quitado_en is null and (p.hasta is null or p.hasta >= (now() at time zone zona)::date)), '[]'::jsonb) else '[]'::jsonb end);
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.tv_vincular_codigo(uuid,text,uuid,text)', 'public.guardar_tv_promo(uuid,uuid,text,numeric,date,text)', 'public.quitar_tv_promo(uuid,uuid)', 'public.tv_promos_panel(uuid)', 'public.configurar_tv_bloques_2(uuid,uuid,text[],time,time,int)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
  foreach f in array array['public.tv_codigo_nuevo(text)', 'public.tv_codigo_estado(text)', 'public.tv_bloques_2(text)'] loop
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to anon, authenticated, service_role', f);
  end loop;
end $perm$;

do $v$
declare f text;
begin
  foreach f in array array['public.tv_codigo_nuevo(text)', 'public.tv_vincular_codigo(uuid,text,uuid,text)', 'public.tv_codigo_estado(text)', 'public.guardar_tv_promo(uuid,uuid,text,numeric,date,text)',
                           'public.quitar_tv_promo(uuid,uuid)', 'public.tv_promos_panel(uuid)', 'public.configurar_tv_bloques_2(uuid,uuid,text[],time,time,int)', 'public.tv_bloques_2(text)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('public', f, 'execute') then raise exception 'Verificación: PUBLIC puede ejecutar %', f; end if;
  end loop;
  foreach f in array array['public.tv_vincular_codigo(uuid,text,uuid,text)', 'public.guardar_tv_promo(uuid,uuid,text,numeric,date,text)', 'public.quitar_tv_promo(uuid,uuid)', 'public.tv_promos_panel(uuid)', 'public.configurar_tv_bloques_2(uuid,uuid,text[],time,time,int)'] loop
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.tv_codigos'::regclass) or not (select relrowsecurity from pg_class where oid = 'public.tv_promos'::regclass) then raise exception 'Verificación: faltan RLS'; end if;
end $v$;
