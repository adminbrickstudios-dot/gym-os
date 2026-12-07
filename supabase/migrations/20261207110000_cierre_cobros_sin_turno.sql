-- Plata (aprobado el 7/12) · P4. "Cierre del día" salía de los turnos de caja: con la caja sin abrir, $125.000 cobrados por transferencia, débito
-- y MercadoPago no aparecían. Los cobros que no son en efectivo y no pasaron por ningún turno, del mismo día de caja, con la misma forma que
-- cobros_de_turnos. No cambia el sobra/falta (sigue siendo solo el efectivo de las cajas contadas).

do $g$
begin
  if to_regprocedure('public.reporte_dia(uuid, date)') is null then raise exception 'Guarda: falta reporte_dia'; end if;
end $g$;

create or replace function public.cobros_sin_turno(p_sede_id uuid, p_dia date default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; zona text; corte time; dia date; desde timestamptz; hasta timestamptz; r jsonb;
begin
  select gimnasio_id into g from public.sedes where id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(g, array['dueno', 'encargado'], p_sede_id);   -- los mismos que ven el cierre del día
  select zona_horaria into zona from public.gimnasios where id = g;
  select coalesce(k.hora_corte, time '00:00') into corte from (select 1) u left join public.configuracion_caja k on k.gimnasio_id = g;
  dia := coalesce(p_dia, privado.dia_caja(now(), zona, corte));
  desde := (dia::timestamp + corte::interval) at time zone zona;
  hasta := ((dia + 1)::timestamp + corte::interval) at time zone zona;
  select coalesce(jsonb_agg(jsonb_build_object('medio', m.medio, 'total', m.total, 'cantidad', m.cantidad, 'cobros', m.cobros) order by m.total desc), '[]'::jsonb)
    into r from (
      select x.medio, sum(x.monto) as total, count(*)::int as cantidad,
             jsonb_agg(jsonb_build_object('pago_id', x.id, 'en', x.en, 'monto', x.monto, 'socio', x.socio, 'cobro', x.cobro) order by x.en, x.id) as cobros
        from (select p.id, p.medio, p.monto, p.aprobado_en as en,
                     nullif(trim(coalesce(s.nombre, '') || ' ' || coalesce(s.apellido, '')), '') as socio,
                     (select q.nombre from public.equipo q where q.id = coalesce(p.creado_por, v.creado_por)) as cobro
                from public.pagos p
                join public.ventas v on v.gimnasio_id = p.gimnasio_id and v.id = p.venta_id
                left join public.socios s on s.id = v.socio_id
               where p.gimnasio_id = g and v.sede_id = p_sede_id and p.estado = 'aprobado' and p.medio <> 'efectivo'
                 and p.turno_caja_id is null and v.turno_caja_id is null
                 and p.aprobado_en >= desde and p.aprobado_en < hasta) x
       group by x.medio) m;
  return r;
end $$;
revoke all on function public.cobros_sin_turno(uuid, date) from public, anon;
grant execute on function public.cobros_sin_turno(uuid, date) to authenticated;

do $v$
begin
  if has_function_privilege('anon', 'public.cobros_sin_turno(uuid, date)', 'execute') then raise exception 'Verificación: cobros_sin_turno quedó para anon'; end if;
end $v$;
