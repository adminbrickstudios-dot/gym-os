-- Etapa 23 · velocidad: lecturas que las pantallas piden en lote y no estaban en la lista: con una sola afuera, el lote entero caía a una
-- lectura por viaje (la app del socio, 23 en vez de 3; igual Caja, Cantina y Estadísticas de clases). Misma función y misma seguridad:
-- cada lectura corre con los permisos de quien llama y la lista sigue cerrada. Aditiva: el código anterior sigue andando.
do $l$
declare
  d text; nueva text;
  ancla constant text := '''configuracion_panel'',';
begin
  if to_regprocedure('public.lote_lecturas(jsonb)') is null then raise exception 'Guarda: falta lote_lecturas'; end if;
  foreach nueva in array array['mejor_racha_gimnasio', 'cantina_resumen', 'combos_gimnasio', 'estadisticas_clases', 'historial_caja',
                               'lista_proveedores_cantina', 'numeros_caja', 'pedido_sugerido_cantina', 'planilla_caja', 'productos_cantina_2'] loop
    if not exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = nueva) then
      raise exception 'Guarda: falta la función %', nueva;
    end if;
    d := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
    if position('''' || nueva || '''' in d) > 0 then continue; end if;
    if (length(d) - length(replace(d, ancla, ''))) / length(ancla) <> 1 then raise exception 'Guarda: la lista de lote_lecturas no tiene la forma esperada'; end if;
    execute replace(d, ancla, ancla || '''' || nueva || ''',');
  end loop;
end $l$;

revoke all on function public.lote_lecturas(jsonb) from public, anon;
grant execute on function public.lote_lecturas(jsonb) to authenticated, service_role;

do $v$
declare
  d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
begin
  if position('''mejor_racha_gimnasio''' in d) = 0 or position('''numeros_caja''' in d) = 0 or position('''productos_cantina_2''' in d) = 0 then
    raise exception 'Verificación: lote_lecturas no quedó con las lecturas nuevas';
  end if;
  if has_function_privilege('anon', 'public.lote_lecturas(jsonb)', 'execute') then raise exception 'Verificación: anon puede ejecutar lote_lecturas'; end if;
end $v$;
