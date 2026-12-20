-- Rutinas 5 (19/12, etapa 15 · C11c) · «Mandar a…»: dar una rutina de una vez a un grupo (etiqueta), a los que van a una clase (actividad) o a los de un plan.
-- Reusa asignar_rutina_varios (que ya valida el gimnasio, las bajas y el tope de 200). Llave "rutinas_2". Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('public.asignar_rutina_varios(uuid, uuid[], date)') is null or to_regclass('public.socio_etiquetas') is null then
    raise exception 'Guarda: faltan las rutinas o las etiquetas';
  end if;
end $g$;

-- A quiénes les llegaría: se ve la lista antes de mandar. tipo: grupo (etiqueta) | clase (actividad, con reserva en los últimos 60 días) | plan (suscripción vigente).
create or replace function public.destinos_rutina(p_gimnasio_id uuid, p_tipo text, p_valor uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'profe']);
  perform privado.exigir_funcion(p_gimnasio_id, 'rutinas_2');
  if p_tipo not in ('grupo', 'clase', 'plan') then raise exception 'Elegí grupo, clase o plan' using errcode = '22023'; end if;
  if p_valor is null or not exists (
       select 1 where (p_tipo = 'grupo' and exists (select 1 from public.etiquetas e where e.id = p_valor and e.gimnasio_id = p_gimnasio_id))
                   or (p_tipo = 'clase' and exists (select 1 from public.actividades a where a.id = p_valor and a.gimnasio_id = p_gimnasio_id))
                   or (p_tipo = 'plan' and exists (select 1 from public.planes p where p.id = p_valor and p.gimnasio_id = p_gimnasio_id))) then
    raise exception 'Ese grupo, clase o plan no es de este gimnasio' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('socio_id', s.id, 'nombre', s.nombre) order by s.nombre)
    from public.socios s
    where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null and (
      (p_tipo = 'grupo' and exists (select 1 from public.socio_etiquetas se where se.socio_id = s.id and se.etiqueta_id = p_valor))
      or (p_tipo = 'plan' and exists (select 1 from public.suscripciones su where su.socio_id = s.id and su.plan_id = p_valor and su.baja_en is null))
      or (p_tipo = 'clase' and exists (select 1 from public.reservas r join public.clases c on c.id = r.clase_id
            where r.socio_id = s.id and r.estado = 'confirmada' and r.cancelada_en is null and c.actividad_id = p_valor and c.inicio > now() - interval '60 days')))), '[]'::jsonb);
end $$;

create or replace function public.mandar_rutina(p_rutina_id uuid, p_tipo text, p_valor uuid, p_cambiar_en date default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_g uuid; v_lista jsonb; v_ids uuid[];
begin
  select r.gimnasio_id into v_g from public.rutinas r where r.id = p_rutina_id and r.activa;
  if v_g is null then raise exception 'Esa rutina no existe o está archivada' using errcode = '22023'; end if;
  v_lista := public.destinos_rutina(v_g, p_tipo, p_valor);
  select coalesce(array_agg((x ->> 'socio_id')::uuid), '{}') into v_ids from jsonb_array_elements(v_lista) x;
  if cardinality(v_ids) = 0 then raise exception 'No hay socios en ese grupo, clase o plan' using errcode = '22023'; end if;
  return public.asignar_rutina_varios(p_rutina_id, v_ids, p_cambiar_en) || jsonb_build_object('destinos', cardinality(v_ids));
end $$;

-- Qué grupos, clases y planes hay para elegir (solo los que tienen alguien: lo vacío no se ofrece).
create or replace function public.opciones_mandar_rutina(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'profe']);
  perform privado.exigir_funcion(p_gimnasio_id, 'rutinas_2');
  return jsonb_build_object(
    'grupo', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'nombre', e.nombre) order by e.nombre) from public.etiquetas e
                        where e.gimnasio_id = p_gimnasio_id and exists (select 1 from public.socio_etiquetas se where se.etiqueta_id = e.id)), '[]'::jsonb),
    'clase', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'nombre', a.nombre) order by a.nombre) from public.actividades a
                        where a.gimnasio_id = p_gimnasio_id and a.activa), '[]'::jsonb),
    'plan', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nombre', p.nombre) order by p.nombre) from public.planes p
                       where p.gimnasio_id = p_gimnasio_id and p.activo), '[]'::jsonb));
end $$;

revoke all on function public.destinos_rutina(uuid, text, uuid), public.mandar_rutina(uuid, text, uuid, date), public.opciones_mandar_rutina(uuid) from public, anon, authenticated;
grant execute on function public.destinos_rutina(uuid, text, uuid), public.mandar_rutina(uuid, text, uuid, date), public.opciones_mandar_rutina(uuid) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.destinos_rutina(uuid, text, uuid)', 'public.mandar_rutina(uuid, text, uuid, date)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
end $v$;
