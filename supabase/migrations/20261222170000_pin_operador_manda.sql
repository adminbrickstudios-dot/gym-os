-- Etapa 21 · 1 (caj-3, autorizado por Mateo): con un PIN puesto, manda el rol de quien lo puso, ni más ni menos.
-- Antes exigir_rol / exigir_equipo pedían PRIMERO que la sesión de la PC (recepción) tuviera el rol que pide la función, y recién
-- después miraban al operador: Martín (encargado) en la PC de recepción chocaba con todo lo que es de dueño/encargado
-- («Sin permiso para esta acción en este gimnasio»), aunque su rol sí lo permite. Ahora, con operador válido (token firmado,
-- del mismo gimnasio, activo, vigente), la sesión solo tiene que ser de alguien activo del gimnasio y decide el rol del operador
-- (y su sede). Sin operador no cambia nada: decide la sesión. Misma firma: aditiva e idempotente.
do $g$ begin
  if to_regprocedure('privado.operador(uuid)') is null then raise exception 'Guarda: falta privado.operador'; end if;
  if to_regprocedure('privado.exigir_rol(uuid, text[], uuid)') is null or to_regprocedure('privado.exigir_equipo(uuid, text[])') is null then
    raise exception 'Guarda: faltan exigir_rol / exigir_equipo';
  end if;
end $g$;

create or replace function privado.exigir_rol(p_gimnasio_id uuid, p_roles text[], p_sede_id uuid default null) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare eid uuid; op public.equipo;
begin
  -- La sesión tiene que ser de alguien activo del gimnasio (la PC de recepción, o el propio usuario).
  select e.id into eid from public.equipo e
   where e.gimnasio_id = p_gimnasio_id and e.usuario_id = auth.uid() and e.activo
     and (e.sede_id is null or p_sede_id is null or e.sede_id = p_sede_id)
   order by (e.rol = any (p_roles)) desc limit 1;
  if eid is null then
    raise exception 'Sin permiso para esta acción en este gimnasio' using errcode = '42501';
  end if;
  -- Con PIN puesto manda el rol de quien lo puso (y queda anotado él).
  op := privado.operador(p_gimnasio_id);
  if op.id is not null then
    if not (op.rol = any (p_roles)) or (op.sede_id is not null and p_sede_id is not null and op.sede_id <> p_sede_id) then
      raise exception 'Sin permiso: % (puso su PIN) no puede hacer esto', op.nombre using errcode = '42501';
    end if;
    return op.id;
  end if;
  -- Sin PIN decide la sesión, como siempre.
  if not exists (select 1 from public.equipo e where e.id = eid and e.rol = any (p_roles)) then
    raise exception 'Sin permiso para esta acción en este gimnasio' using errcode = '42501';
  end if;
  return eid;
end $$;
revoke all on function privado.exigir_rol(uuid, text[], uuid) from public, anon;

create or replace function privado.exigir_equipo(p_gimnasio_id uuid, p_roles text[] default array['dueno', 'encargado', 'recepcion', 'profe'])
returns public.equipo
language plpgsql stable security definer set search_path = '' as $$
declare e public.equipo; op public.equipo;
begin
  select * into e from public.equipo
   where gimnasio_id = p_gimnasio_id and usuario_id = auth.uid() and activo
   order by (rol = any (p_roles)) desc limit 1;
  if not found then
    raise exception 'Sin permiso para esta acción en este gimnasio' using errcode = '42501';
  end if;
  op := privado.operador(p_gimnasio_id);
  if op.id is not null then
    if not (op.rol = any (p_roles)) then raise exception 'Sin permiso: % (puso su PIN) no puede hacer esto', op.nombre using errcode = '42501'; end if;
    return op;
  end if;
  if not (e.rol = any (p_roles)) then
    raise exception 'Sin permiso para esta acción en este gimnasio' using errcode = '42501';
  end if;
  return e;
end $$;
revoke all on function privado.exigir_equipo(uuid, text[]) from public, anon;

do $v$ begin
  if position('order by' in pg_get_functiondef('privado.exigir_rol(uuid, text[], uuid)'::regprocedure)) = 0
     or position('order by' in pg_get_functiondef('privado.exigir_equipo(uuid, text[])'::regprocedure)) = 0 then
    raise exception 'Verificación: exigir_rol / exigir_equipo no quedaron con la regla nueva';
  end if;
  if has_function_privilege('anon', 'privado.exigir_equipo(uuid, text[])', 'execute') then
    raise exception 'Verificación: exigir_* ejecutable por quien no debe';
  end if;
end $v$;
