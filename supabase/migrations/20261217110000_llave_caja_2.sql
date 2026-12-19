-- Caja nueva (17/12, etapa 3 del plan) · La llave "caja_2": Cobrar y vender, Planilla y Números (docs/base/diseno/caja-*.png). Aditiva: sin la llave, Caja y Vender quedan como hoy.
-- Prendida en los [demo], apagada en los gimnasios reales (Temple Gym incluido: no se toca).
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.funciones_nuevas_gimnasio') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas o su tabla';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''caja_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''caja_2'', ''titulo'', ''Caja nueva: cobrar y vender, planilla y números'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Una sola pantalla para cobrar cuotas, pases y productos, la planilla del día con carga rápida y los números de la caja. Vender pasa a vivir acá.'',\n'
      || E'      ''novedad'', ''Cobrar y vender ahora están en la Caja, con una planilla para ver y cargar los movimientos.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'caja_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- ── Verificación ──
do $v$
begin
  if position('''caja_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then
    raise exception 'Verificación: caja_2 no quedó en el catálogo';
  end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'caja_2' and not g.es_demo) then
    raise exception 'Verificación: caja_2 no puede estar prendida en un gimnasio real';
  end if;
end $v$;
