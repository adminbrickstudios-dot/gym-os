-- Caja nueva (17/12, etapa 3 · C.1, C.2, C.5) · Los números de la caja de una sede en un período, contra el período anterior del mismo largo.
-- Cuenta lo mismo que la planilla (planilla_caja), pero sumado en la base: sin tope de renglones. Solo dueño y encargado. Aditiva.
do $g$ begin
  if to_regprocedure('public.planilla_caja(uuid,date,date)') is null then raise exception 'Guarda: falta planilla_caja'; end if;
end $g$;

create or replace function public.numeros_caja(p_sede_id uuid, p_desde date default null, p_hasta date default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; zona text; d date; h date; largo int; primero int;
begin
  select s.gimnasio_id, x.zona_horaria into g, zona from public.sedes s join public.gimnasios x on x.id = s.gimnasio_id where s.id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(g, array['dueno', 'encargado'], p_sede_id);
  h := coalesce(p_hasta, privado.dia_local(now(), zona));
  d := coalesce(p_desde, h);
  if d > h then raise exception 'El período está al revés: la primera fecha es posterior a la última' using errcode = '22023'; end if;
  largo := h - d + 1;
  select extract(year from privado.dia_local(min(creado_en), zona))::int into primero from public.ventas where gimnasio_id = g and sede_id = p_sede_id;
  return (
    with mov as (
      select v.creado_en en,
             coalesce((select i.tipo from public.venta_items i where i.venta_id = v.id
                        order by array_position(array['cuota','pase','pack','producto','matricula','adicional','otro'], i.tipo) limit 1), 'otro') tipo,
             p.medio, p.monto
        from public.ventas v
        join public.pagos p on p.venta_id = v.id
        left join public.turnos_caja t on t.id = p.turno_caja_id
       where v.gimnasio_id = g and v.sede_id = p_sede_id
         and v.creado_en >= ((d - largo)::timestamp - interval '1 day') and v.creado_en < (h::timestamp + interval '2 days')
         and (p.estado = 'aprobado' or (p.estado = 'anulado' and p.medio = 'efectivo' and t.cerrado_en <= v.anulada_en))
      union all
      select m.creado_en, m.tipo, 'efectivo', case when m.tipo = 'retiro' then -m.monto else m.monto end
        from public.movimientos_caja m join public.turnos_caja t on t.id = m.turno_caja_id join public.cajas c on c.id = t.caja_id
       where m.gimnasio_id = g and c.sede_id = p_sede_id
         and m.creado_en >= ((d - largo)::timestamp - interval '1 day') and m.creado_en < (h::timestamp + interval '2 days')
    ), dias as (
      select privado.dia_local(en, zona) dia, en, tipo, medio, monto from mov
    ), ahora as (select * from dias where dia between d and h),
    antes as (select * from dias where dia between d - largo and d - 1)
    select jsonb_build_object(
      'desde', d, 'hasta', h, 'primer_anio', primero,
      'entro', (select coalesce(sum(monto), 0) from ahora where monto > 0),
      'salio', (select coalesce(-sum(monto), 0) from ahora where monto < 0),
      'antes', jsonb_build_object('desde', d - largo, 'hasta', d - 1,
        'entro', (select coalesce(sum(monto), 0) from antes where monto > 0), 'salio', (select coalesce(-sum(monto), 0) from antes where monto < 0)),
      'por_medio', coalesce((select jsonb_agg(jsonb_build_object('clave', medio, 'monto', total) order by total desc)
                               from (select medio, sum(monto) total from ahora where monto > 0 group by medio) x), '[]'::jsonb),
      'por_tipo', coalesce((select jsonb_agg(jsonb_build_object('clave', tipo, 'monto', total) order by total desc)
                              from (select tipo, sum(monto) total from ahora where monto > 0 group by tipo) x), '[]'::jsonb),
      -- Un día: por hora. Hasta dos meses: por día. Más: por mes.
      'paso', case when largo = 1 then 'hora' when largo <= 62 then 'dia' else 'mes' end,
      'serie', coalesce((select jsonb_agg(jsonb_build_object('clave', k, 'monto', total) order by k)
                           from (select case when largo = 1 then to_char(en at time zone zona, 'HH24') when largo <= 62 then dia::text else to_char(dia, 'YYYY-MM') end k,
                                        sum(monto) total
                                   from ahora where monto > 0 group by 1) x), '[]'::jsonb)));
end $$;
revoke all on function public.numeros_caja(uuid, date, date) from public, anon, authenticated;
grant execute on function public.numeros_caja(uuid, date, date) to authenticated, service_role;

-- ── Verificación ──
do $v$ begin
  if has_function_privilege('anon', 'public.numeros_caja(uuid,date,date)', 'execute') then raise exception 'Verificación: anon no puede ejecutar numeros_caja'; end if;
end $v$;
