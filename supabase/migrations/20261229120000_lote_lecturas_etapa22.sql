-- Etapa 22 · lote_lecturas: suma las dos lecturas que quedaron afuera (cambios_gastos_fijos hacía que Para hacer hoy de la dueña cayera a
-- 13 viajes; morosidad_resultado, lo mismo en «Más del mes»). Misma función y misma seguridad: cada lectura corre con los permisos de quien
-- llama y la lista sigue cerrada. Aditiva: el código anterior sigue andando.
do $l$
declare
  d text; n text;
  ancla constant text := '''configuracion_panel'',';
  nueva text;
begin
  if to_regprocedure('public.lote_lecturas(jsonb)') is null then raise exception 'Guarda: falta lote_lecturas'; end if;
  foreach nueva in array array['cambios_gastos_fijos', 'morosidad_resultado'] loop
    d := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
    if position('''' || nueva || '''' in d) > 0 then continue; end if;
    if (length(d) - length(replace(d, ancla, ''))) / length(ancla) <> 1 then raise exception 'Guarda: la lista de lote_lecturas no tiene la forma esperada'; end if;
    n := replace(d, ancla, ancla || '''' || nueva || ''',');
    execute n;
  end loop;
end $l$;

revoke all on function public.lote_lecturas(jsonb) from public, anon;
grant execute on function public.lote_lecturas(jsonb) to authenticated, service_role;

do $v$ begin
  if position('''cambios_gastos_fijos''' in pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure)) = 0
     or position('''morosidad_resultado''' in pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure)) = 0 then
    raise exception 'Verificación: lote_lecturas no quedó con las lecturas nuevas';
  end if;
  if has_function_privilege('anon', 'public.lote_lecturas(jsonb)', 'execute') then raise exception 'Verificación: anon puede ejecutar lote_lecturas'; end if;
end $v$;
