-- Vuelta grande 29/11 · ítem 2 · Navegación: lateral con lo principal + "Manejo". Qué va en el lateral sale de datos, por gimnasio y por rol:
-- configuracion_gimnasio.lateral_principal = {"dueno": ["entrada","hoy","socios","caja"], "recepcion": [...]} (null o sin la clave del rol =
-- lo de siempre). Lo cambia solo el dueño (guardar_lateral); el cambio queda en el historial de configuración (trigger historial).
-- contexto_pantalla lo trae en el mismo viaje (sin viajes de más). Aditiva e idempotente; sin begin/commit (el aplicador abre la transacción).

do $g$
begin
  if to_regprocedure('public.contexto_pantalla(uuid)') is null then raise exception 'Guarda: falta contexto_pantalla'; end if;
  if to_regprocedure('privado.exigir_equipo(uuid, text[])') is null then raise exception 'Guarda: falta privado.exigir_equipo'; end if;
end $g$;

alter table public.configuracion_gimnasio add column if not exists lateral_principal jsonb;
do $c$
begin
  if not exists (select 1 from pg_constraint where conname = 'configuracion_lateral_principal_objeto') then
    alter table public.configuracion_gimnasio add constraint configuracion_lateral_principal_objeto
      check (lateral_principal is null or jsonb_typeof(lateral_principal) = 'object');
  end if;
end $c$;

-- p_bloques null = vuelve a lo de siempre para ese rol.
create or replace function public.guardar_lateral(p_gimnasio_id uuid, p_rol text, p_bloques text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  validos constant text[] := array['entrada','hoy','clases','socios','mensajes','extras','caja','resultado','sueldos','planes','sala','ajustes'];
  b text; r jsonb; n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  if p_rol is null or p_rol not in ('dueno', 'encargado', 'recepcion', 'profe') then raise exception 'Rol desconocido: %', coalesce(p_rol, '(vacío)') using errcode = '22023'; end if;
  if p_bloques is not null then
    if cardinality(p_bloques) > 6 then raise exception 'En el lateral entran hasta 6: el resto está en Manejo.' using errcode = '22023'; end if;
    if (select count(distinct x) from unnest(p_bloques) x) <> cardinality(p_bloques) then raise exception 'Hay una sección repetida.' using errcode = '22023'; end if;
    foreach b in array p_bloques loop
      if not (b = any (validos)) then raise exception 'Sección desconocida: %', b using errcode = '22023'; end if;
    end loop;
  end if;
  update public.configuracion_gimnasio c
     set lateral_principal = case when p_bloques is null then nullif(coalesce(c.lateral_principal, '{}'::jsonb) - p_rol, '{}'::jsonb)
                                  else coalesce(c.lateral_principal, '{}'::jsonb) || jsonb_build_object(p_rol, to_jsonb(p_bloques)) end
   where c.gimnasio_id = p_gimnasio_id
  returning c.lateral_principal into r;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se guardó el lateral (sin configuración del gimnasio).'; end if;
  return coalesce(r, '{}'::jsonb);
end $$;
revoke all on function public.guardar_lateral(uuid, text, text[]) from public, anon;
grant execute on function public.guardar_lateral(uuid, text, text[]) to authenticated, service_role;

-- El lateral de un rol, para quien es del equipo (contexto_pantalla corre con los permisos de quien mira y la RLS no le deja leer la
-- configuración a todos los roles: por eso una función propia, que exige ser del equipo).
create or replace function public.lateral_panel(p_gimnasio_id uuid, p_rol text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe']);
  return (select c.lateral_principal -> p_rol from public.configuracion_gimnasio c where c.gimnasio_id = p_gimnasio_id);
end $$;
revoke all on function public.lateral_panel(uuid, text) from public, anon;
grant execute on function public.lateral_panel(uuid, text) to authenticated, service_role;

-- El lateral del rol de quien mira, en el mismo viaje del contexto.
do $r$
declare def text;
begin
  def := pg_get_functiondef('public.contexto_pantalla(uuid)'::regprocedure);
  if position('lateral_panel' in def) = 0 and position('''lateral''' in def) = 0 then
    if position('  return r;' in def) = 0 then raise exception 'Guarda: contexto_pantalla no termina como se esperaba'; end if;
    def := replace(def, '  return r;', '  begin r := r || jsonb_build_object(''lateral'', public.lateral_panel(p_gimnasio_id, rol));
  exception when others then r := r || jsonb_build_object(''lateral'', null); end;   -- vuelta grande 29/11, ítem 2
  return r;');
    execute def;
  end if;
end $r$;
-- (sin datos reales afectados) una base de prueba que tenía una versión anterior de esta misma migración: se pasa a lateral_panel.
do $r2$
declare def text;
begin
  def := pg_get_functiondef('public.contexto_pantalla(uuid)'::regprocedure);
  if position('lateral_panel' in def) = 0 and position('c.lateral_principal -> rol' in def) > 0 then
    execute replace(def, '(select c.lateral_principal -> rol from public.configuracion_gimnasio c where c.gimnasio_id = p_gimnasio_id)', 'public.lateral_panel(p_gimnasio_id, rol)');
  end if;
end $r2$;

do $v$
begin
  if not exists (select 1 from pg_proc where oid = 'public.guardar_lateral(uuid, text, text[])'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: guardar_lateral sin search_path vacío'; end if;
  if has_function_privilege('anon', 'public.guardar_lateral(uuid, text, text[])', 'execute') then raise exception 'Verificación: anon puede ejecutar guardar_lateral'; end if;
  if position('lateral_panel' in pg_get_functiondef('public.contexto_pantalla(uuid)'::regprocedure)) = 0 then raise exception 'Verificación: contexto_pantalla sin lateral_panel'; end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'configuracion_gimnasio' and column_name = 'lateral_principal') then
    raise exception 'Verificación: falta configuracion_gimnasio.lateral_principal';
  end if;
end $v$;
