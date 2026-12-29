-- Etapa 23 · velocidad: la app del socio pide mejor_racha_gimnasio dentro de su lote; no estaba en la lista y el lote entero caía a una
-- lectura por viaje (23 en vez de 3). Misma función y misma seguridad: cada lectura corre con los permisos de quien llama y la lista sigue
-- cerrada. Aditiva: el código anterior sigue andando.
do $l$
declare
  d text;
  ancla constant text := '''configuracion_panel'',';
begin
  if to_regprocedure('public.lote_lecturas(jsonb)') is null or to_regprocedure('public.mejor_racha_gimnasio(uuid)') is null then
    raise exception 'Guarda: faltan lote_lecturas o mejor_racha_gimnasio';
  end if;
  d := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''mejor_racha_gimnasio''' in d) = 0 then
    if (length(d) - length(replace(d, ancla, ''))) / length(ancla) <> 1 then raise exception 'Guarda: la lista de lote_lecturas no tiene la forma esperada'; end if;
    execute replace(d, ancla, ancla || '''mejor_racha_gimnasio'',');
  end if;
end $l$;

revoke all on function public.lote_lecturas(jsonb) from public, anon;
grant execute on function public.lote_lecturas(jsonb) to authenticated, service_role;

do $v$ begin
  if position('''mejor_racha_gimnasio''' in pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure)) = 0 then
    raise exception 'Verificación: lote_lecturas no quedó con mejor_racha_gimnasio';
  end if;
  if has_function_privilege('anon', 'public.lote_lecturas(jsonb)', 'execute') then raise exception 'Verificación: anon puede ejecutar lote_lecturas'; end if;
end $v$;
