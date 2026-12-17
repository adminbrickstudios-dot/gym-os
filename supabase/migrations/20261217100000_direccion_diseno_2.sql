-- Las llaves prendidas del gimnasio (17/12) viajan con la dirección, como pista_semaforo: leerlas aparte sumaba un viaje a la base en todas las
-- pantallas del panel, también con la llave apagada. Una sola columna para todas (diseno_2, caja_2 y las que sigan): una llave nueva no toca estas funciones.
-- EXPANDIR: una columna más al FINAL; el código anterior lee por nombre y no la usa.
do $g$ begin
  if to_regprocedure('public.gimnasio_por_host(text)') is null or to_regprocedure('public.gimnasio_por_slug(text)') is null then
    raise exception 'Guarda: faltan gimnasio_por_host / gimnasio_por_slug';
  end if;
end $g$;

drop function if exists public.gimnasio_por_host(text);
create function public.gimnasio_por_host(p_host text)
 returns table(gimnasio_id uuid, slug text, nombre text, zona_horaria text, logo_path text, favicon_path text, color_acento text, color_fondo text, estilo text, modo text, semaforo boolean, organizacion boolean, llaves text[])
 language sql stable security definer set search_path = ''
as $f$
  select g.id, g.slug, g.nombre, g.zona_horaria, c.logo_path, c.favicon_path, c.color_acento, c.color_fondo, c.estilo, c.modo,
         coalesce((select f.activa from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.clave = 'pista_semaforo'), false),
         coalesce((select f.activa from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.clave = 'pase_2_organizacion'), false),
         array(select f.clave from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.activa order by f.clave)
    from public.dominios_gimnasio d
    join public.gimnasios g on g.id = d.gimnasio_id
    join public.configuracion_gimnasio c on c.gimnasio_id = g.id
   where d.host = lower(p_host)
$f$;

drop function if exists public.gimnasio_por_slug(text);
create function public.gimnasio_por_slug(p_slug text)
 returns table(gimnasio_id uuid, slug text, nombre text, zona_horaria text, logo_path text, favicon_path text, color_acento text, color_fondo text, host text, estilo text, modo text, semaforo boolean, organizacion boolean, llaves text[])
 language sql stable security definer set search_path = ''
as $f$
  select g.id, g.slug, g.nombre, g.zona_horaria, c.logo_path, c.favicon_path, c.color_acento, c.color_fondo,
         (select d.host from public.dominios_gimnasio d where d.gimnasio_id = g.id
           order by (d.tipo = 'propio') desc, d.creado_en limit 1), c.estilo, c.modo,
         coalesce((select f.activa from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.clave = 'pista_semaforo'), false),
         coalesce((select f.activa from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.clave = 'pase_2_organizacion'), false),
         array(select f.clave from public.funciones_nuevas_gimnasio f where f.gimnasio_id = g.id and f.activa order by f.clave)
    from public.gimnasios g
    join public.configuracion_gimnasio c on c.gimnasio_id = g.id
   where g.slug = lower(p_slug)
$f$;

revoke all on function public.gimnasio_por_host(text), public.gimnasio_por_slug(text) from public;
grant execute on function public.gimnasio_por_host(text), public.gimnasio_por_slug(text) to anon, authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.gimnasio_por_host(text)', 'public.gimnasio_por_slug(text)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if not has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: el proxy (anon) no puede ejecutar %', f; end if;
    if position('llaves' in pg_get_functiondef(f::regprocedure)) = 0 then raise exception 'Verificación: % sin las llaves', f; end if;
  end loop;
  if (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname in ('gimnasio_por_host', 'gimnasio_por_slug')) <> 2 then
    raise exception 'Verificación: quedó más de una versión de gimnasio_por_host/slug';
  end if;
end $v$;
