-- Caja nueva (17/12, etapa 3 · A.4) · Pagos parciales: la parte que queda va "a cuenta" (0067). Faltaba un candado: dos cajas que
-- cobraban a la vez al mismo socio leían la misma deuda y las dos pasaban el tope (o las dos cobraban la misma deuda).
-- Ahora cada cobro que toca la cuenta de un socio espera su turno; la cuenta de siempre se hace después, ya viendo lo anterior.
do $g$ begin
  if to_regprocedure('privado.deuda_socio(uuid)') is null then raise exception 'Guarda: falta la cuenta corriente'; end if;
end $g$;

create or replace function privado.candado_cuenta() returns trigger
language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  select v.socio_id into s from public.ventas v where v.id = new.venta_id;
  if s is null then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('cuenta:' || s::text, 0));
  -- Pago de deuda: se vuelve a mirar ya con el candado (otra caja pudo cobrarla recién). Solo cobros de una persona con sesión:
  -- las cargas directas de datos (copias, pruebas) no pasan por ninguna caja.
  if tg_table_name = 'venta_items' and (select auth.uid()) is not null then
    if new.cantidad * new.precio_unitario - new.descuento > privado.deuda_socio(s) then
      raise exception 'Esa deuda ya se cobró: actualizá y mirá cuánto queda' using errcode = '22023';
    end if;
  end if;
  return new;
end $$;
revoke all on function privado.candado_cuenta() from public, anon, authenticated;

drop trigger if exists candado_cuenta on public.pagos;
create trigger candado_cuenta before insert on public.pagos for each row
  when (new.medio = 'cuenta_corriente') execute function privado.candado_cuenta();
drop trigger if exists candado_cuenta on public.venta_items;
create trigger candado_cuenta before insert on public.venta_items for each row
  when (new.tipo = 'deuda') execute function privado.candado_cuenta();
