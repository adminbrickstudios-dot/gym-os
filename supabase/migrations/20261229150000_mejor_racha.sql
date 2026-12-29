-- Etapa 23 · 5 · El Inicio del socio dice "la mejor racha del gimnasio es N": la racha de semanas seguidas más larga que sigue viva.
-- Solo un número: no dice de quién es. La pide el propio socio (o el equipo de su gimnasio).
do $$ begin
  if to_regprocedure('public.racha_socio(uuid)') is null then raise exception 'Guarda: falta racha_socio'; end if;
end $$;

create or replace function public.mejor_racha_gimnasio(p_socio_id uuid) returns int
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; zona text; semana date; mejor int;
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  if p_socio_id not in (select privado.mis_socios()) then perform privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion', 'profe']); end if;
  select zona_horaria into zona from public.gimnasios where id = g;
  semana := date_trunc('week', privado.dia_local(now(), zona))::date;
  with semanas as (
    select distinct i.socio_id, date_trunc('week', privado.dia_local(i.momento, zona))::date as w
      from public.ingresos i
     where i.gimnasio_id = g and i.socio_id is not null and i.anulado_en is null and i.resultado <> 'rechazado' and i.momento > now() - interval '1 year'
  ), grupos as (
    select socio_id, w, w - 7 * (row_number() over (partition by socio_id order by w))::int as grupo from semanas
  ), rachas as (
    select count(*)::int as n, max(w) as fin from grupos group by socio_id, grupo
  )
  select coalesce(max(n), 0) into mejor from rachas where fin >= semana - 7;
  return mejor;
end $$;

revoke all on function public.mejor_racha_gimnasio(uuid) from public, anon, authenticated;
grant execute on function public.mejor_racha_gimnasio(uuid) to authenticated, service_role;

-- "Mi progreso": desde qué mes viene y qué días vino en las últimas cuatro semanas (lunes a domingo, la última es esta).
create or replace function public.progreso_fechas(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; zona text; desde date; inicio date;
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  if p_socio_id not in (select privado.mis_socios()) then perform privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion', 'profe']); end if;
  select zona_horaria into zona from public.gimnasios where id = g;
  inicio := date_trunc('week', privado.dia_local(now(), zona))::date - 21;
  select privado.dia_local(min(x.m), zona) into desde from (
    select min(i.momento) m from public.ingresos i where i.socio_id = p_socio_id and i.anulado_en is null and i.resultado <> 'rechazado'
    union all select s.creado_en from public.socios s where s.id = p_socio_id) x;
  return jsonb_build_object('desde', desde, 'dias', (
    select jsonb_agg(jsonb_build_object('dia', d, 'vino', exists (select 1 from public.ingresos i where i.socio_id = p_socio_id and i.anulado_en is null and i.resultado <> 'rechazado'
             and i.momento >= privado.medianoche(d, zona) and i.momento < privado.medianoche(d + 1, zona))) order by d)
      from (select inicio + n as d from generate_series(0, 27) as x(n)) q));
end $$;

revoke all on function public.progreso_fechas(uuid) from public, anon, authenticated;
grant execute on function public.progreso_fechas(uuid) to authenticated, service_role;

do $$ begin
  if has_function_privilege('anon', 'public.mejor_racha_gimnasio(uuid)', 'execute') then raise exception 'Verificación: anon puede ejecutar mejor_racha_gimnasio'; end if;
end $$;
