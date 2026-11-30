-- Vuelta grande 29/11 · ítem 1 · Pase 2.0 es el único: las funciones de la organización dejan de pedir la llave pase_2_organizacion
-- (siguen pidiendo el rol). La llave queda en el catálogo y en funciones_nuevas_gimnasio: se saca en una publicación posterior (≥7 días).
-- Compatible con el código anterior: el código viejo con la llave apagada no llama a estas funciones; con la llave prendida, igual que hoy.
-- No toca datos. Idempotente; sin begin/commit (el aplicador abre la transacción).

do $g$
begin
  if to_regprocedure('privado.exigir_organizacion(uuid, text[])') is null then raise exception 'Guarda: falta privado.exigir_organizacion (20261126100000)'; end if;
  if to_regprocedure('public.si_cobras_lo_que_falta(uuid, timestamptz)') is null then raise exception 'Guarda: falta si_cobras_lo_que_falta'; end if;
  if to_regprocedure('public.ocupacion_por_hora(uuid, uuid, timestamptz)') is null then raise exception 'Guarda: falta ocupacion_por_hora'; end if;
end $g$;

do $r$
declare f text; def text;
begin
  foreach f in array array['privado.exigir_organizacion(uuid, text[])', 'public.si_cobras_lo_que_falta(uuid, timestamptz)', 'public.ocupacion_por_hora(uuid, uuid, timestamptz)'] loop
    def := pg_get_functiondef(f::regprocedure);
    if position('pase_2_organizacion' in def) > 0 then
      if position('perform privado.exigir_funcion(p_gimnasio_id, ''pase_2_organizacion'');' in def) = 0 then
        raise exception 'Guarda: % pide la llave de una forma que no se esperaba', f;
      end if;
      execute replace(def, 'perform privado.exigir_funcion(p_gimnasio_id, ''pase_2_organizacion'');', '-- Pase 2.0 es el único (20261130110000): ya no pide la llave.');
    end if;
  end loop;
end $r$;

do $v$
declare f text;
begin
  foreach f in array array['privado.exigir_organizacion(uuid, text[])', 'public.si_cobras_lo_que_falta(uuid, timestamptz)', 'public.ocupacion_por_hora(uuid, uuid, timestamptz)'] loop
    if position('exigir_funcion(p_gimnasio_id, ''pase_2_organizacion'')' in pg_get_functiondef(f::regprocedure)) > 0 then raise exception 'Verificación: % sigue pidiendo la llave', f; end if;
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
  end loop;
  if position('exigir_equipo' in pg_get_functiondef('privado.exigir_organizacion(uuid, text[])'::regprocedure)) = 0 then raise exception 'Verificación: exigir_organizacion dejó de pedir el rol'; end if;
end $v$;
