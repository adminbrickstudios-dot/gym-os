-- Etapa 20 · 2 · lote_lecturas: suma las lecturas con las que Caja, Vender, Inicio, Tareas, Resultado, Planes, Interesados y la app del socio
-- hacían un viaje cada una. Misma función, misma seguridad: cada lectura sigue corriendo con el usuario de quien llama (sus permisos,
-- los de su gimnasio y los de su sección valen igual que sueltas) y la lista sigue cerrada. Aditiva: el código anterior sigue andando.
do $g$ begin
  if to_regprocedure('public.lote_lecturas(jsonb)') is null then raise exception 'Guarda: falta lote_lecturas'; end if;
end $g$;

-- La próxima clase de la sede (la que Clases elige por defecto): se pide en el mismo viaje que la semana, y con «cada» sale su lista de anotados.
-- (dos columnas: con una sola, el lote devolvería el valor suelto y no una fila con nombre)
drop function if exists public.clase_proxima(uuid);
create or replace function public.clase_proxima(p_sede_id uuid) returns table (clase_id uuid, inicio timestamptz)
language plpgsql stable security definer set search_path = ''
as $f$
declare g uuid;
begin
  select s.gimnasio_id into g from public.sedes s where s.id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(g, array['dueno', 'encargado', 'recepcion', 'profe'], p_sede_id);
  return query select c.id, c.inicio from public.clases c
    where c.sede_id = p_sede_id and c.cancelada_en is null and c.fin >= now() and c.inicio < now() + interval '7 days'
    order by c.inicio limit 1;
end $f$;
revoke all on function public.clase_proxima(uuid) from public, anon;
grant execute on function public.clase_proxima(uuid) to authenticated, service_role;

do $l$
declare
  d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure); n text;
  ancla constant text := '''configuracion_panel'',';
  nuevas constant text := '''productos_vencen_semana'',''clases_por_avisar'',''interesados_sin_seguimiento'',''cajas_para_revisar'',''botones_caja'',''codigos_productos'','
    || '''ultimas_ventas'',''resumen_caja'',''cobros_de_turnos'',''precios_cantidad'',''config_aumento'',''aumentos_hechos'',''aviso_previo_aumento'',''resumen_dueno'','
    || '''hoy_extra'',''origen_altas_reporte'',''ganancia_mes_2'',''resultado_todo'',''resultado_historia'',''pestanas_app'',''mi_socio'',''avisos_app_socio_2'','
    || '''entrenar_datos'',''objetivos_de_socio'',''ritmo_objetivos'',''series_hechas_hoy'',''progreso_socio'',''politica_reservas'',''avisos_lugar_socio'','
    || '''wods_socio'',''horarios_para_turno'',''turnos_socio'',''motivos_reserva'',''profes_de_clases'',''clase_proxima'',';
begin
  if position('''clase_proxima''' in d) = 0 then
    if (length(d) - length(replace(d, ancla, ''))) / length(ancla) <> 1 then raise exception 'Guarda: la lista de lote_lecturas no tiene la forma esperada'; end if;
    n := replace(d, ancla, ancla || nuevas);
    execute n;
  end if;
end $l$;

-- «cada» (una lectura por cada elemento de otra): salta los elementos sin valor (una caja cerrada no tiene turno) y, con "lista": true,
-- pasa el valor como lista de uno (cobros_de_turnos recibe una lista de turnos).
do $c$
declare
  d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure); n text;
  viejo constant text := E'jsonb_array_elements(coalesce(fuente, ''[]''::jsonb)) e loop\n          sql := format(''select to_jsonb(public.%I(%I => %L))'', f, cada ->> ''arg'', el ->> (cada ->> ''campo''));';
  nuevo constant text := E'jsonb_array_elements(coalesce(fuente, ''[]''::jsonb)) e where (e ->> (cada ->> ''campo'')) is not null loop\n          sql := format(''select to_jsonb(public.%I(%I => %L))'', f, cada ->> ''arg'', case when coalesce((cada ->> ''lista'')::boolean, false) then ''{'' || (el ->> (cada ->> ''campo'')) || ''}'' else el ->> (cada ->> ''campo'') end);';
begin
  if position('''lista''' in d) = 0 then
    n := replace(d, viejo, nuevo);
    if n = d then raise exception 'Guarda: el «cada» de lote_lecturas no tiene la forma esperada'; end if;
    execute n;
  end if;
end $c$;

-- «cada» con "todos": UNA llamada con la lista de todos los valores (motivos_reserva y profes_de_clases reciben la lista de clases).
do $t$
declare d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure); n text;
begin
  if position('''todos''' in d) = 0 then
    n := replace(d, E'        acum := ''{}''::jsonb;\n', E'        if coalesce((cada ->> ''todos'')::boolean, false) then\n          sql := format(''select to_jsonb(public.%I(%I => %L))'', f, cada ->> ''arg'', ''{'' || coalesce((select string_agg(x ->> (cada ->> ''campo''), '','') from jsonb_array_elements(coalesce(fuente, ''[]''::jsonb)) x where (x ->> (cada ->> ''campo'')) is not null), '''') || ''}'');\n          execute sql into res;\n        else\n        acum := ''{}''::jsonb;\n');
    n := replace(n, E'        res := acum;\n', E'        res := acum;\n        end if;\n');
    if n = d or position('''todos''' in n) = 0 then raise exception 'Guarda: el «cada» de lote_lecturas no tiene la forma esperada (todos)'; end if;
    execute n;
  end if;
end $t$;

-- «cada» con una lectura que devuelve filas (lista_clase): una lista, y vacía si no hay filas (antes daba null).
do $s$
declare d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure); n text;
  viejo constant text := 'format(''select to_jsonb(public.%I(%I => %L))''';
  nuevo constant text := 'format(case when conjunto then ''select coalesce(jsonb_agg(to_jsonb(r)), ''''[]''''::jsonb) from public.%I(%I => %L) r'' else ''select to_jsonb(public.%I(%I => %L))'' end';
begin
  if position('jsonb_agg(to_jsonb(r)), ''''[]''''::jsonb) from public.%I(%I' in d) = 0 then
    n := replace(d, viejo, nuevo);
    if n = d then raise exception 'Guarda: el «cada» de lote_lecturas no tiene la forma esperada (filas)'; end if;
    execute n;
  end if;
end $s$;

revoke all on function public.lote_lecturas(jsonb) from public, anon;
grant execute on function public.lote_lecturas(jsonb) to authenticated, service_role;

do $v$
declare d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure); f text;
begin
  if position('''lista''' in d) = 0 then raise exception 'Verificación: el «cada» no acepta lista'; end if;
  foreach f in array array['clase_proxima','resumen_caja','cajas_para_revisar','hoy_extra','resultado_todo','pestanas_app','mi_socio','profes_de_clases','motivos_reserva'] loop
    if position('''' || f || '''' in d) = 0 then raise exception 'Verificación: lote_lecturas no tiene %', f; end if;
    if not exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = f) then raise exception 'Verificación: falta public.%', f; end if;
  end loop;
  if has_function_privilege('anon', 'public.lote_lecturas(jsonb)', 'execute') then raise exception 'Verificación: anon puede ejecutar lote_lecturas'; end if;
  if not has_function_privilege('authenticated', 'public.lote_lecturas(jsonb)', 'execute') then raise exception 'Verificación: authenticated no puede ejecutar lote_lecturas'; end if;
end $v$;
