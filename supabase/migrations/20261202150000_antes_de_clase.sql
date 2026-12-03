-- Vuelta grande · ítem 19 · Lo que el profe ve antes de la clase. Por cada anotado (reservas no canceladas y presentes sin reserva):
--   primera_vez  nunca entró antes del día de la clase ni vino a una clase;
--   cumple       cumple años el día de la clase (solo día y mes: el año no viaja);
--   hito         10, 50 o 100 si con esta visita llega (días con entrada hasta ayer + 1);
--   vuelve_dias  si la última entrada antes del día de la clase fue hace 30 días o más;
--   nota         la última nota del equipo (recortada); la pantalla no la muestra si parece de salud.
-- Nunca datos de salud: no hay ninguno en la base y la nota la filtra la pantalla. Mismos permisos que lista_clase (el profe, solo sus clases).

do $g$
begin
  if to_regprocedure('public.lista_clase(uuid)') is null then raise exception 'Guarda: falta lista_clase'; end if;
  if to_regprocedure('privado.dias_con_entrada(uuid, text, timestamptz)') is null then raise exception 'Guarda: falta 20261202140000 (dias_con_entrada)'; end if;
  if to_regclass('public.notas_socio') is null then raise exception 'Guarda: faltan las notas'; end if;
end $g$;

create or replace function public.antes_de_clase(p_clase_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.clases; eid uuid; rol text; zona text; dia date; ini timestamptz;
begin
  select * into c from public.clases where id = p_clase_id;
  if not found then raise exception 'Sin permiso o clase inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(c.gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe'], c.sede_id);
  select e.rol into rol from public.equipo e where e.id = eid;
  if rol = 'profe' and c.profe_id is distinct from eid then raise exception 'Solo podés ver la lista de tus clases' using errcode = '42501'; end if;
  select g.zona_horaria into zona from public.gimnasios g where g.id = c.gimnasio_id;
  dia := privado.dia_local(c.inicio, zona);
  ini := privado.medianoche(dia, zona);
  return coalesce((select jsonb_agg(jsonb_build_object(
      'socio_id', s.id,
      'primera_vez', not exists (select 1 from public.ingresos i where i.socio_id = s.id and i.anulado_en is null and i.resultado <> 'rechazado' and i.momento < ini)
                     and not exists (select 1 from public.asistencias a join public.clases c2 on c2.id = a.clase_id
                                      where a.socio_id = s.id and a.anulada_en is null and c2.inicio < ini),
      'cumple', s.fecha_nacimiento is not null and to_char(s.fecha_nacimiento, 'MM-DD') = to_char(dia, 'MM-DD'),
      'hito', case when t.n + 1 in (10, 50, 100) then t.n + 1 end,
      'vuelve_dias', case when u.ultima is not null and dia - u.ultima >= 30 then dia - u.ultima end,
      'nota', (select left(ns.texto, 140) from public.notas_socio ns where ns.socio_id = s.id and ns.borrada_en is null order by ns.creado_en desc limit 1)))
    from (select r.socio_id from public.reservas r where r.clase_id = c.id and r.estado <> 'cancelada'
          union select a.socio_id from public.asistencias a where a.clase_id = c.id and a.anulada_en is null) x
    join public.socios s on s.id = x.socio_id
    cross join lateral (select count(*)::int n from privado.dias_con_entrada(s.id, zona, ini - interval '1 microsecond')) t
    cross join lateral (select max(privado.dia_local(i.momento, zona)) ultima from public.ingresos i
                         where i.socio_id = s.id and i.anulado_en is null and i.resultado <> 'rechazado' and i.momento < ini) u), '[]'::jsonb);
end $$;
revoke all on function public.antes_de_clase(uuid) from public, anon, authenticated;
grant execute on function public.antes_de_clase(uuid) to authenticated, service_role;

do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''antes_de_clase''' in def) = 0 then
    if position('''ranking_constancia'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261202140000)'; end if;
    -- El detalle de la clase pide todo en un viaje (antes eran seis).
    def := replace(def, '''ranking_constancia'']', '''ranking_constancia'',''lista_clase'',''clase_detalle'',''avisos_clase'',''lugares_clase'',''fotos_de_clase'',''antes_de_clase'']');
    execute def;
  end if;
end $lote$;

do $v$
begin
  if not exists (select 1 from pg_proc where oid = 'public.antes_de_clase(uuid)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: sin search_path'; end if;
  if has_function_privilege('anon', 'public.antes_de_clase(uuid)', 'execute') then raise exception 'Verificación: anon puede ejecutarla'; end if;
end $v$;
