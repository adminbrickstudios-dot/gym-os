-- Caja nueva (17/12, etapa 3 · B.1) · La planilla: un renglón por pago de venta y por movimiento de caja de una sede en un período.
-- Solo dueño y encargado (arqueo ciego: la recepción no ve totales). Aditiva.
do $g$ begin
  if to_regprocedure('privado.dia_local(timestamptz,text)') is null or to_regclass('public.movimientos_caja') is null then
    raise exception 'Guarda: faltan dia_local o movimientos_caja';
  end if;
end $g$;

create or replace function public.planilla_caja(p_sede_id uuid, p_desde date default null, p_hasta date default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; zona text; d date; h date;
begin
  select s.gimnasio_id, x.zona_horaria into g, zona from public.sedes s join public.gimnasios x on x.id = s.gimnasio_id where s.id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(g, array['dueno', 'encargado'], p_sede_id);
  h := coalesce(p_hasta, privado.dia_local(now(), zona));
  d := coalesce(p_desde, h);
  if d > h then raise exception 'El período está al revés: la primera fecha es posterior a la última' using errcode = '22023'; end if;
  return jsonb_build_object('desde', d, 'hasta', h, 'filas', coalesce((
    select jsonb_agg(f.fila order by f.en desc) from (
      select v.creado_en en, jsonb_build_object(
          'id', coalesce(p.id, v.id), 'venta_id', v.id, 'en', v.creado_en,
          'tipo', coalesce((select i.tipo from public.venta_items i where i.venta_id = v.id
                             order by array_position(array['cuota','pase','pack','producto','matricula','adicional','otro'], i.tipo) limit 1), 'otro'),
          'concepto', coalesce((select string_agg(i.descripcion, ', ' order by i.id)
                                  from public.venta_items i where i.venta_id = v.id), 'Venta'),
          'socio', (select trim(s.nombre || ' ' || s.apellido) from public.socios s where s.id = v.socio_id),
          'medio', p.medio, 'monto', coalesce(p.monto, 0),
          'quien', (select e.nombre from public.equipo e where e.id = v.creado_por),
          'notas', coalesce((select jsonb_agg(n.texto order by n.creada_en) from public.notas n where n.gimnasio_id = g and n.sobre = 'venta' and n.sobre_id = v.id and n.anulada_en is null), '[]'::jsonb),
          'anulada', v.estado = 'anulada', 'pendiente', coalesce(p.estado = 'pendiente', false),
          -- Cuenta en los totales lo que entró: lo aprobado, y el efectivo de una venta anulada cuando la caja ya estaba cerrada (su devolución va aparte).
          'cuenta', coalesce(p.estado = 'aprobado' or (p.estado = 'anulado' and p.medio = 'efectivo' and t.cerrado_en <= v.anulada_en), false)) fila
        from public.ventas v
        left join public.pagos p on p.venta_id = v.id and p.estado <> 'rechazado'
        left join public.turnos_caja t on t.id = p.turno_caja_id
       where v.gimnasio_id = g and v.sede_id = p_sede_id
         and v.creado_en >= (d::timestamp - interval '1 day') and v.creado_en < (h::timestamp + interval '2 days')
         and privado.dia_local(v.creado_en, zona) between d and h
      union all
      select m.creado_en, jsonb_build_object('id', m.id, 'venta_id', null, 'en', m.creado_en, 'tipo', m.tipo, 'concepto', m.motivo, 'socio', null,
          'medio', 'efectivo', 'monto', case when m.tipo = 'retiro' then -m.monto else m.monto end,
          'quien', (select e.nombre from public.equipo e where e.id = m.creado_por),
          'notas', coalesce((select jsonb_agg(n.texto order by n.creada_en) from public.notas n where n.gimnasio_id = g and n.sobre = 'movimiento_caja' and n.sobre_id = m.id and n.anulada_en is null), '[]'::jsonb), 'anulada', false, 'pendiente', false, 'cuenta', true)
        from public.movimientos_caja m join public.turnos_caja t on t.id = m.turno_caja_id join public.cajas c on c.id = t.caja_id
       where m.gimnasio_id = g and c.sede_id = p_sede_id
         and m.creado_en >= (d::timestamp - interval '1 day') and m.creado_en < (h::timestamp + interval '2 days')
         and privado.dia_local(m.creado_en, zona) between d and h
      order by 1 desc limit 3000) f), '[]'::jsonb));
end $$;
revoke all on function public.planilla_caja(uuid, date, date) from public, anon, authenticated;
grant execute on function public.planilla_caja(uuid, date, date) to authenticated, service_role;

-- ── Verificación ──
do $v$ begin
  if has_function_privilege('anon', 'public.planilla_caja(uuid,date,date)', 'execute') then raise exception 'Verificación: anon no puede ejecutar planilla_caja'; end if;
end $v$;
