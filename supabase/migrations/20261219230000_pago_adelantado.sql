-- Pago adelantado (19/12, etapa 15 · C7) · al cobrar la cuota, el socio puede pagar 3, 6 o 12 meses juntos con el descuento que el dueño cargó en el plan
-- (descuentos_adelantado, etapa 7). La cobertura se extiende esos meses. Con candado: una sola vez mientras el adelanto siga vigente.
-- Detrás de la llave "planes_2" (la de los descuentos). No toca privado.vender ni privado.confirmar_venta: arma la venta como lo hace privado.cobrar_cuota
-- y la confirma con la misma función. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('privado.cobrar_cuota(uuid, uuid, text, integer, uuid, uuid, timestamptz)') is null or to_regprocedure('privado.confirmar_venta(uuid, timestamptz)') is null
     or to_regclass('public.descuentos_adelantado') is null then
    raise exception 'Guarda: faltan el cobro de cuotas, la confirmación de ventas o los descuentos por adelantado';
  end if;
end $g$;

create table if not exists public.pagos_adelantados (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  socio_id uuid not null references public.socios(id) on delete cascade,
  venta_id uuid not null references public.ventas(id),
  meses int not null check (meses in (3, 6, 12)),
  porcentaje numeric(5,2) not null,
  descuento numeric(12,2) not null,
  cubre_hasta timestamptz,
  creado_por uuid,
  creado_en timestamptz not null default now()
);
create unique index if not exists pagos_adelantados_una_venta on public.pagos_adelantados (venta_id);
create index if not exists pagos_adelantados_socio on public.pagos_adelantados (socio_id, creado_en desc);
alter table public.pagos_adelantados enable row level security;
revoke all on table public.pagos_adelantados from public, anon, authenticated;
grant all on table public.pagos_adelantados to service_role;

-- Las opciones del socio hoy: qué meses ofrece su plan, a qué precio y si ya tiene un adelanto vigente.
create or replace function public.opciones_adelantado(p_socio_id uuid, p_sede_id uuid, p_medio text default 'efectivo') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; s public.suscripciones; pl public.planes; precio numeric; vigente timestamptz;
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(g, array['dueno', 'encargado', 'recepcion'], p_sede_id);
  perform privado.exigir_funcion(g, 'planes_2');
  select * into s from public.suscripciones where socio_id = p_socio_id and baja_en is null;
  if not found then return jsonb_build_object('opciones', '[]'::jsonb, 'ya_tiene', false); end if;
  select * into pl from public.planes where id = s.plan_id;
  precio := privado.precio_para(pl.id, now(), p_medio, p_sede_id, true);
  select max(a.cubre_hasta) into vigente from public.pagos_adelantados a join public.ventas v on v.id = a.venta_id
   where a.socio_id = p_socio_id and v.estado <> 'anulada' and a.cubre_hasta > now();
  return jsonb_build_object('ya_tiene', vigente is not null, 'vigente_hasta', vigente, 'plan', pl.nombre,
    'opciones', case when precio is null or pl.tipo <> 'membresia' then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('meses', d.meses, 'porcentaje', d.porcentaje, 'cuotas', d.meses / greatest(pl.duracion_meses, 1),
               'sin_descuento', precio * (d.meses / greatest(pl.duracion_meses, 1)),
               'descuento', round(precio * (d.meses / greatest(pl.duracion_meses, 1)) * d.porcentaje / 100, 2),
               'total', precio * (d.meses / greatest(pl.duracion_meses, 1)) - round(precio * (d.meses / greatest(pl.duracion_meses, 1)) * d.porcentaje / 100, 2)) order by d.meses)
        from public.descuentos_adelantado d where d.plan_id = pl.id and d.gimnasio_id = g and d.meses % greatest(pl.duracion_meses, 1) = 0), '[]'::jsonb) end);
end $$;

create or replace function public.cobrar_adelantado(p_socio_id uuid, p_sede_id uuid, p_meses int, p_medio text, p_turno_caja_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; eid uuid; s public.suscripciones; pl public.planes; d public.descuentos_adelantado; precio numeric; cuotas int; bruto numeric; desc_ numeric; vid uuid;
        tc public.turnos_caja; n int; hasta timestamptz; ahora timestamptz := now();
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(g, array['dueno', 'encargado', 'recepcion'], p_sede_id);
  perform privado.exigir_funcion(g, 'planes_2');
  if p_medio not in ('efectivo', 'transferencia', 'debito', 'credito') then raise exception 'Con % no se cobra en el mostrador', p_medio using errcode = '22023'; end if;
  if p_meses not in (3, 6, 12) then raise exception 'Se puede pagar por adelantado 3, 6 o 12 meses' using errcode = '22023'; end if;
  -- Candado: una sola vez. Dos cobros a la vez del mismo socio se turnan y el segundo ve el adelanto del primero.
  perform pg_advisory_xact_lock(hashtextextended(p_socio_id::text, 7));
  select * into s from public.suscripciones where socio_id = p_socio_id and baja_en is null for update;
  if not found then raise exception 'El socio no tiene una membresía activa' using errcode = '22023'; end if;
  select * into pl from public.planes where id = s.plan_id;
  if pl.tipo <> 'membresia' then raise exception 'Solo las membresías tienen pago adelantado' using errcode = '22023'; end if;
  select * into d from public.descuentos_adelantado where plan_id = pl.id and gimnasio_id = g and meses = p_meses;
  if not found or p_meses % greatest(pl.duracion_meses, 1) <> 0 then raise exception '% no tiene pago adelantado de % meses', pl.nombre, p_meses using errcode = '22023'; end if;
  if exists (select 1 from public.pagos_adelantados a join public.ventas v on v.id = a.venta_id where a.socio_id = p_socio_id and v.estado <> 'anulada' and a.cubre_hasta > ahora) then
    raise exception 'Ya pagó por adelantado y sigue vigente: no se puede cobrar otro adelanto hasta que termine' using errcode = '22023';
  end if;
  if p_turno_caja_id is not null then
    select t.* into tc from public.turnos_caja t join public.cajas c on c.id = t.caja_id where t.id = p_turno_caja_id and c.sede_id = p_sede_id for update of t;
    if not found or tc.cerrado_en is not null then raise exception 'La caja indicada no está abierta en esta sede' using errcode = '22023'; end if;
  elsif p_medio = 'efectivo' then
    raise exception 'Para cobrar en efectivo tiene que haber una caja abierta en esta sede' using errcode = '22023';
  end if;
  precio := privado.precio_para(pl.id, ahora, p_medio, p_sede_id, true);
  if precio is null then raise exception 'El plan % no tiene precio cargado', pl.nombre using errcode = '22023'; end if;
  cuotas := p_meses / greatest(pl.duracion_meses, 1);
  bruto := precio * cuotas;
  desc_ := round(bruto * d.porcentaje / 100, 2);
  insert into public.ventas (gimnasio_id, sede_id, socio_id, estado, origen, turno_caja_id, creado_por, creado_en)
  values (g, p_sede_id, p_socio_id, 'pendiente', 'recepcion', p_turno_caja_id, eid, ahora) returning id into vid;
  insert into public.venta_items (gimnasio_id, venta_id, tipo, plan_id, suscripcion_id, descripcion, cantidad, precio_unitario, descuento, descuento_motivo)
  values (g, vid, 'cuota', pl.id, s.id, p_meses || ' meses adelantados ' || pl.nombre, cuotas, precio, desc_, 'Pago adelantado ' || p_meses || ' meses (' || d.porcentaje || '%)');
  insert into public.pagos (gimnasio_id, venta_id, medio, monto, estado, turno_caja_id, aprobado_en, aprobado_por, creado_por, creado_en)
  values (g, vid, p_medio, bruto - desc_, 'aprobado', case when p_medio = 'efectivo' then p_turno_caja_id end, ahora, eid, eid, ahora);
  n := privado.confirmar_venta(vid, ahora);
  select max(c.hasta) into hasta from public.coberturas c where c.suscripcion_id = s.id and c.anulada_en is null;
  insert into public.pagos_adelantados (gimnasio_id, socio_id, venta_id, meses, porcentaje, descuento, cubre_hasta, creado_por) values (g, p_socio_id, vid, p_meses, d.porcentaje, desc_, hasta, eid);
  return jsonb_build_object('venta_id', vid, 'total', bruto - desc_, 'descuento', desc_, 'coberturas', n, 'cubre_hasta', hasta);
end $$;

revoke all on function public.opciones_adelantado(uuid, uuid, text), public.cobrar_adelantado(uuid, uuid, int, text, uuid) from public, anon, authenticated;
grant execute on function public.opciones_adelantado(uuid, uuid, text), public.cobrar_adelantado(uuid, uuid, int, text, uuid) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.opciones_adelantado(uuid, uuid, text)', 'public.cobrar_adelantado(uuid, uuid, int, text, uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.pagos_adelantados'::regclass) then raise exception 'Verificación: pagos_adelantados sin RLS'; end if;
end $v$;
