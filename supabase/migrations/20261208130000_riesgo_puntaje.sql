-- Vuelta 3 · 1 (8/12) · Riesgo de baja con puntaje. Con la llave riesgo_puntaje: suma "hace N días que no viene" aunque antes viniera poco,
-- ordena por puntaje y dice si conviene cobrarle. Sin la llave, riesgo_baja devuelve exactamente lo de antes. Se calcula, nunca se guarda.
do $g$ begin
  if to_regprocedure('public.riesgo_baja(uuid, uuid)') is null or to_regprocedure('privado.funcion_activa(uuid, text)') is null then
    raise exception 'Guarda: falta riesgo_baja o las llaves'; end if;
end $g$;

-- ── La llave: prendida en los [demo], apagada en los gimnasios reales ──
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''riesgo_puntaje''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''riesgo_puntaje'', ''titulo'', ''Riesgo de baja con puntaje'', ''plata'', false,\n'
      || E'      ''explicacion'', ''En Retención y en la ficha: un puntaje por socio (dejó de venir, viene menos, no reserva, cuota por vencer), el motivo en palabras y al lado WhatsApp y Cobrar.'',\n'
      || E'      ''novedad'', ''Retención ordena a los socios en riesgo por puntaje y deja escribirles o cobrarles desde ahí.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;
insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'riesgo_puntaje', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create or replace function privado.puntaje_riesgo(p_porque text[]) returns int
language sql immutable set search_path = '' as $$
  select coalesce(sum(case when x like 'Pidió la baja%' then 5 when x like '%días que no viene' then 3
                           when x like 'Venía %' or x like 'Pidió una pausa%' then 2 else 1 end), 0)::int
    from unnest(p_porque) x
$$;
revoke all on function privado.puntaje_riesgo(text[]) from public, anon, authenticated;

do $m$
declare d text := pg_get_functiondef('public.riesgo_baja(uuid, uuid)'::regprocedure); n text; x record;
begin
  if position('con_puntaje' in d) > 0 then return; end if;
  n := d;
  for x in select * from (values
    ('declare zona text;', 'declare con_puntaje boolean := privado.funcion_activa(p_gimnasio_id, ''riesgo_puntaje''); dias_aus int; zona text;'),
    ('  return coalesce((
    with activos as (', '  select c.retencion_dias_ausencia into dias_aus from public.configuracion_gimnasio c where c.gimnasio_id = p_gimnasio_id;
  return coalesce((
    with activos as ('),
    ('          -- COM-2: socio nuevo', '          -- Con puntaje: dejó de venir aunque antes viniera poco.
          case when con_puntaje and not coalesce(v.antes >= 1.5 and v.ahora_sem <= v.antes / 2, false) and a.ultimo < ahora - make_interval(days => dias_aus)
               then ''Hace '' || ((ahora at time zone zona)::date - (a.ultimo at time zone zona)::date) || '' días que no viene'' end,
          -- COM-2: socio nuevo'),
    ('''nivel'', case when c.pidio_baja or cardinality(c.porque) >= 2 then', '''nivel'', case when c.pidio_baja or cardinality(c.porque) >= 2 or (con_puntaje and privado.puntaje_riesgo(c.porque) >= 3) then'),
    ('::text, ''varios''))))', '::text, ''varios''))))
             || case when con_puntaje then jsonb_build_object(''puntaje'', privado.puntaje_riesgo(c.porque), ''cobrar'', not c.renovo and c.fin <= ahora + interval ''7 days'') else ''{}''::jsonb end'),
    ('order by (c.pidio_baja', 'order by case when con_puntaje then privado.puntaje_riesgo(c.porque) end desc nulls last, (c.pidio_baja')
  ) t(antes, despues) loop
    if position(x.antes in n) = 0 then raise exception 'Guarda: riesgo_baja no tiene "%"', x.antes; end if;
    n := replace(n, x.antes, x.despues);
  end loop;
  execute n;
end $m$;

do $v$
begin
  if position('con_puntaje' in pg_get_functiondef('public.riesgo_baja(uuid, uuid)'::regprocedure)) = 0 then raise exception 'Verificación: riesgo_baja sin puntaje'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio x join public.gimnasios g on g.id = x.gimnasio_id
              where not g.es_demo and x.clave = 'riesgo_puntaje' and x.activa) then
    raise exception 'Verificación: riesgo_puntaje quedó prendida en un gimnasio real'; end if;
end $v$;
