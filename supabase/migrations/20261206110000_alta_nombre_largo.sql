-- Vuelta 1 (6/12) · B. Con un nombre y un apellido largos (la suma pasa de 80) crear la cuenta fallaba siempre ("No pudimos hacerlo ahora"):
-- el socio entra bien, pero el aviso al gimnasio (prospectos.nombre) admite 80. Se recorta solo el nombre del aviso; la ficha queda completa.
-- Se parcha la definición vigente de alta_online (no se copia entera).

do $m$
declare d text := pg_get_functiondef('public.alta_online(text, uuid, jsonb, integer, text)'::regprocedure);
  vieja constant text := 'values (g, v_nombre || '' '' || v_apellido, v_tel,';
  nueva constant text := 'values (g, left(v_nombre || '' '' || v_apellido, 80), v_tel,';
begin
  if position(nueva in d) > 0 then return; end if;
  if position(vieja in d) = 0 then raise exception 'Guarda: alta_online no tiene el insert del aviso que se esperaba'; end if;
  execute replace(d, vieja, nueva);
end $m$;

do $v$
begin
  if position('left(v_nombre || '' '' || v_apellido, 80)' in pg_get_functiondef('public.alta_online(text, uuid, jsonb, integer, text)'::regprocedure)) = 0 then
    raise exception 'Verificación: alta_online sigue sin recortar el nombre del aviso';
  end if;
end $v$;
