-- 29/11 · Resultado del mes en UN viaje: sus lecturas entran a la lista de lote_lecturas (antes eran 11 llamadas sueltas, 13 viajes con el
-- marco; el código ya las pide en lote y, sin esta migración, cae solo a pedirlas de a una como antes: compatible con la base vieja y nueva).
-- Solo suma nombres a la lista: cada función sigue con sus propios permisos (lote_lecturas no es security definer).
-- Aditiva e idempotente. Sin begin/commit: el aplicador abre la transacción.

-- Guarda de entrada: la lista termina como la dejó 20261126130000, y las funciones existen.
do $g$
declare f text;
begin
  if to_regprocedure('public.lote_lecturas(jsonb)') is null then raise exception 'Guarda: falta lote_lecturas'; end if;
  foreach f in array array['resultado_mes', 'ganancia_mes', 'motivos_baja_mes', 'cupones_panel', 'deuda_con_socios', 'resultado_por_sede',
                           'tasa_de_cobro', 'ingresos_por_hora_y_dia', 'valor_del_socio'] loop
    if not exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = f) then raise exception 'Guarda: falta public.%', f; end if;
  end loop;
end $g$;

do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''resultado_mes''' in def) = 0 then
    if position('''historia_socio'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261126130000)'; end if;
    def := replace(def, '''historia_socio'']',
      '''historia_socio'',''resultado_mes'',''ganancia_mes'',''motivos_baja_mes'',''cupones_panel'',''deuda_con_socios'',''resultado_por_sede'',''tasa_de_cobro'',''ingresos_por_hora_y_dia'',''valor_del_socio'']');
    execute def;
  end if;
end $lote$;

-- Verificación: están todas, y lote_lecturas sigue sin security definer, con search_path vacío y sin anon.
do $v$
declare f text; def text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
begin
  foreach f in array array['resultado_mes', 'ganancia_mes', 'motivos_baja_mes', 'cupones_panel', 'deuda_con_socios', 'resultado_por_sede',
                           'tasa_de_cobro', 'ingresos_por_hora_y_dia', 'valor_del_socio', 'historia_socio', 'plata_en_juego'] loop
    if position('''' || f || '''' in def) = 0 then raise exception 'Verificación: falta % en lote_lecturas', f; end if;
  end loop;
  if (select prosecdef from pg_proc where oid = 'public.lote_lecturas(jsonb)'::regprocedure) then raise exception 'Verificación: lote_lecturas quedó security definer'; end if;
  if not exists (select 1 from pg_proc where oid = 'public.lote_lecturas(jsonb)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: lote_lecturas sin search_path vacío'; end if;
  if has_function_privilege('anon', 'public.lote_lecturas(jsonb)', 'execute') then raise exception 'Verificación: anon puede ejecutar lote_lecturas'; end if;
end $v$;
