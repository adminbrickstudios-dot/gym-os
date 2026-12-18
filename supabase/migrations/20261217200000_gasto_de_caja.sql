-- Caja nueva (17/12, adenda C) · Un gasto pagado con plata del cajón: el retiro y el gasto del mes en una sola operación, vinculados.
-- Así el Resultado lo cuenta UNA vez: no falta (queda en Gastos) ni se duplica (el retiro solo no es gasto). Deshacer anula los dos.
do $g$ begin
  if to_regprocedure('public.movimiento_caja(uuid,text,numeric,text)') is null or to_regclass('public.gastos') is null then
    raise exception 'Guarda: faltan movimiento_caja o gastos';
  end if;
end $g$;

alter table public.gastos add column if not exists movimiento_caja_id uuid;
create unique index if not exists gastos_movimiento on public.gastos (gimnasio_id, movimiento_caja_id) where movimiento_caja_id is not null;

create or replace function public.gasto_de_caja(p_turno_id uuid, p_monto numeric, p_detalle text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare mov uuid; m public.movimientos_caja; zona text; f date; det text := trim(coalesce(p_detalle, ''));
begin
  if det = '' then raise exception 'Escribí en qué se gastó' using errcode = '22023'; end if;
  -- Quién puede, el turno abierto y el monto los valida el retiro de siempre.
  mov := public.movimiento_caja(p_turno_id, 'retiro', p_monto, left('Gasto · ' || det, 200));
  select * into m from public.movimientos_caja where id = mov;
  select zona_horaria into zona from public.gimnasios where id = m.gimnasio_id;
  f := privado.dia_local(now(), zona);
  insert into public.gastos (gimnasio_id, mes, fecha, categoria, detalle, monto, creado_por, movimiento_caja_id)
  values (m.gimnasio_id, date_trunc('month', f)::date, f, 'otros', left(det, 120), m.monto, m.creado_por, mov);
  return mov;
end $$;

create or replace function public.deshacer_gasto_de_caja(p_movimiento_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.movimientos_caja; g public.gastos; e uuid;
begin
  select * into m from public.movimientos_caja where id = p_movimiento_id;
  if not found then raise exception 'Sin permiso o movimiento inexistente' using errcode = '42501'; end if;
  e := privado.exigir_rol(m.gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  -- La recepción solo deshace lo que acaba de cargar; después, lo anula el dueño o el encargado.
  if exists (select 1 from public.equipo x where x.id = e and x.rol = 'recepcion') and (m.creado_por <> e or m.creado_en < now() - interval '10 minutes') then
    raise exception 'Ese gasto lo anula el dueño o el encargado' using errcode = '42501';
  end if;
  select * into g from public.gastos where movimiento_caja_id = m.id and gimnasio_id = m.gimnasio_id for update;
  if not found then raise exception 'Ese movimiento no es un gasto' using errcode = '22023'; end if;
  if g.anulado_en is not null then raise exception 'Ese gasto ya se había deshecho' using errcode = '22023'; end if;
  perform public.movimiento_caja(m.turno_caja_id, 'ingreso', m.monto, left('Deshecho: ' || m.motivo, 200));
  update public.gastos set anulado_en = now(), anulado_por = e where id = g.id;
end $$;
revoke all on function public.gasto_de_caja(uuid, numeric, text), public.deshacer_gasto_de_caja(uuid) from public, anon, authenticated;
grant execute on function public.gasto_de_caja(uuid, numeric, text), public.deshacer_gasto_de_caja(uuid) to authenticated, service_role;
