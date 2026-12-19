-- Socios + ficha (19/12, etapa 6 del plan) · La llave "socios_2": la ficha sin números repetidos y con las acciones juntas, y lo que sume la etapa.
-- Aditiva. Prendida en los [demo], apagada en los gimnasios reales (Temple Gym incluido: no se toca).
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.funciones_nuevas_gimnasio') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas o su tabla';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''socios_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''socios_2'', ''titulo'', ''Socios y ficha ordenados'', ''plata'', false,\n'
      || E'      ''explicacion'', ''La ficha del socio sin números repetidos y con todas las acciones juntas.'',\n'
      || E'      ''novedad'', ''La ficha del socio ahora muestra cada número una sola vez y junta las acciones en un lugar.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'socios_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

do $v$
begin
  if position('''socios_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then
    raise exception 'Verificación: socios_2 no quedó en el catálogo';
  end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'socios_2' and not g.es_demo) then
    raise exception 'Verificación: socios_2 no puede estar prendida en un gimnasio real';
  end if;
end $v$;
