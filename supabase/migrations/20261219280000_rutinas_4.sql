-- Rutinas 4 (19/12, etapa 15 · C11b) · editor completo: superseries, calentamiento, % del máximo y semanas. Reusa la llave "rutinas_2".
-- Aditiva e idempotente: columnas nuevas con valor por defecto; las rutinas de hoy siguen igual. No se toca guardar_rutina ni rutina_detalle (andan con la llave apagada).
-- El máximo que se usa para el % es el mayor peso que el socio anotó en ese ejercicio (dato de entrenamiento; no se guarda peso corporal).
do $g$ begin
  if to_regclass('public.rutina_ejercicios') is null or to_regprocedure('public.entrenar_datos(uuid)') is null then
    raise exception 'Guarda: falta la migración 20261219270000_rutinas_3';
  end if;
end $g$;

alter table public.rutina_ejercicios add column if not exists superserie smallint;
alter table public.rutina_ejercicios add column if not exists calentamiento boolean not null default false;
alter table public.rutina_ejercicios add column if not exists porcentaje_max numeric(5, 2);
alter table public.rutina_ejercicios add column if not exists semana_desde smallint;
alter table public.rutina_ejercicios add column if not exists semana_hasta smallint;
alter table public.rutinas add column if not exists semanas smallint;

do $c$ begin
  if not exists (select 1 from pg_constraint where conname = 'rutina_ejercicios_nuevos_chk') then
    alter table public.rutina_ejercicios add constraint rutina_ejercicios_nuevos_chk check (
      (superserie is null or superserie between 1 and 20) and (porcentaje_max is null or porcentaje_max between 1 and 200)
      and (semana_desde is null or semana_desde between 1 and 52) and (semana_hasta is null or semana_hasta between 1 and 52)
      and (semana_desde is null or semana_hasta is null or semana_desde <= semana_hasta));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'rutinas_semanas_chk') then
    alter table public.rutinas add constraint rutinas_semanas_chk check (semanas is null or semanas between 1 and 52);
  end if;
end $c$;

create or replace function public.guardar_rutina_2(p_gimnasio_id uuid, p_id uuid, p_nombre text, p_descripcion text, p_semanas int, p_items jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_eq uuid; v_rid uuid := p_id; v_nom text := trim(coalesce(p_nombre, '')); v_desc text := nullif(trim(coalesce(p_descripcion, '')), '');
        v_it jsonb; v_ord int; v_dia_ant int := 0; v_n int; v_ss int; v_pct numeric; v_d int; v_h int;
begin
  v_eq := (privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'profe'])).id;
  perform privado.exigir_funcion(p_gimnasio_id, 'rutinas_2');
  if length(v_nom) < 2 then raise exception 'Escribí el nombre de la rutina' using errcode = '22023'; end if;
  if length(v_desc) > 300 then raise exception 'La descripción: hasta 300 letras' using errcode = '22023'; end if;
  if p_semanas is not null and p_semanas not between 1 and 52 then raise exception 'Las semanas van de 1 a 52' using errcode = '22023'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Sumá al menos un ejercicio' using errcode = '22023'; end if;
  if jsonb_array_length(p_items) > 80 then raise exception 'Hasta 80 ejercicios por rutina' using errcode = '22023'; end if;
  if v_rid is null then
    insert into public.rutinas (gimnasio_id, nombre, descripcion, creado_por, semanas) values (p_gimnasio_id, v_nom, v_desc, v_eq, p_semanas) returning id into v_rid;
  else
    update public.rutinas set nombre = v_nom, descripcion = v_desc, semanas = p_semanas, actualizado_en = now() where id = v_rid and gimnasio_id = p_gimnasio_id and activa;
    get diagnostics v_n = row_count;
    if v_n <> 1 then raise exception 'Esa rutina no es de este gimnasio' using errcode = '42501'; end if;
    delete from public.rutina_ejercicios where rutina_id = v_rid;
  end if;
  for v_it in select x from jsonb_array_elements(p_items) x loop
    if coalesce((v_it ->> 'dia')::int, 0) not between 1 and 7 then raise exception 'Los días van del 1 al 7' using errcode = '22023'; end if;
    if (v_it ->> 'dia')::int <> v_dia_ant then v_ord := 0; v_dia_ant := (v_it ->> 'dia')::int; end if;
    v_ord := v_ord + 1;
    if v_ord > 40 then raise exception 'Hasta 40 ejercicios por día' using errcode = '22023'; end if;
    if not exists (select 1 from public.ejercicios e where e.id = (v_it ->> 'ejercicio_id')::uuid and e.gimnasio_id = p_gimnasio_id) then
      raise exception 'Ese ejercicio no es de este gimnasio' using errcode = '22023';
    end if;
    if coalesce((v_it ->> 'series')::int, 0) not between 1 and 20 then raise exception 'Las series van de 1 a 20' using errcode = '22023'; end if;
    if length(trim(coalesce(v_it ->> 'repeticiones', ''))) not between 1 and 20 then raise exception 'Repeticiones: por ejemplo 12, 8-10 o 30 s' using errcode = '22023'; end if;
    if length(v_it ->> 'nota') > 120 then raise exception 'La nota: hasta 120 letras' using errcode = '22023'; end if;
    v_ss := nullif(v_it ->> 'superserie', '')::int; v_pct := nullif(v_it ->> 'porcentaje_max', '')::numeric;
    v_d := nullif(v_it ->> 'semana_desde', '')::int; v_h := nullif(v_it ->> 'semana_hasta', '')::int;
    if v_ss is not null and v_ss not between 1 and 20 then raise exception 'La superserie va de 1 a 20' using errcode = '22023'; end if;
    if v_pct is not null and v_pct not between 1 and 200 then raise exception 'El porcentaje del máximo va de 1 a 200' using errcode = '22023'; end if;
    if (v_d is not null and v_d not between 1 and 52) or (v_h is not null and v_h not between 1 and 52) or (v_d is not null and v_h is not null and v_d > v_h) then
      raise exception 'Las semanas van de 1 a 52 y «desde» no puede ser mayor que «hasta»' using errcode = '22023';
    end if;
    if p_semanas is not null and ((v_d is not null and v_d > p_semanas) or (v_h is not null and v_h > p_semanas)) then
      raise exception 'Un ejercicio usa una semana que la rutina no tiene' using errcode = '22023';
    end if;
    insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones, nota, superserie, calentamiento, porcentaje_max, semana_desde, semana_hasta)
    values (p_gimnasio_id, v_rid, (v_it ->> 'dia')::int, v_ord, (v_it ->> 'ejercicio_id')::uuid, (v_it ->> 'series')::int, trim(v_it ->> 'repeticiones'),
            nullif(trim(coalesce(v_it ->> 'nota', '')), ''), v_ss, coalesce((v_it ->> 'calentamiento')::boolean, false), v_pct, v_d, v_h);
  end loop;
  return v_rid;
end $$;

create or replace function public.rutina_detalle_2(p_rutina_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_r public.rutinas;
begin
  select * into v_r from public.rutinas where id = p_rutina_id;
  if not found then raise exception 'Sin permiso o rutina inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(v_r.gimnasio_id, array['dueno', 'encargado', 'profe']);
  perform privado.exigir_funcion(v_r.gimnasio_id, 'rutinas_2');
  return jsonb_build_object('id', v_r.id, 'nombre', v_r.nombre, 'descripcion', v_r.descripcion, 'activa', v_r.activa, 'semanas', v_r.semanas,
    'items', coalesce((select jsonb_agg(jsonb_build_object('dia', x.dia, 'orden', x.orden, 'ejercicio_id', x.ejercicio_id, 'ejercicio', e.nombre, 'grupo', e.grupo,
              'video_url', e.video_url, 'series', x.series, 'repeticiones', x.repeticiones, 'nota', x.nota, 'superserie', x.superserie, 'calentamiento', x.calentamiento,
              'porcentaje_max', x.porcentaje_max, 'semana_desde', x.semana_desde, 'semana_hasta', x.semana_hasta) order by x.dia, x.orden)
       from public.rutina_ejercicios x join public.ejercicios e on e.id = x.ejercicio_id where x.rutina_id = v_r.id), '[]'::jsonb));
end $$;

-- Entrenar ahora lee de la rutina con sus datos nuevos: la semana que va, el calentamiento, la superserie y el peso que sale del % del máximo.
create or replace function public.entrenar_datos(p_socio_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_g uuid; v_r jsonb; v_dia int; v_items jsonb := '[]'::jsonb; v_it record; v_obj int; v_peso numeric; v_reps int; v_sug jsonb; v_alt jsonb; v_zona text; v_hoy date;
        v_hechas jsonb; v_rs public.rutinas_socio; v_semanas int; v_semana int; v_max numeric; v_pesopct numeric;
begin
  v_g := privado.exigir_socio_o_rutinas(p_socio_id);
  perform privado.exigir_funcion(v_g, 'rutinas_2');
  v_r := public.rutina_de_socio(p_socio_id);
  if v_r is null or v_r = 'null'::jsonb then return null; end if;
  select * into v_rs from public.rutinas_socio where socio_id = p_socio_id and quitada_en is null;
  select z.zona_horaria into v_zona from public.gimnasios z where z.id = v_g;
  v_hoy := (now() at time zone v_zona)::date;
  select r.semanas into v_semanas from public.rutinas r where r.id = v_rs.rutina_id;
  v_semana := ((v_hoy - (v_rs.asignada_en at time zone v_zona)::date) / 7) + 1;
  if v_semanas is not null then v_semana := least(v_semana, v_semanas); end if;
  v_dia := coalesce((v_r #>> '{hoy,dia}')::int, (select min((x ->> 'dia')::int) from jsonb_array_elements(v_r -> 'items') x));
  for v_it in
    select x.ejercicio_id, x.series, x.repeticiones, x.nota, x.superserie, x.calentamiento, x.porcentaje_max, e.nombre, e.grupo, e.video_url
      from public.rutina_ejercicios x join public.ejercicios e on e.id = x.ejercicio_id
     where x.rutina_id = v_rs.rutina_id and x.dia = v_dia
       and (x.semana_desde is null or x.semana_desde <= v_semana) and (x.semana_hasta is null or x.semana_hasta >= v_semana)
     order by x.orden
  loop
    select m.peso, m.repeticiones into v_peso, v_reps from public.registros_ejercicio m
     where m.socio_id = p_socio_id and m.ejercicio_id = v_it.ejercicio_id and m.anulado_en is null order by m.momento desc limit 1;
    v_obj := nullif((regexp_match(coalesce(v_it.repeticiones, ''), '(\d+)\D*$'))[1], '')::int;
    v_sug := null;
    select max(m.peso) into v_max from public.registros_ejercicio m where m.socio_id = p_socio_id and m.ejercicio_id = v_it.ejercicio_id and m.anulado_en is null;
    if v_it.porcentaje_max is not null and v_max is not null then
      v_pesopct := round(v_max * v_it.porcentaje_max / 100 / 2.5) * 2.5;
      v_sug := jsonb_build_object('peso', trim_scale(v_pesopct), 'texto', replace(trim_scale(v_it.porcentaje_max)::text, '.', ',') || ' % de tu máximo (' || replace(trim_scale(v_max)::text, '.', ',') || ' kg): ' || replace(trim_scale(v_pesopct)::text, '.', ',') || ' kg.');
    elsif v_it.porcentaje_max is not null then
      v_sug := jsonb_build_object('peso', null, 'texto', 'Hoy va al ' || replace(trim_scale(v_it.porcentaje_max)::text, '.', ',') || ' % de tu máximo: anotá una serie fuerte y te calculo el peso.');
    elsif v_peso is not null and v_obj is not null and not v_it.calentamiento then
      v_sug := case when v_reps is not null and v_reps >= v_obj
        then jsonb_build_object('peso', trim_scale(round((v_peso + 2.5) * 2) / 2), 'texto', 'Llegaste a ' || v_obj || ' repeticiones: probá subir a ' || replace(trim_scale(round((v_peso + 2.5) * 2) / 2)::text, '.', ',') || ' kg.')
        else jsonb_build_object('peso', v_peso, 'texto', 'Mantené ' || replace(trim_scale(v_peso)::text, '.', ',') || ' kg y buscá llegar a ' || v_obj || ' repeticiones.') end;
    end if;
    select coalesce(jsonb_agg(jsonb_build_object('ejercicio_id', a.id, 'nombre', a.nombre) order by a.nombre), '[]'::jsonb) into v_alt
      from (select e2.id, e2.nombre from public.ejercicios e2 where e2.gimnasio_id = v_g and e2.activo and e2.grupo is not distinct from v_it.grupo and e2.id <> v_it.ejercicio_id order by e2.nombre limit 8) a;
    v_items := v_items || jsonb_build_array(jsonb_build_object('dia', v_dia, 'ejercicio_id', v_it.ejercicio_id, 'ejercicio', v_it.nombre, 'video_url', v_it.video_url, 'series', v_it.series,
      'repeticiones', v_it.repeticiones, 'nota', v_it.nota, 'grupo', v_it.grupo, 'superserie', v_it.superserie, 'calentamiento', v_it.calentamiento,
      'ultimo', case when v_peso is null and v_reps is null then null else jsonb_build_object('peso', v_peso, 'repeticiones', v_reps) end,
      'sugerido', v_sug, 'alternativas', v_alt, 'descanso_seg', case when v_it.calentamiento then 30 when v_it.superserie is not null then 20 else 90 end));
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('ejercicio_id', h.ejercicio_id, 'serie', h.serie)), '[]'::jsonb) into v_hechas
    from public.rutina_series_hechas h where h.socio_id = p_socio_id and h.dia = v_dia and h.fecha = v_hoy;
  return jsonb_build_object('rutina', v_r ->> 'nombre', 'dia', v_dia, 'semana', v_semana, 'semanas', v_semanas, 'items', v_items, 'hechas', v_hechas);
end $$;

revoke all on function public.guardar_rutina_2(uuid, uuid, text, text, int, jsonb), public.rutina_detalle_2(uuid), public.entrenar_datos(uuid) from public, anon, authenticated;
grant execute on function public.guardar_rutina_2(uuid, uuid, text, text, int, jsonb), public.rutina_detalle_2(uuid), public.entrenar_datos(uuid) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.guardar_rutina_2(uuid, uuid, text, text, int, jsonb)', 'public.rutina_detalle_2(uuid)', 'public.entrenar_datos(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
end $v$;
