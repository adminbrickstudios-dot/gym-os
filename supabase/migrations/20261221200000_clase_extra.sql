-- Clase extra (21/12, etapa 17): una clase suelta, fuera de la grilla semanal (un sábado especial, una clase de prueba, un reemplazo de último momento).
-- Usa la misma tabla `clases` con horario_id nulo (el esquema ya lo permitía): reservas, lista de espera, asistencia y cancelación funcionan igual.
-- Solo dueño y encargado de la sede. No mueve plata. Aditiva e idempotente.
do $g$ begin
  if to_regclass('public.clases') is null or to_regclass('public.actividades') is null then raise exception 'Guarda: faltan clases o actividades'; end if;
  if to_regprocedure('privado.exigir_rol(uuid,text[],uuid)') is null then raise exception 'Guarda: falta privado.exigir_rol'; end if;
end $g$;

create or replace function public.crear_clase_extra(p_sede_id uuid, p_actividad_id uuid, p_inicio timestamptz, p_duracion_min int, p_cupo int default null, p_profe_id uuid default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare g uuid; nuevo uuid;
begin
  select s.gimnasio_id into g from public.sedes s where s.id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(g, array['dueno', 'encargado'], p_sede_id);
  if not exists (select 1 from public.actividades a where a.gimnasio_id = g and a.id = p_actividad_id and a.activa) then
    raise exception 'Esa actividad no existe o está apagada' using errcode = '22023';
  end if;
  if p_profe_id is not null and not exists (select 1 from public.equipo e where e.gimnasio_id = g and e.id = p_profe_id) then
    raise exception 'Ese profe no es de este gimnasio' using errcode = '22023';
  end if;
  if p_inicio is null or p_inicio < now() - interval '1 hour' then raise exception 'La clase tiene que empezar desde ahora en adelante' using errcode = '22023'; end if;
  if p_duracion_min is null or p_duracion_min not between 10 and 480 then raise exception 'La duración va de 10 minutos a 8 horas' using errcode = '22023'; end if;
  if p_cupo is not null and p_cupo not between 1 and 500 then raise exception 'El cupo va de 1 a 500' using errcode = '22023'; end if;
  insert into public.clases (gimnasio_id, sede_id, horario_id, actividad_id, inicio, fin, cupo, profe_id)
  values (g, p_sede_id, null, p_actividad_id, p_inicio, p_inicio + make_interval(mins => p_duracion_min), p_cupo, p_profe_id)
  returning id into nuevo;
  if nuevo is null then raise exception 'No se pudo crear la clase' using errcode = 'P0001'; end if;
  return nuevo;
end $$;
revoke all on function public.crear_clase_extra(uuid, uuid, timestamptz, int, int, uuid) from public, anon;
grant execute on function public.crear_clase_extra(uuid, uuid, timestamptz, int, int, uuid) to authenticated, service_role;

do $v$ begin
  if to_regprocedure('public.crear_clase_extra(uuid,uuid,timestamptz,int,int,uuid)') is null then raise exception 'Verificación: falta crear_clase_extra'; end if;
end $v$;
