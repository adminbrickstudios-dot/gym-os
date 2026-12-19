-- Diseño 2 (12/12) · La llave "diseno_2": menú compacto, Inicio y Entrada nuevos (docs/base/diseno/). Aditiva: sin la llave el sistema queda idéntico.
-- Prendida en los [demo], apagada en los gimnasios reales (Temple Gym incluido: no se toca).
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.funciones_nuevas_gimnasio') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas o su tabla';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''diseno_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''diseno_2'', ''titulo'', ''Diseño 2: menú compacto, Inicio y Entrada nuevos'', ''plata'', false,\n'
      || E'      ''explicacion'', ''El menú lateral compacto, el Inicio con lo que hay que hacer hoy y la Entrada con el resultado en una tarjeta y la puerta de hoy en vivo.'',\n'
      || E'      ''novedad'', ''El panel tiene un menú más corto, un Inicio nuevo y una Entrada que muestra el resultado sin tapar la pantalla.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'diseno_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- ── Verificación ──
do $v$
begin
  if position('''diseno_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then
    raise exception 'Verificación: diseno_2 no quedó en el catálogo';
  end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'diseno_2' and not g.es_demo) then
    raise exception 'Verificación: diseno_2 no puede estar prendida en un gimnasio real';
  end if;
end $v$;
