-- Etapa 19 · 1b.1 — La recepción manda rutinas.
-- Decisión (lo más simple y seguro): la recepción VE las rutinas del gimnasio y se las MANDA a los socios
-- (asignar, quitar, «Mandar a…»). No las crea, no las edita, no las archiva, no toca ejercicios ni la
-- biblioteca de Pase, ni ve el seguimiento del equipo. Aditiva: solo suma el rol 'recepcion' en la lista
-- de roles que ya exigían estas funciones; el resto del cuerpo queda igual.
-- Expandir/contraer: el código anterior sigue andando (la recepción solo gana acceso).

do $guarda$
begin
  if to_regprocedure('public.rutinas_gimnasio(uuid)') is null
     or to_regprocedure('public.destinos_rutina(uuid, text, uuid)') is null then
    raise exception 'Faltan las funciones de rutinas: esta migración va después de rutinas_5';
  end if;
end
$guarda$;

do $cuerpo$
declare
  f record;
  v_def text;
  v_nueva text;
  v_nombres text[] := array['rutinas_gimnasio', 'rutina_detalle', 'rutina_detalle_2', 'ejercicios_gimnasio',
                            'destinos_rutina', 'opciones_mandar_rutina', 'asignar_rutina', 'asignar_rutina_varios',
                            'quitar_rutina_socio'];
begin
  for f in
    select p.oid, p.proname
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = any (v_nombres)
  loop
    v_def := pg_get_functiondef(f.oid);
    v_nueva := regexp_replace(v_def, '\[''dueno'',\s*''encargado'',\s*''profe''\]', '[''dueno'', ''encargado'', ''profe'', ''recepcion'']', 'g');
    if v_nueva <> v_def then
      execute v_nueva;
    end if;
  end loop;
end
$cuerpo$;

-- Verificación: las nueve funciones aceptan a la recepción y las de edición NO.
do $verificar$
declare
  v_nombre text;
begin
  foreach v_nombre in array array['rutinas_gimnasio', 'rutina_detalle', 'rutina_detalle_2', 'ejercicios_gimnasio',
                                  'destinos_rutina', 'opciones_mandar_rutina', 'asignar_rutina', 'asignar_rutina_varios',
                                  'quitar_rutina_socio'] loop
    if not exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = v_nombre and pg_get_functiondef(p.oid) like '%''profe'', ''recepcion''%'
    ) then
      raise exception 'La función % no quedó abierta a la recepción', v_nombre;
    end if;
  end loop;
  foreach v_nombre in array array['guardar_rutina', 'guardar_rutina_2', 'archivar_rutina', 'copiar_rutina', 'marcar_plantilla',
                                  'guardar_ejercicio', 'biblioteca_pase', 'rutinas_progreso_equipo'] loop
    if exists (
      select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = v_nombre and pg_get_functiondef(p.oid) like '%''profe'', ''recepcion''%'
    ) then
      raise exception 'La función % no debía abrirse a la recepción', v_nombre;
    end if;
  end loop;
end
$verificar$;
