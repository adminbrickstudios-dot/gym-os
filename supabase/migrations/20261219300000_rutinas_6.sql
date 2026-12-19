-- Rutinas 6 (19/12, etapa 15 · C11d) · app del profe: la clase de ahora con su lista y las clases del mes. Llave "rutinas_2".
-- Cada profe ve SOLO las suyas (la lista sale de lista_clase, que ya lo exige). Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('public.lista_clase(uuid)') is null then raise exception 'Guarda: falta lista_clase'; end if;
end $g$;

create or replace function public.mis_clases_profe(p_gimnasio_id uuid, p_mes date default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_eq uuid; v_zona text; v_hoy date; v_mes date; v_actual public.clases; v_prox public.clases; v_lista jsonb := '[]'::jsonb; v_act jsonb := null; v_pro jsonb := null;
begin
  v_eq := (privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'profe'])).id;
  perform privado.exigir_funcion(p_gimnasio_id, 'rutinas_2');
  select g.zona_horaria into v_zona from public.gimnasios g where g.id = p_gimnasio_id;
  v_hoy := (now() at time zone v_zona)::date;
  v_mes := date_trunc('month', coalesce(p_mes, v_hoy))::date;
  -- La de ahora: empezó hasta 30 minutos antes o no terminó.
  select c.* into v_actual from public.clases c
   where c.gimnasio_id = p_gimnasio_id and c.profe_id = v_eq and c.cancelada_en is null and c.inicio - interval '30 minutes' <= now() and c.fin >= now() order by c.inicio limit 1;
  if found then
    select coalesce(jsonb_agg(jsonb_build_object('socio_id', l.socio_id, 'nombre', l.nombre, 'estado', l.estado, 'presente', l.presente, 'posicion', l.posicion)), '[]'::jsonb) into v_lista from public.lista_clase(v_actual.id) l;
    v_act := jsonb_build_object('id', v_actual.id, 'inicio', v_actual.inicio, 'fin', v_actual.fin, 'cupo', v_actual.cupo,
      'actividad', (select a.nombre from public.actividades a where a.id = v_actual.actividad_id), 'lista', v_lista);
  end if;
  select c.* into v_prox from public.clases c
   where c.gimnasio_id = p_gimnasio_id and c.profe_id = v_eq and c.cancelada_en is null and c.inicio > now() and (c.inicio at time zone v_zona)::date = v_hoy order by c.inicio limit 1;
  if found then
    v_pro := jsonb_build_object('id', v_prox.id, 'inicio', v_prox.inicio, 'actividad', (select a.nombre from public.actividades a where a.id = v_prox.actividad_id));
  end if;
  return jsonb_build_object('actual', v_act, 'proxima', v_pro, 'mes_inicio', v_mes,
    'mes', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'inicio', c.inicio, 'fin', c.fin, 'cancelada', c.cancelada_en is not null,
          'actividad', a.nombre,
          'anotados', (select count(*) from public.reservas r where r.clase_id = c.id and r.estado = 'confirmada'),
          'presentes', (select count(*) from public.asistencias s where s.clase_id = c.id and s.anulada_en is null)) order by c.inicio)
        from public.clases c left join public.actividades a on a.id = c.actividad_id
       where c.gimnasio_id = p_gimnasio_id and c.profe_id = v_eq
         and (c.inicio at time zone v_zona)::date >= v_mes and (c.inicio at time zone v_zona)::date < (v_mes + interval '1 month')::date), '[]'::jsonb));
end $$;

revoke all on function public.mis_clases_profe(uuid, date) from public, anon, authenticated;
grant execute on function public.mis_clases_profe(uuid, date) to authenticated, service_role;

do $v$
declare f text := 'public.mis_clases_profe(uuid, date)';
begin
  if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
  if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
end $v$;
