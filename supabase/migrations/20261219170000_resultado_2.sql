-- Resultado (19/12, etapa 11 del plan) · historia de los últimos 6 o 12 meses (entró, salió, te quedó), el mismo mes del año pasado,
-- la proyección del cierre del mes y los indicadores (ticket promedio, bajas por mes). SOLO LECTURA: no mueve plata ni cambia permisos.
-- Detrás de la llave "resultado_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regprocedure('privado.cobrado_entre(uuid,timestamptz,timestamptz)') is null
     or to_regclass('public.gastos') is null or to_regclass('public.gastos_fijos') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, el cobrado o los gastos';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''resultado_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''resultado_2'', ''titulo'', ''Resultado: historia e indicadores'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Lo que te quedó mes a mes, el mismo mes del año pasado, la proyección del cierre y los indicadores.'',\n'
      || E'      ''novedad'', ''Ahora Resultado muestra los últimos meses, la proyección del cierre y los indicadores clave.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'resultado_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- Mes a mes: entró (cobrado), salió (gastos únicos + fijos vigentes), te quedó; bajas y % de bajas; ticket promedio.
create or replace function public.resultado_historia(p_gimnasio_id uuid, p_meses int default 12) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare zona text; hoy date; actual date; n int := least(greatest(coalesce(p_meses, 12), 1), 36); antes jsonb; proy jsonb; dias_mes int; dias_pasados int;
        entro_hoy numeric; salio_mes numeric;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'resultado_2');
  select zona_horaria into zona from public.gimnasios where id = p_gimnasio_id;
  hoy := privado.dia_local(now(), zona);
  actual := date_trunc('month', hoy)::date;
  select coalesce(jsonb_agg(jsonb_build_object('mes', m, 'entro', e.entro, 'salio', e.salio, 'quedo', e.entro - e.salio,
           'pagos', e.pagos, 'ticket', case when e.pagos > 0 then round(e.entro / e.pagos, 2) end,
           'bajas', e.bajas, 'activos_al_inicio', e.base,
           'pct_bajas', case when e.base > 0 then round(100.0 * e.bajas / e.base, 1) end) order by m), '[]'::jsonb) into antes
    from generate_series((actual - make_interval(months => n - 1))::date, actual, interval '1 month') mm(m0),
         lateral (select m0::date m) q(m),
         lateral (select privado.cobrado_entre(p_gimnasio_id, privado.medianoche(q.m, zona), least(now(), privado.medianoche((q.m + interval '1 month')::date, zona))) entro,
                         (select coalesce(sum(x.monto), 0) from public.gastos x where x.gimnasio_id = p_gimnasio_id and x.mes = q.m and x.anulado_en is null)
                         + (select coalesce(sum(f.monto), 0) from public.gastos_fijos f where f.gimnasio_id = p_gimnasio_id and f.anulado_en is null and f.desde <= q.m and (f.hasta is null or f.hasta >= q.m)) salio,
                         (select count(*) from public.pagos p where p.gimnasio_id = p_gimnasio_id and p.estado = 'aprobado' and p.medio <> 'cuenta_corriente'
                             and p.aprobado_en >= privado.medianoche(q.m, zona) and p.aprobado_en < privado.medianoche((q.m + interval '1 month')::date, zona)) pagos,
                         (select count(*) from public.socios s where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en >= privado.medianoche(q.m, zona) and s.dado_de_baja_en < privado.medianoche((q.m + interval '1 month')::date, zona)) bajas,
                         (select count(*) from public.socios s where s.gimnasio_id = p_gimnasio_id and s.creado_en < privado.medianoche(q.m, zona)
                             and (s.dado_de_baja_en is null or s.dado_de_baja_en >= privado.medianoche(q.m, zona))) base) e;
  -- Proyección del cierre del mes en curso: lo cobrado hasta hoy llevado al mes entero (a igual ritmo); lo que salió, lo ya cargado.
  dias_mes := ((actual + interval '1 month')::date - actual);
  dias_pasados := hoy - actual + 1;
  entro_hoy := (select (x->>'entro')::numeric from jsonb_array_elements(antes) x where (x->>'mes')::date = actual);
  salio_mes := (select (x->>'salio')::numeric from jsonb_array_elements(antes) x where (x->>'mes')::date = actual);
  proy := jsonb_build_object('mes', actual, 'dias_pasados', dias_pasados, 'dias_mes', dias_mes, 'entro_hasta_hoy', entro_hoy,
            'entro_proyectado', case when dias_pasados >= 3 and entro_hoy > 0 then round(entro_hoy / dias_pasados * dias_mes) end,
            'salio', salio_mes);
  return jsonb_build_object('meses', antes, 'proyeccion', proy,
    'mismo_mes_anio_pasado', jsonb_build_object('mes', (actual - interval '1 year')::date,
        'entro', privado.cobrado_entre(p_gimnasio_id, privado.medianoche((actual - interval '1 year')::date, zona), privado.medianoche(((actual - interval '1 year') + interval '1 month')::date, zona)),
        'hay_datos', exists (select 1 from public.pagos p where p.gimnasio_id = p_gimnasio_id and p.estado = 'aprobado' and p.aprobado_en < privado.medianoche(((actual - interval '1 year') + interval '1 month')::date, zona))));
end $$;

revoke all on function public.resultado_historia(uuid, int) from public, anon, authenticated;
grant execute on function public.resultado_historia(uuid, int) to authenticated, service_role;

do $v$
begin
  if position('''resultado_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: resultado_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'resultado_2' and not g.es_demo) then raise exception 'Verificación: resultado_2 no puede estar prendida en un gimnasio real'; end if;
end $v$;
