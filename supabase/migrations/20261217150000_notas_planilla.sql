-- Caja nueva (17/12, etapa 3 · B.3) · Nota en la fila de la planilla: las notas del equipo también sobre una venta o un movimiento de caja.
-- El concepto registrado no se reescribe: la corrección queda encima, con autor y fecha, y se puede sacar. Solo dueño y encargado, con caja_2.
do $g$ begin
  if to_regclass('public.notas') is null or to_regprocedure('privado.exigir_nota(uuid,text,uuid)') is null then
    raise exception 'Guarda: faltan las notas del equipo';
  end if;
end $g$;

alter table public.notas drop constraint if exists notas_sobre_check;
alter table public.notas add constraint notas_sobre_check check (sobre in ('clase', 'turno_caja', 'gasto', 'venta', 'movimiento_caja'));

create or replace function privado.exigir_nota(p_gimnasio_id uuid, p_sobre text, p_sobre_id uuid) returns public.equipo
language plpgsql stable security definer set search_path = '' as $$
declare e public.equipo;
begin
  e := privado.exigir_equipo(p_gimnasio_id, case when p_sobre in ('gasto', 'venta', 'movimiento_caja') then array['dueno', 'encargado']
                                                 when p_sobre = 'turno_caja' then array['dueno', 'encargado', 'recepcion']
                                                 else array['dueno', 'encargado', 'recepcion', 'profe'] end);
  perform privado.exigir_funcion(p_gimnasio_id, case when p_sobre in ('venta', 'movimiento_caja') then 'caja_2' else 'mejoras_listas' end);
  if p_sobre = 'clase' and exists (select 1 from public.clases c where c.gimnasio_id = p_gimnasio_id and c.id = p_sobre_id and (e.rol <> 'profe' or c.profe_id = e.id)) then return e; end if;
  if p_sobre = 'turno_caja' and exists (select 1 from public.turnos_caja t where t.gimnasio_id = p_gimnasio_id and t.id = p_sobre_id) then return e; end if;
  if p_sobre = 'gasto' and exists (select 1 from public.gastos x where x.gimnasio_id = p_gimnasio_id and x.id = p_sobre_id) then return e; end if;
  if p_sobre = 'venta' and exists (select 1 from public.ventas x where x.gimnasio_id = p_gimnasio_id and x.id = p_sobre_id) then return e; end if;
  if p_sobre = 'movimiento_caja' and exists (select 1 from public.movimientos_caja x where x.gimnasio_id = p_gimnasio_id and x.id = p_sobre_id) then return e; end if;
  raise exception 'Sin permiso para esas notas' using errcode = '42501';
end $$;
revoke all on function privado.exigir_nota(uuid, text, uuid) from public, anon, authenticated;
