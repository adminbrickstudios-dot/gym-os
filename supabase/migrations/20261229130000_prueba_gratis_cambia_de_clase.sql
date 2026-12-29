-- Etapa 22 · 4: «Cambiar solo esta» y «Mover clase» fallaban si la clase tenía una prueba gratis anotada: cambiar_clase
-- (lo_grande) y deshacer_mover_clase_2 (clases_2) pasan la prueba a la clase nueva, y el candado de la tabla no dejaba
-- tocar clase_id («En pruebas_gratis solo se puede cambiar…»). Se suma clase_id a lo que el candado deja cambiar.
-- Nadie gana permisos: authenticated y anon no tienen update sobre la tabla; solo la escriben las funciones.
do $$ begin
  if to_regclass('public.pruebas_gratis') is null or to_regprocedure('privado.hecho_inmutable()') is null then
    raise exception 'Faltan pruebas_gratis o privado.hecho_inmutable';
  end if;
end $$;

drop trigger if exists pruebas_gratis_inmutable on public.pruebas_gratis;
create trigger pruebas_gratis_inmutable before update or delete on public.pruebas_gratis
  for each row execute function privado.hecho_inmutable('socio_id', 'clase_id', 'anulada_en', 'anulada_por', 'anulada_motivo');

do $$ begin
  if not exists (select 1 from pg_trigger t where t.tgrelid = 'public.pruebas_gratis'::regclass and t.tgname = 'pruebas_gratis_inmutable'
                  and position('clase_id' in pg_get_triggerdef(t.oid)) > 0) then
    raise exception 'El candado de pruebas_gratis no quedó con clase_id';
  end if;
  if has_table_privilege('authenticated', 'public.pruebas_gratis', 'update') or has_table_privilege('anon', 'public.pruebas_gratis', 'update') then
    raise exception 'pruebas_gratis no debe poder editarse directo';
  end if;
end $$;
