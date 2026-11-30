-- 0d (Mateo, 29/11) · "Nuevos (30 días)" cuenta la fecha de alta REAL. En Temple daba 175, igual que Todos: los importados llevaban como
-- creado_en el momento de la importación. Desde C10 (20261111150100) un importado con fecha de alta en el Excel queda con creado_en = la
-- medianoche local de ese día; sin fecha, con el momento de importar. Regla: un socio importado es "nuevo" solo si su alta vino en el Excel
-- (creado_en es una medianoche local) y cae en los últimos 30 días. Los demás socios, como siempre (creado_en). Se arregla la consulta, no
-- los datos: no se toca ninguna fila.
-- Aditiva e idempotente; sin begin/commit (el aplicador abre la transacción).

do $g$
begin
  if to_regprocedure('privado.medianoche(date, text)') is null then raise exception 'Guarda: falta privado.medianoche'; end if;
  if to_regprocedure('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)') is null then raise exception 'Guarda: falta buscar_socios'; end if;
  if to_regprocedure('privado.filtros_socios_calc(uuid, timestamptz, uuid)') is null then raise exception 'Guarda: falta filtros_socios_calc'; end if;
  if not exists (select 1 from pg_proc where pronamespace = 'privado'::regnamespace and proname = 'exportar_socios_calc') then raise exception 'Guarda: falta exportar_socios_calc'; end if;
end $g$;

create or replace function privado.alta_reciente(p_socio_id uuid, p_momento timestamptz) returns boolean
language sql stable set search_path = '' as $$
  select s.creado_en > p_momento - interval '30 days'
     and (s.origen is distinct from 'importacion'
          or s.creado_en = privado.medianoche((s.creado_en at time zone g.zona_horaria)::date, g.zona_horaria))
    from public.socios s join public.gimnasios g on g.id = s.gimnasio_id
   where s.id = p_socio_id
$$;
revoke all on function privado.alta_reciente(uuid, timestamptz) from public, anon, authenticated;

-- Las tres consultas que filtran o cuentan "nuevos" pasan a usarla (mismo cuerpo, solo cambia esa condición).
do $r$
declare def text; f regprocedure;
begin
  f := 'public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)'::regprocedure;
  def := pg_get_functiondef(f);
  if position('privado.alta_reciente' in def) = 0 then
    if position('s.creado_en > now() - interval ''30 days''' in def) = 0 then raise exception 'Guarda: buscar_socios no filtra nuevos como se esperaba'; end if;
    execute replace(def, 's.creado_en > now() - interval ''30 days''', 'privado.alta_reciente(s.id, now())');
  end if;

  f := 'privado.filtros_socios_calc(uuid, timestamptz, uuid)'::regprocedure;
  def := pg_get_functiondef(f);
  if position('privado.alta_reciente' in def) = 0 then
    if position('count(*) filter (where creado_en > p_momento - interval ''30 days'')' in def) = 0 then raise exception 'Guarda: filtros_socios_calc no cuenta nuevos como se esperaba'; end if;
    execute replace(def, 'count(*) filter (where creado_en > p_momento - interval ''30 days'')', 'count(*) filter (where privado.alta_reciente(id, p_momento))');
  end if;

  select p.oid::regprocedure into f from pg_proc p where p.pronamespace = 'privado'::regnamespace and p.proname = 'exportar_socios_calc' limit 1;
  def := pg_get_functiondef(f);
  if position('privado.alta_reciente' in def) = 0 then
    if position('s.creado_en > p_momento - interval ''30 days''' in def) = 0 then raise exception 'Guarda: exportar_socios_calc no filtra nuevos como se esperaba'; end if;
    execute replace(def, 's.creado_en > p_momento - interval ''30 days''', 'privado.alta_reciente(s.id, p_momento)');
  end if;
end $r$;

do $v$
declare f text;
begin
  if not exists (select 1 from pg_proc where oid = 'privado.alta_reciente(uuid, timestamptz)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: alta_reciente sin search_path vacío'; end if;
  if has_function_privilege('authenticated', 'privado.alta_reciente(uuid, timestamptz)', 'execute') then raise exception 'Verificación: authenticated puede ejecutar alta_reciente'; end if;
  foreach f in array array['public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)', 'privado.filtros_socios_calc(uuid, timestamptz, uuid)'] loop
    if position('privado.alta_reciente' in pg_get_functiondef(f::regprocedure)) = 0 then raise exception 'Verificación: % no usa alta_reciente', f; end if;
  end loop;
  if not exists (select 1 from pg_proc p where p.pronamespace = 'privado'::regnamespace and p.proname = 'exportar_socios_calc' and position('privado.alta_reciente' in pg_get_functiondef(p.oid)) > 0) then
    raise exception 'Verificación: exportar_socios_calc no usa alta_reciente';
  end if;
end $v$;
