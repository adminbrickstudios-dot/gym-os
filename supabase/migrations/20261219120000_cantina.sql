-- Cantina (19/12, etapa 4 del plan) · proveedores, mermas, "llegó mercadería" con costo promedio, pedido sugerido, reporte de ventas
-- y importar la lista de precios del proveedor (con deshacer). Todo detrás de la llave "cantina": prendida en los [demo], apagada en los reales.
-- Aditiva e idempotente: columnas nuevas, tablas nuevas y funciones nuevas; el stock sigue siendo la suma de movimientos menos lo vendido.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.funciones_nuevas_gimnasio') is null
     or to_regclass('public.movimientos_stock') is null or to_regclass('public.productos') is null or to_regprocedure('privado.stock_producto(uuid)') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, los productos o el stock';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''cantina''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''cantina'', ''titulo'', ''Cantina'', ''plata'', true,\n'
      || E'      ''explicacion'', ''Proveedores, mermas, reposición con pedido por WhatsApp, costo promedio, ventas y margen por producto.'',\n'
      || E'      ''novedad'', ''Ahora la cantina tiene su propia sección: reponer, mermas, proveedores y cuánto ganás con cada producto.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'cantina', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- Proveedores de la cantina.
create table if not exists public.proveedores_cantina (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 80),
  telefono text check (telefono is null or length(telefono) <= 30),
  contacto text check (contacto is null or length(contacto) <= 80),
  que_compro text check (que_compro is null or length(que_compro) <= 200),
  dias_entrega int check (dias_entrega is null or dias_entrega between 0 and 60),
  creado_en timestamptz not null default now()
);
create unique index if not exists proveedores_cantina_nombre_uq on public.proveedores_cantina (gimnasio_id, lower(nombre));
alter table public.proveedores_cantina enable row level security;
revoke all on table public.proveedores_cantina from public, anon, authenticated;
grant all on table public.proveedores_cantina to service_role;

-- Cada lista de precios aplicada, para poder deshacerla.
create table if not exists public.cambios_precio_lote (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  creado_por uuid,
  creado_en timestamptz not null default now(),
  deshecho_en timestamptz,
  items jsonb not null
);
alter table public.cambios_precio_lote enable row level security;
revoke all on table public.cambios_precio_lote from public, anon, authenticated;
grant all on table public.cambios_precio_lote to service_role;

-- Los movimientos de stock aprenden dos tipos (merma, llegada) y guardan causa, costo y proveedor.
alter table public.movimientos_stock add column if not exists causa text;
alter table public.movimientos_stock add column if not exists costo_unitario numeric(12,2);
alter table public.movimientos_stock add column if not exists proveedor_id uuid references public.proveedores_cantina(id) on delete set null;
alter table public.movimientos_stock drop constraint if exists movimientos_stock_tipo_check;
alter table public.movimientos_stock add constraint movimientos_stock_tipo_check check (tipo in ('entrada', 'conteo', 'merma', 'llegada'));
alter table public.movimientos_stock drop constraint if exists movimientos_stock_causa_check;
alter table public.movimientos_stock add constraint movimientos_stock_causa_check check (causa is null or causa in ('roto', 'vencido', 'consumo_interno'));

-- 1. Proveedores: lista con el último pedido (la última mercadería que llegó de ese proveedor).
create or replace function public.lista_proveedores_cantina(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina');
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nombre', p.nombre, 'telefono', p.telefono, 'contacto', p.contacto,
      'que_compro', p.que_compro, 'dias_entrega', p.dias_entrega,
      'ultimo_pedido', (select max(m.creado_en) from public.movimientos_stock m where m.proveedor_id = p.id and m.gimnasio_id = p.gimnasio_id and m.tipo = 'llegada')) order by lower(p.nombre))
    from public.proveedores_cantina p where p.gimnasio_id = p_gimnasio_id), '[]'::jsonb);
end $$;

create or replace function public.guardar_proveedor_cantina(p_gimnasio_id uuid, p_id uuid, p_nombre text, p_telefono text, p_contacto text, p_que_compro text, p_dias_entrega int) returns uuid
language plpgsql security definer set search_path = '' as $$
declare rid uuid;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina');
  if p_nombre is null or length(trim(p_nombre)) = 0 then raise exception 'Escribí el nombre del proveedor' using errcode = '22023'; end if;
  if p_id is null then
    insert into public.proveedores_cantina (gimnasio_id, nombre, telefono, contacto, que_compro, dias_entrega)
    values (p_gimnasio_id, trim(p_nombre), nullif(trim(coalesce(p_telefono, '')), ''), nullif(trim(coalesce(p_contacto, '')), ''), nullif(trim(coalesce(p_que_compro, '')), ''), p_dias_entrega)
    returning id into rid;
  else
    update public.proveedores_cantina set nombre = trim(p_nombre), telefono = nullif(trim(coalesce(p_telefono, '')), ''), contacto = nullif(trim(coalesce(p_contacto, '')), ''),
      que_compro = nullif(trim(coalesce(p_que_compro, '')), ''), dias_entrega = p_dias_entrega
    where id = p_id and gimnasio_id = p_gimnasio_id returning id into rid;
    if rid is null then raise exception 'Ese proveedor no existe' using errcode = '42501'; end if;
  end if;
  return rid;
exception when unique_violation then
  raise exception 'Ya tenés un proveedor con ese nombre' using errcode = '23505';
end $$;

-- 2. Merma: roto, vencido o consumo interno. Baja el stock (nunca por debajo de cero salvo que el producto lo permita) y queda con su costo.
create or replace function public.registrar_merma(p_producto_id uuid, p_cantidad int, p_causa text, p_motivo text default null) returns int
language plpgsql security definer set search_path = '' as $$
declare pr public.productos; eid uuid;
begin
  select * into pr from public.productos where id = p_producto_id for update;
  if not found then raise exception 'Sin permiso o producto inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(pr.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pr.gimnasio_id, 'cantina');
  if not pr.controla_stock then raise exception '% no lleva stock: prendelo primero', pr.nombre using errcode = '22023'; end if;
  if p_causa is null or p_causa not in ('roto', 'vencido', 'consumo_interno') then raise exception 'Elegí la causa: roto, vencido o consumo interno' using errcode = '22023'; end if;
  if p_cantidad is null or p_cantidad < 1 or p_cantidad > 100000 then raise exception 'Cuántas unidades: un número mayor a cero' using errcode = '22023'; end if;
  if privado.stock_producto(pr.id) - p_cantidad < 0 and not pr.permite_stock_negativo then
    raise exception 'No hay tantas: quedan %', privado.stock_producto(pr.id) using errcode = '22023';
  end if;
  insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, causa, motivo, costo_unitario, creado_por)
  values (pr.gimnasio_id, pr.id, -p_cantidad, 'merma', p_causa, nullif(trim(coalesce(p_motivo, '')), ''), pr.costo, eid);
  return privado.stock_producto(pr.id);
end $$;

-- 3. Llegó mercadería: suma al stock, deja el costo de esa compra (historial) y recalcula el costo promedio ponderado del producto.
create or replace function public.llego_mercaderia(p_producto_id uuid, p_cantidad int, p_costo_unitario numeric, p_proveedor_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare pr public.productos; eid uuid; actual int; nuevo numeric;
begin
  select * into pr from public.productos where id = p_producto_id for update;
  if not found then raise exception 'Sin permiso o producto inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(pr.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pr.gimnasio_id, 'cantina');
  if not pr.controla_stock then raise exception '% no lleva stock: prendelo primero', pr.nombre using errcode = '22023'; end if;
  if p_cantidad is null or p_cantidad < 1 or p_cantidad > 100000 then raise exception 'Cuántas llegaron: un número mayor a cero' using errcode = '22023'; end if;
  if p_costo_unitario is null or p_costo_unitario < 0 or p_costo_unitario > 100000000 then raise exception 'El costo de cada una: un número de 0 en adelante' using errcode = '22023'; end if;
  if p_proveedor_id is not null and not exists (select 1 from public.proveedores_cantina where id = p_proveedor_id and gimnasio_id = pr.gimnasio_id) then
    raise exception 'Ese proveedor no existe' using errcode = '42501';
  end if;
  actual := greatest(privado.stock_producto(pr.id), 0);
  nuevo := case when pr.costo is null or actual = 0 then p_costo_unitario
                else round((actual * pr.costo + p_cantidad * p_costo_unitario) / (actual + p_cantidad), 2) end;
  insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, costo_unitario, proveedor_id, creado_por)
  values (pr.gimnasio_id, pr.id, p_cantidad, 'llegada', p_costo_unitario, p_proveedor_id, eid);
  update public.productos set costo = nuevo where id = pr.id;
  return jsonb_build_object('stock', privado.stock_producto(pr.id), 'costo', nuevo);
end $$;

-- 4. Pedido sugerido: lo que bajó del mínimo, con lo que falta para tener el doble del mínimo y el último proveedor que lo trajo.
create or replace function public.pedido_sugerido_cantina(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina');
  return coalesce((select jsonb_agg(x order by x->>'nombre') from (
    select jsonb_build_object('producto_id', p.id, 'nombre', p.nombre, 'stock', s.st, 'minimo', p.stock_minimo,
      'faltan', greatest(p.stock_minimo * 2 - s.st, 1), 'costo', p.costo,
      'proveedor_id', (select m.proveedor_id from public.movimientos_stock m where m.producto_id = p.id and m.tipo = 'llegada' and m.proveedor_id is not null order by m.creado_en desc limit 1)) as x
    from public.productos p, lateral (select privado.stock_producto(p.id) as st) s
    where p.gimnasio_id = p_gimnasio_id and p.activo and p.controla_stock and coalesce(p.stock_minimo, 0) > 0 and s.st <= p.stock_minimo) t), '[]'::jsonb);
end $$;

-- 5. Ventas de la cantina por período: vendido, ganado, margen, plata en stock, lo más vendido y lo que no se mueve hace 30 días.
create or replace function public.cantina_resumen(p_gimnasio_id uuid, p_desde date, p_hasta date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare zona text; filas jsonb; tot jsonb;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina');
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta - p_desde > 400 then raise exception 'El período no es válido' using errcode = '22023'; end if;
  select zona_horaria into zona from public.gimnasios where id = p_gimnasio_id;
  select coalesce(jsonb_agg(f order by (f->>'vendido')::numeric desc, f->>'nombre'), '[]'::jsonb) into filas from (
    select jsonb_build_object('producto_id', p.id, 'nombre', p.nombre, 'precio', p.precio, 'costo', p.costo,
      'unidades', coalesce(v.unidades, 0), 'vendido', coalesce(v.monto, 0),
      'ganado', case when p.costo is null then null else coalesce(v.monto, 0) - coalesce(v.unidades, 0) * p.costo end,
      'margen', case when p.precio > 0 and p.costo is not null then round((p.precio - p.costo) / p.precio * 100, 1) end,
      'stock', case when p.controla_stock then s.st end,
      'plata_en_stock', case when p.controla_stock and p.costo is not null then greatest(s.st, 0) * p.costo end,
      'mermas', coalesce(m.unidades, 0), 'perdido_en_mermas', coalesce(m.perdido, 0),
      'sin_movimiento', p.controla_stock and s.st > 0 and not exists (
        select 1 from public.venta_items vi join public.ventas vv on vv.id = vi.venta_id
        where vi.producto_id = p.id and vi.tipo = 'producto' and vv.estado <> 'anulada' and vv.creado_en > now() - interval '30 days')) as f
    from public.productos p
    left join lateral (select privado.stock_producto(p.id) as st) s on true
    left join lateral (select sum(vi.cantidad) as unidades, sum(vi.cantidad * vi.precio_unitario - coalesce(vi.descuento, 0)) as monto
      from public.venta_items vi join public.ventas vv on vv.id = vi.venta_id
      where vi.producto_id = p.id and vi.tipo = 'producto' and vv.estado <> 'anulada'
        and (vv.creado_en at time zone zona)::date between p_desde and p_hasta) v on true
    left join lateral (select sum(-mo.cantidad) as unidades, sum(-mo.cantidad * coalesce(mo.costo_unitario, 0)) as perdido
      from public.movimientos_stock mo where mo.producto_id = p.id and mo.tipo = 'merma'
        and (mo.creado_en at time zone zona)::date between p_desde and p_hasta) m on true
    where p.gimnasio_id = p_gimnasio_id and p.activo and not p.recurrente and p.locker_meses is null and p.pt_sesiones is null) t;
  select jsonb_build_object('vendido', coalesce(sum((x->>'vendido')::numeric), 0), 'ganado', coalesce(sum((x->>'ganado')::numeric), 0),
    'plata_en_stock', coalesce(sum((x->>'plata_en_stock')::numeric), 0), 'perdido_en_mermas', coalesce(sum((x->>'perdido_en_mermas')::numeric), 0))
  into tot from jsonb_array_elements(filas) x;
  return jsonb_build_object('productos', filas, 'totales', tot);
end $$;

-- 6. Importar la lista de precios del proveedor: el costo nuevo mueve el precio de venta manteniendo el margen. Queda un lote para deshacer.
create or replace function public.aplicar_lista_precios(p_gimnasio_id uuid, p_items jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eid uuid; it jsonb; pr public.productos; nuevo_precio numeric; lote uuid; guardados jsonb := '[]'::jsonb; n int := 0;
begin
  eid := privado.exigir_rol(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina');
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 500 then
    raise exception 'La lista tiene que traer entre 1 y 500 productos' using errcode = '22023';
  end if;
  for it in select * from jsonb_array_elements(p_items) loop
    select * into pr from public.productos where id = (it->>'producto_id')::uuid and gimnasio_id = p_gimnasio_id for update;
    if not found then raise exception 'Hay un producto que no es de este gimnasio' using errcode = '42501'; end if;
    if pr.costo is null or pr.costo <= 0 then raise exception '% no tiene costo cargado: no se puede mantener el margen', pr.nombre using errcode = '22023'; end if;
    if (it->>'costo') is null or (it->>'costo')::numeric <= 0 or (it->>'costo')::numeric > 100000000 then raise exception 'El costo nuevo de % no es válido', pr.nombre using errcode = '22023'; end if;
    nuevo_precio := round(pr.precio * (it->>'costo')::numeric / pr.costo);
    guardados := guardados || jsonb_build_object('producto_id', pr.id, 'precio_antes', pr.precio, 'precio_despues', nuevo_precio, 'costo_antes', pr.costo, 'costo_despues', (it->>'costo')::numeric);
    update public.productos set precio = nuevo_precio, costo = (it->>'costo')::numeric where id = pr.id;
    n := n + 1;
  end loop;
  insert into public.cambios_precio_lote (gimnasio_id, creado_por, items) values (p_gimnasio_id, eid, guardados) returning id into lote;
  return jsonb_build_object('lote_id', lote, 'cambiados', n);
end $$;

create or replace function public.deshacer_lista_precios(p_lote_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare lo public.cambios_precio_lote; it jsonb; hechos int := 0; omitidos int := 0; filas int;
begin
  select * into lo from public.cambios_precio_lote where id = p_lote_id for update;
  if not found then raise exception 'Sin permiso o lista inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(lo.gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(lo.gimnasio_id, 'cantina');
  if lo.deshecho_en is not null then raise exception 'Esa lista ya se deshizo' using errcode = '22023'; end if;
  for it in select * from jsonb_array_elements(lo.items) loop
    -- Solo se vuelve atrás si el precio sigue siendo el que puso la lista: si alguien lo cambió después, se respeta.
    update public.productos set precio = (it->>'precio_antes')::numeric, costo = (it->>'costo_antes')::numeric
    where id = (it->>'producto_id')::uuid and gimnasio_id = lo.gimnasio_id and precio = (it->>'precio_despues')::numeric;
    get diagnostics filas = row_count;
    if filas = 1 then hechos := hechos + 1; else omitidos := omitidos + 1; end if;
  end loop;
  update public.cambios_precio_lote set deshecho_en = now() where id = lo.id;
  return jsonb_build_object('restaurados', hechos, 'omitidos', omitidos);
end $$;

do $perm$
declare f text;
begin
  foreach f in array array[
    'public.lista_proveedores_cantina(uuid)', 'public.guardar_proveedor_cantina(uuid,uuid,text,text,text,text,int)',
    'public.registrar_merma(uuid,int,text,text)', 'public.llego_mercaderia(uuid,int,numeric,uuid)',
    'public.pedido_sugerido_cantina(uuid)', 'public.cantina_resumen(uuid,date,date)',
    'public.aplicar_lista_precios(uuid,jsonb)', 'public.deshacer_lista_precios(uuid)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $perm$;

do $v$
begin
  if position('''cantina''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: cantina no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'cantina' and not g.es_demo) then
    raise exception 'Verificación: cantina no puede estar prendida en un gimnasio real';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'public.proveedores_cantina'::regclass) or not (select relrowsecurity from pg_class where oid = 'public.cambios_precio_lote'::regclass) then
    raise exception 'Verificación: las tablas nuevas tienen que tener RLS';
  end if;
end $v$;
