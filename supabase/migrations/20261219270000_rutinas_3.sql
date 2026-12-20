-- Rutinas 3 (19/12, etapa 15 · C11a) · pantalla «Entrenar»: ejercicio por ejercicio, cada serie con su peso y repeticiones, y una progresión sugerida.
-- Cada serie viaja con un id que arma el celular, así que mandarla dos veces (por falta de conexión y reintento) no la duplica. Reusa la llave "rutinas_2".
-- Aditiva e idempotente. NO se guarda el peso corporal: solo el peso de las pesas, que es dato de entrenamiento.
do $g$ begin
  if to_regclass('public.rutina_series_hechas') is null or to_regclass('public.registros_ejercicio') is null or to_regprocedure('privado.exigir_socio_o_rutinas(uuid)') is null
     or to_regprocedure('public.rutina_de_socio(uuid)') is null then
    raise exception 'Guarda: faltan las rutinas del socio o su permiso';
  end if;
end $g$;

-- Lo que necesita la pantalla Entrenar: los ejercicios del día que toca, lo último que hizo y qué sugerimos hoy.
create or replace function public.entrenar_datos(p_socio_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_g uuid; v_r jsonb; v_dia int; v_items jsonb := '[]'::jsonb; v_it jsonb; v_obj int; v_peso numeric; v_reps int; v_sug jsonb; v_alt jsonb; v_grupo text; v_zona text; v_hoy date; v_hechas jsonb;
begin
  v_g := privado.exigir_socio_o_rutinas(p_socio_id);
  perform privado.exigir_funcion(v_g, 'rutinas_2');
  v_r := public.rutina_de_socio(p_socio_id);
  if v_r is null or v_r = 'null'::jsonb then return null; end if;
  v_dia := coalesce((v_r #>> '{hoy,dia}')::int, (select min((x ->> 'dia')::int) from jsonb_array_elements(v_r -> 'items') x));
  select z.zona_horaria into v_zona from public.gimnasios z where z.id = v_g;
  v_hoy := (now() at time zone v_zona)::date;
  for v_it in select x from jsonb_array_elements(v_r -> 'items') x where (x ->> 'dia')::int = v_dia loop
    v_peso := nullif(v_it #>> '{ultimo,peso}', '')::numeric; v_reps := nullif(v_it #>> '{ultimo,repeticiones}', '')::int;
    v_obj := nullif((regexp_match(coalesce(v_it ->> 'repeticiones', ''), '(\d+)\D*$'))[1], '')::int;
    v_sug := null;
    if v_peso is not null and v_obj is not null then
      v_sug := case when v_reps is not null and v_reps >= v_obj
        then jsonb_build_object('peso', trim_scale(round((v_peso + 2.5) * 2) / 2), 'texto', 'Llegaste a ' || v_obj || ' repeticiones: probá subir a ' || replace(trim_scale(round((v_peso + 2.5) * 2) / 2)::text, '.', ',') || ' kg.')
        else jsonb_build_object('peso', v_peso, 'texto', 'Mantené ' || replace(trim_scale(v_peso)::text, '.', ',') || ' kg y buscá llegar a ' || v_obj || ' repeticiones.') end;
    end if;
    select e.grupo into v_grupo from public.ejercicios e where e.id = (v_it ->> 'ejercicio_id')::uuid;
    select coalesce(jsonb_agg(jsonb_build_object('ejercicio_id', a.id, 'nombre', a.nombre) order by a.nombre), '[]'::jsonb) into v_alt
      from (select e2.id, e2.nombre from public.ejercicios e2 where e2.gimnasio_id = v_g and e2.activo and e2.grupo is not distinct from v_grupo and e2.id <> (v_it ->> 'ejercicio_id')::uuid order by e2.nombre limit 8) a;
    v_items := v_items || jsonb_build_array(v_it || jsonb_build_object('grupo', v_grupo, 'sugerido', v_sug, 'alternativas', v_alt, 'descanso_seg', 90));
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('ejercicio_id', h.ejercicio_id, 'serie', h.serie)), '[]'::jsonb) into v_hechas
    from public.rutina_series_hechas h where h.socio_id = p_socio_id and h.dia = v_dia and h.fecha = v_hoy;
  return jsonb_build_object('rutina', v_r ->> 'nombre', 'dia', v_dia, 'items', v_items, 'hechas', v_hechas);
end $$;

-- Una serie hecha. El id lo arma el celular: si llega dos veces, la segunda no hace nada (y no puede pisar la serie de otra persona).
create or replace function public.entrenar_serie(p_socio_id uuid, p_id uuid, p_dia int, p_ejercicio_id uuid, p_serie int, p_peso numeric, p_repeticiones int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_g uuid; v_rs public.rutinas_socio; v_series int; v_zona text; v_hoy date; v_nuevo uuid; v_dueno uuid;
begin
  v_g := privado.exigir_socio_o_rutinas(p_socio_id);
  perform privado.exigir_funcion(v_g, 'rutinas_2');
  if p_id is null then raise exception 'Falta el identificador de la serie' using errcode = '22023'; end if;
  if p_peso is null and p_repeticiones is null then raise exception 'Anotá el peso o las repeticiones' using errcode = '22023'; end if;
  if p_peso is not null and (p_peso < 0 or p_peso > 1000) then raise exception 'El peso va de 0 a 1000 kg' using errcode = '22023'; end if;
  if p_repeticiones is not null and p_repeticiones not between 1 and 300 then raise exception 'Las repeticiones van de 1 a 300' using errcode = '22023'; end if;
  select * into v_rs from public.rutinas_socio where socio_id = p_socio_id and quitada_en is null;
  if not found then raise exception 'No tenés una rutina asignada.' using errcode = '22023'; end if;
  select max(x.series) into v_series from public.rutina_ejercicios x where x.rutina_id = v_rs.rutina_id and x.dia = p_dia and x.ejercicio_id = p_ejercicio_id;
  -- Un ejercicio cambiado por otro del mismo gimnasio se anota igual (no cuenta como serie de la rutina).
  if v_series is null and not exists (select 1 from public.ejercicios e where e.id = p_ejercicio_id and e.gimnasio_id = v_g) then raise exception 'Ese ejercicio no es de este gimnasio.' using errcode = '22023'; end if;
  if p_serie is null or p_serie < 1 or p_serie > 30 then raise exception 'Esa serie no existe' using errcode = '22023'; end if;
  select z.zona_horaria into v_zona from public.gimnasios z where z.id = v_g;
  v_hoy := (now() at time zone v_zona)::date;
  insert into public.registros_ejercicio (id, gimnasio_id, socio_id, ejercicio_id, peso, repeticiones, anotado_por)
  values (p_id, v_g, p_socio_id, p_ejercicio_id, round(p_peso, 2), p_repeticiones, auth.uid())
  on conflict (id) do nothing returning id into v_nuevo;
  if v_nuevo is null then
    select r.socio_id into v_dueno from public.registros_ejercicio r where r.id = p_id;
    if v_dueno is distinct from p_socio_id then raise exception 'Sin permiso' using errcode = '42501'; end if;
    return false;   -- ya estaba: no se duplica
  end if;
  if v_series is not null and p_serie <= v_series then
    insert into public.rutina_series_hechas (gimnasio_id, socio_id, rutina_id, dia, ejercicio_id, serie, fecha) values (v_g, p_socio_id, v_rs.rutina_id, p_dia, p_ejercicio_id, p_serie, v_hoy)
    on conflict (gimnasio_id, socio_id, rutina_id, dia, ejercicio_id, serie, fecha) do nothing;
  end if;
  return true;
end $$;

revoke all on function public.entrenar_datos(uuid), public.entrenar_serie(uuid, uuid, int, uuid, int, numeric, int) from public, anon, authenticated;
grant execute on function public.entrenar_datos(uuid), public.entrenar_serie(uuid, uuid, int, uuid, int, numeric, int) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.entrenar_datos(uuid)', 'public.entrenar_serie(uuid, uuid, int, uuid, int, numeric, int)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
end $v$;
