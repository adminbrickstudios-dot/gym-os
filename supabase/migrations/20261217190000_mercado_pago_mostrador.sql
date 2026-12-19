-- Caja nueva (17/12, adenda de Mateo · B) · Mercado Pago cobrado en el mostrador (QR o Point): medio propio, mismo precio que
-- transferencia, entra directo (no queda por aprobar). Se ofrece solo si el gimnasio lo prende en Cobros (la casilla sale con caja_2).
-- Amplía las listas de medios de las funciones VIGENTES, reemplazando el texto exacto: si algo no está como se espera, se frena.
do $g$ begin
  if to_regprocedure('privado.vender(uuid,uuid,uuid,jsonb,jsonb,uuid,uuid,numeric,timestamptz)') is null then raise exception 'Guarda: falta privado.vender'; end if;
end $g$;

create or replace function pg_temp.ampliar(p_nombre text, p_antes text, p_despues text) returns void language plpgsql as $$
declare f record; d text; n int := 0;
begin
  for f in select p.oid from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname || '.' || p.proname = p_nombre loop
    d := pg_get_functiondef(f.oid);
    if position(p_despues in d) > 0 then n := n + 1;                               -- ya estaba
    elsif position(p_antes in d) > 0 then execute replace(d, p_antes, p_despues); n := n + 1;
    end if;
  end loop;
  if n = 0 then raise exception 'No se encontró en % el texto a ampliar: %', p_nombre, p_antes; end if;
end $$;

select pg_temp.ampliar('privado.vender', $a$'efectivo', 'transferencia', 'debito', 'credito', 'cuenta_corriente'))$a$,
                                         $b$'efectivo', 'transferencia', 'debito', 'credito', 'cuenta_corriente', 'mercadopago'))$b$);
-- El precio de Mercado Pago es el de transferencia.
select pg_temp.ampliar('privado.vender', $a$medio_unico := case when cardinality(medios) = 1 then medios[1] end;$a$,
                                         $b$medio_unico := case when cardinality(medios) = 1 then case medios[1] when 'mercadopago' then 'transferencia' else medios[1] end end;$b$);
select pg_temp.ampliar('public.vender', $a$case x ->> 'medio' when 'credito' then$a$, $b$case x ->> 'medio' when 'mercadopago' then 'Mercado Pago' when 'credito' then$b$);
select pg_temp.ampliar('public.guardar_configuracion', $a$x <> all (array['efectivo', 'transferencia', 'debito', 'credito'])$a$,
                                                       $b$x <> all (array['efectivo', 'transferencia', 'debito', 'credito', 'mercadopago'])$b$);
select pg_temp.ampliar('public.guardar_config_cobro', $a$p_medio not in ('efectivo', 'transferencia', 'debito', 'credito')$a$,
                                                      $b$p_medio not in ('efectivo', 'transferencia', 'debito', 'credito', 'mercadopago')$b$);
select pg_temp.ampliar('privado.valor_legible', $a$'credito', 'Crédito') ->> x$a$, $b$'credito', 'Crédito', 'mercadopago', 'Mercado Pago') ->> x$b$);

alter table public.configuracion_gimnasio drop constraint if exists configuracion_medios_validos;
alter table public.configuracion_gimnasio add constraint configuracion_medios_validos
  check (cardinality(medios_aceptados) >= 1 and medios_aceptados <@ array['efectivo', 'transferencia', 'debito', 'credito', 'mercadopago']);

-- Los gimnasios que ya tienen la Caja nueva (los de demostración) lo arrancan prendido. Temple no la tiene: no se toca.
update public.configuracion_gimnasio c set medios_aceptados = array_append(c.medios_aceptados, 'mercadopago')
 where not ('mercadopago' = any (c.medios_aceptados))
   and exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = c.gimnasio_id and f.clave = 'caja_2' and f.activa);

-- Un cobro de Mercado Pago hecho en el mostrador no trae el id del pago online: se marca al crearlo (solo desde una venta cargada por una
-- persona del equipo, ya aprobada) y el chequeo "aprobado con id" lo deja pasar. La aprobación a mano de un pago online sigue exigiendo su id.
alter table public.pagos add column if not exists en_mostrador boolean not null default false;
create or replace function privado.marcar_pago_mostrador() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.medio = 'mercadopago' and new.mp_pago_id is null and new.estado = 'aprobado' and new.venta_id is not null
     and new.aprobado_por is not null and new.aprobado_por = new.creado_por then
    new.en_mostrador := true;
  end if;
  return new;
end $$;
revoke all on function privado.marcar_pago_mostrador() from public, anon, authenticated;
drop trigger if exists pagos_marcar_mostrador on public.pagos;
create trigger pagos_marcar_mostrador before insert on public.pagos for each row execute function privado.marcar_pago_mostrador();
alter table public.pagos drop constraint if exists pagos_mp_aprobado_con_id;
alter table public.pagos add constraint pagos_mp_aprobado_con_id
  check (medio <> 'mercadopago' or mp_pago_id is not null or estado in ('pendiente', 'rechazado', 'anulado') or en_mostrador);
