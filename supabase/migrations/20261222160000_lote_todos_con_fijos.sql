-- Etapa 20 · 2 (arreglo): el «cada» con «todos» de lote_lecturas llamaba a la función solo con la lista; motivos_reserva también pide p_socio_id.
-- Ahora acepta «fijos» (objeto nombre → valor) que se suman a la llamada. Aditiva e idempotente; la 20261222140000 ya está entregada y no se edita.
do $g$ begin
  if position('todos' in pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure)) = 0 then
    raise exception 'Guarda: falta el «todos» de lote_lecturas (20261222140000)';
  end if;
end $g$;

do $t$
declare
  d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  n text;
begin
  if position('''fijos''' in d) = 0 then
    -- antes de ejecutar la llamada del «todos», se le suman los fijos: (p_clase_ids => ...) pasa a (<fijos>, p_clase_ids => ...)
    n := replace(d, $a$          execute sql into res;
        else
$a$, $b$          if cada ? 'fijos' then
            sql := replace(sql, format('(%I => ', cada ->> 'arg'),
                           '(' || (select string_agg(format('%I => %L', e.k, e.v), ', ') from jsonb_each_text(cada -> 'fijos') as e(k, v)) || ', ' || format('%I => ', cada ->> 'arg'));
          end if;
          execute sql into res;
        else
$b$);
    if n = d or position('''fijos''' in n) = 0 then raise exception 'Guarda: el «todos» de lote_lecturas no tiene la forma esperada (fijos)'; end if;
    execute n;
  end if;
end $t$;

revoke all on function public.lote_lecturas(jsonb) from public, anon;
grant execute on function public.lote_lecturas(jsonb) to authenticated, service_role;

do $v$ begin
  if position('''fijos''' in pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure)) = 0 then raise exception 'Verificación: lote_lecturas no quedó con «fijos»'; end if;
  if has_function_privilege('anon', 'public.lote_lecturas(jsonb)', 'execute') then raise exception 'Verificación: anon puede ejecutar lote_lecturas'; end if;
end $v$;
