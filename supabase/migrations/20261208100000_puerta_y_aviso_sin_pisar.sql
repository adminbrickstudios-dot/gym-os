-- Las dos pruebas que fallaban en Actions (run 47912567606): R3 y P11 le habían cambiado el sentido a un dato que ya existía.
--   P11  buscar_socios devolvía 'gris' donde la puerta dice 'rojo'. El color y el texto vuelven a ser los de la puerta
--        (una sola fuente de verdad) y "está al día pero fuera de su horario" va en un dato aparte, fuera_de_horario.
--   R3   avisos_clase pasó a contar en "personas" solo a quienes tenían celular. "personas" vuelve a ser a cuántos iba
--        el aviso y "avisados" dice a cuántos se les pudo escribir.

do $g$
begin
  if to_regclass('public.avisos_clase') is null then raise exception 'Guarda: falta avisos_clase'; end if;
  if to_regprocedure('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)') is null then raise exception 'Guarda: falta buscar_socios'; end if;
end $g$;

-- La columna "personas" de la tabla sigue siendo a cuántos se les pudo escribir (R3); en_lista, a cuántos iba.
alter table public.avisos_clase add column if not exists en_lista int check (en_lista >= 0);

do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('public.avisar_clase(uuid, text)'::regprocedure);
  if position('en_lista' in d) = 0 then
    n := replace(d, 'texto, personas, creado_por)', 'texto, personas, en_lista, creado_por)');
    n := replace(n, 't, con_celular, eid)', 't, con_celular, jsonb_array_length(r), eid)');
    if position('jsonb_array_length(r), eid)' in n) = 0 or position('personas, en_lista' in n) = 0 then raise exception 'Guarda: avisar_clase no tiene el insert que se esperaba'; end if;
    execute n;
  end if;

  d := pg_get_functiondef('public.avisos_clase(uuid)'::regprocedure);
  if position('avisados' in d) = 0 then
    n := replace(d, '''personas'', a.personas)', '''personas'', coalesce(a.en_lista, a.personas), ''avisados'', a.personas)');
    if n = d then raise exception 'Guarda: avisos_clase no tiene lo que se esperaba'; end if;
    execute n;
  end if;

  -- Cambia lo que devuelve (una columna más al final): hay que borrar y crear. El código anterior la ignora.
  d := pg_get_functiondef('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)'::regprocedure);
  if position('fuera_de_horario' in d) = 0 then
    n := replace(d, 'dejo_de_venir boolean)', 'dejo_de_venir boolean, fuera_de_horario boolean)');
    n := replace(n, 'case when s.motivo = ''fuera_de_franja'' and s.cubierto_hasta > now() then ''gris'' else s.color end', 's.color');
    n := replace(n, 'case when s.motivo = ''fuera_de_franja'' and s.cubierto_hasta > now() then ''Fuera de su horario'' else s.texto end', 's.texto');
    n := replace(n, 'make_interval(days => coalesce(ausencia, 14)))', 'make_interval(days => coalesce(ausencia, 14))),
         coalesce(s.motivo = ''fuera_de_franja'' and s.cubierto_hasta > now(), false)');
    if position('dejo_de_venir boolean, fuera_de_horario boolean)' in n) = 0 or position('Fuera de su horario' in n) > 0 or position('''gris''' in n) > 0
       or position('coalesce(s.motivo = ''fuera_de_franja''' in n) = 0 then raise exception 'Guarda: buscar_socios no tiene lo que se esperaba'; end if;
    drop function public.buscar_socios(uuid, text, integer, uuid, text, uuid, text);
    execute n;
  end if;
end $m$;

revoke all on function public.buscar_socios(uuid, text, integer, uuid, text, uuid, text) from public, anon, authenticated;
grant execute on function public.buscar_socios(uuid, text, integer, uuid, text, uuid, text) to authenticated, service_role;

do $v$
begin
  if has_function_privilege('anon', 'public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)', 'execute') then raise exception 'Verificación: buscar_socios quedó para anon'; end if;
  if position('fuera_de_horario' in pg_get_functiondef('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)'::regprocedure)) = 0 then raise exception 'Verificación: falta fuera_de_horario'; end if;
  if position('avisados' in pg_get_functiondef('public.avisos_clase(uuid)'::regprocedure)) = 0 then raise exception 'Verificación: falta avisados'; end if;
end $v$;
