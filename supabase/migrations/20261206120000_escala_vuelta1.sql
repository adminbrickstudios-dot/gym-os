-- Vuelta 1 (6/12) · C2. Medido con 50 gimnasios de 500 socios y 12 meses de historia (scripts/medir/funciones.mjs). Ningún resultado cambia
-- (prueba escala-vuelta1.test.mjs); no se guarda ningún estado nuevo.
--   campana_socio y mis_datos recorrían todas las reservas de la plataforma: faltaba el índice por socio (el que había salteaba las canceladas).
--   actividad_equipo buscaba las ventas, entradas y turnos de cada persona sin decir de qué gimnasio: recorría las de todos.
--   logros_hoy contaba los días de TODOS los socios para ver quién entró hoy; ahora parte de las entradas de hoy.
--   tablero_retencion recalculaba la medianoche de cada semana una vez por cobertura.
--   posibles_duplicados normalizaba el mismo nombre una vez por cada par (250.000 veces con 500 socios).

create index if not exists reservas_por_socio_todas on public.reservas (socio_id, clase_id);

do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('public.actividad_equipo(uuid, date)'::regprocedure);
  if position('v.gimnasio_id = p_gimnasio_id and v.creado_por = e.id' in d) = 0 then
    n := replace(d, 'v.creado_por = e.id and', 'v.gimnasio_id = p_gimnasio_id and v.creado_por = e.id and');
    n := replace(n, 'where v.anulada_por = e.id and', 'where v.gimnasio_id = p_gimnasio_id and v.anulada_por = e.id and');
    n := replace(n, 'where i.registrado_por = e.id and', 'where i.gimnasio_id = p_gimnasio_id and i.registrado_por = e.id and');
    n := replace(n, 'where tc.cerrado_por = e.id and', 'where tc.gimnasio_id = p_gimnasio_id and tc.cerrado_por = e.id and');
    if n = d then raise exception 'Guarda: actividad_equipo no tiene las condiciones que se esperaban'; end if;
    execute n;
  end if;

  d := pg_get_functiondef('public.tablero_retencion(uuid)'::regprocedure);
  if position('generate_series(0, 11) k offset 0) x' in d) = 0 then
    n := replace(d, 'generate_series(0, 11) k) x),', 'generate_series(0, 11) k offset 0) x),');   -- offset 0: la subconsulta no se copia en cada fila
    if n = d then raise exception 'Guarda: tablero_retencion no tiene la serie de semanas que se esperaba'; end if;
    execute n;
  end if;
end $m$;

create or replace function privado.logros_del_dia(p_gimnasio_id uuid, p_momento timestamptz default now()) returns jsonb
language plpgsql stable set search_path = '' as $$
declare zona text; hoy date; desde timestamptz;
begin
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  hoy := privado.dia_local(p_momento, zona);
  desde := privado.medianoche(hoy, zona);
  return coalesce((select jsonb_agg(jsonb_build_object('socio_id', x.id, 'nombre', x.nombre, 'logro', x.logro) order by x.nombre) from (
    select s.id, trim(s.nombre || ' ' || coalesce(left(s.apellido, 1) || '.', '')) nombre,
           case when s.fecha_nacimiento is not null and to_char(s.fecha_nacimiento, 'MM-DD') = to_char(hoy, 'MM-DD') then 'cumple'
                when t.n = 100 then 'cien_visitas' when t.n = 50 then 'cincuenta_visitas' end logro
      from (select distinct i.socio_id from public.ingresos i
             where i.gimnasio_id = p_gimnasio_id and i.momento >= desde and i.momento <= p_momento
               and i.anulado_en is null and i.resultado in ('entro', 'entro_modo_aviso', 'forzado')) h
      join public.socios s on s.id = h.socio_id and s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null
      cross join lateral (select count(distinct (i.momento at time zone zona)::date)::int n from public.ingresos i
                           where i.gimnasio_id = p_gimnasio_id and i.socio_id = s.id and i.momento <= p_momento
                             and i.anulado_en is null and i.resultado in ('entro', 'entro_modo_aviso', 'forzado')) t
  ) x where x.logro is not null), '[]'::jsonb);
end $$;
revoke all on function privado.logros_del_dia(uuid, timestamptz) from public, anon, authenticated;

create or replace function public.posibles_duplicados(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  return (with s as materialized (
      select so.id, so.numero, so.nombre, so.apellido, so.dni, so.telefono, so.creado_en, n.plano,
             cardinality(extensions.show_trgm(n.plano)) as trigramas
        from public.socios so
        cross join lateral (select privado.sin_acentos(lower(so.nombre || ' ' || so.apellido)) as plano) n
       where so.gimnasio_id = p_gimnasio_id and so.dado_de_baja_en is null)
    select coalesce(jsonb_agg(x order by x ->> 'motivo', x ->> 'a_nombre'), '[]') from (
    select jsonb_build_object(
      'motivo', case when a.telefono = b.telefono then 'Mismo celular' else 'Nombre casi igual' end,
      'a', a.id, 'a_numero', a.numero, 'a_nombre', trim(a.nombre || ' ' || a.apellido), 'a_dni', a.dni, 'a_telefono', a.telefono, 'a_alta', a.creado_en,
      'b', b.id, 'b_numero', b.numero, 'b_nombre', trim(b.nombre || ' ' || b.apellido), 'b_dni', b.dni, 'b_telefono', b.telefono, 'b_alta', b.creado_en) as x
      from s a join s b on a.numero < b.numero
     where not (a.dni is not null and b.dni is not null and a.dni <> b.dni)   -- con DNI distinto son dos personas
       and (a.telefono = b.telefono
            -- Dos nombres con 0,75 de parecido tienen cantidades de trigramas parecidas (nunca menos de 3/4): se descarta antes de comparar.
            or case when least(a.trigramas, b.trigramas) * 4 >= greatest(a.trigramas, b.trigramas) * 3
                    then extensions.similarity(a.plano, b.plano) >= 0.75 else false end)
     -- Primero los de mismo celular (casi seguro la misma persona) y los más nuevos: con más de 100, esos no se pierden.
     order by (a.telefono is not null and a.telefono = b.telefono) desc, greatest(a.creado_en, b.creado_en) desc
     limit 100) y);
end $$;
revoke all on function public.posibles_duplicados(uuid) from public, anon;
grant execute on function public.posibles_duplicados(uuid) to authenticated;

do $v$
begin
  if to_regclass('public.reservas_por_socio_todas') is null then raise exception 'Verificación: falta el índice de reservas por socio'; end if;
  if position('v.gimnasio_id = p_gimnasio_id and v.creado_por = e.id' in pg_get_functiondef('public.actividad_equipo(uuid, date)'::regprocedure)) = 0
     then raise exception 'Verificación: actividad_equipo sigue sin filtrar por gimnasio'; end if;
  if has_function_privilege('anon', 'public.posibles_duplicados(uuid)', 'execute') then raise exception 'Verificación: posibles_duplicados quedó para anon'; end if;
end $v$;
