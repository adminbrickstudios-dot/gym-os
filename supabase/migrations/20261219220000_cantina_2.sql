-- Cantina (19/12, etapa 15 · C6) · combos que descuentan el stock de cada producto, precio por cantidad, vencimiento con aviso 7 días antes y las mermas como
-- categoría «Mermas» en el Resultado (una sola vez). Detrás de la llave "cantina_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
-- No toca el cobro (privado.vender): el stock se calcula (privado.stock_producto) y ahora también resta lo que consumen los combos vendidos.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regprocedure('privado.stock_producto(uuid)') is null
     or to_regprocedure('public.ganancia_mes(uuid, date)') is null or to_regclass('public.movimientos_stock') is null then
    raise exception 'Guarda: faltan el catálogo, el stock, la ganancia del mes o los movimientos de stock';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''cantina_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''cantina_2'', ''titulo'', ''Cantina: combos, precio por cantidad y vencimientos'', ''plata'', true,\n'
      || E'      ''explicacion'', ''Armás combos que descuentan el stock de cada producto, ponés precio desde N unidades, anotás vencimientos con aviso 7 días antes y las mermas suman al Resultado.'',\n'
      || E'      ''novedad'', ''Cantina: combos, precio por cantidad y vencimientos.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'cantina_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

alter table public.productos add column if not exists es_combo boolean not null default false;
alter table public.productos add column if not exists precio_x_cantidad_desde int check (precio_x_cantidad_desde is null or precio_x_cantidad_desde >= 2);
alter table public.productos add column if not exists precio_x_cantidad numeric(12,2) check (precio_x_cantidad is null or precio_x_cantidad >= 0);
alter table public.productos add column if not exists vence_en date;
do $c$ begin
  if not exists (select 1 from pg_constraint where conname = 'productos_precio_x_cantidad_junto' and conrelid = 'public.productos'::regclass) then
    alter table public.productos add constraint productos_precio_x_cantidad_junto check ((precio_x_cantidad_desde is null) = (precio_x_cantidad is null));
  end if;
end $c$;

create table if not exists public.combos_componentes (
  combo_id uuid not null references public.productos(id) on delete cascade,
  producto_id uuid not null references public.productos(id),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  cantidad int not null check (cantidad between 1 and 1000),
  primary key (combo_id, producto_id),
  check (combo_id <> producto_id)
);
alter table public.combos_componentes enable row level security;
revoke all on table public.combos_componentes from public, anon, authenticated;
grant all on table public.combos_componentes to service_role;

-- El stock de un producto: lo que entró menos lo vendido, y ahora también menos lo que se llevó cada combo vendido que lo trae adentro.
create or replace function privado.stock_producto(p_producto_id uuid) returns integer
language sql stable set search_path = '' as $$
  select (coalesce((select sum(m.cantidad) from public.movimientos_stock m where m.producto_id = p_producto_id), 0)
        - coalesce((select sum(vi.cantidad) from public.venta_items vi join public.ventas v on v.id = vi.venta_id
                     where vi.producto_id = p_producto_id and vi.tipo = 'producto' and v.estado <> 'anulada'), 0)
        - coalesce((select sum(vi.cantidad * cc.cantidad) from public.combos_componentes cc
                      join public.venta_items vi on vi.producto_id = cc.combo_id and vi.tipo = 'producto'
                      join public.ventas v on v.id = vi.venta_id
                     where cc.producto_id = p_producto_id and v.estado <> 'anulada'), 0))::int
$$;

create or replace function public.guardar_combo(p_combo_id uuid, p_componentes jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare pr public.productos; c jsonb; cid uuid; cant int; n int := 0; vistos uuid[] := '{}';
begin
  select * into pr from public.productos where id = p_combo_id for update;
  if not found then raise exception 'Sin permiso o producto inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(pr.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pr.gimnasio_id, 'cantina_2');
  if p_componentes is null or jsonb_typeof(p_componentes) <> 'array' then raise exception 'Faltan los productos del combo' using errcode = '22023'; end if;
  if pr.recurrente or pr.controla_stock then raise exception 'Un combo no lleva stock propio ni es un servicio: usá un producto aparte para el combo' using errcode = '22023'; end if;
  delete from public.combos_componentes where combo_id = p_combo_id;
  for c in select * from jsonb_array_elements(p_componentes) loop
    cid := (c ->> 'producto_id')::uuid; cant := (c ->> 'cantidad')::int;
    if cid = any (vistos) then raise exception 'Un producto está dos veces en el combo' using errcode = '22023'; end if;
    vistos := vistos || cid;
    if cant is null or cant < 1 then raise exception 'La cantidad de cada producto es un número mayor a cero' using errcode = '22023'; end if;
    if not exists (select 1 from public.productos x where x.id = cid and x.gimnasio_id = pr.gimnasio_id and not x.es_combo and not x.recurrente and x.id <> p_combo_id) then
      raise exception 'Un producto del combo no es de este gimnasio o es otro combo' using errcode = '22023';
    end if;
    insert into public.combos_componentes (combo_id, producto_id, gimnasio_id, cantidad) values (p_combo_id, cid, pr.gimnasio_id, cant);
    n := n + 1;
  end loop;
  update public.productos set es_combo = n > 0 where id = p_combo_id;
end $$;

create or replace function public.combos_gimnasio(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina_2');
  return coalesce((select jsonb_agg(jsonb_build_object('combo_id', c.id, 'nombre', c.nombre, 'precio', c.precio,
            'componentes', (select jsonb_agg(jsonb_build_object('producto_id', cc.producto_id, 'nombre', p.nombre, 'cantidad', cc.cantidad) order by p.nombre)
                              from public.combos_componentes cc join public.productos p on p.id = cc.producto_id where cc.combo_id = c.id)) order by c.nombre)
                     from public.productos c where c.gimnasio_id = p_gimnasio_id and c.es_combo), '[]'::jsonb);
end $$;

create or replace function public.guardar_precio_cantidad(p_producto_id uuid, p_desde int, p_precio numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare pr public.productos; n int;
begin
  select * into pr from public.productos where id = p_producto_id for update;
  if not found then raise exception 'Sin permiso o producto inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(pr.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pr.gimnasio_id, 'cantina_2');
  if (p_desde is null) <> (p_precio is null) then raise exception 'Poné desde cuántas unidades y el precio de cada una' using errcode = '22023'; end if;
  if p_desde is not null and (p_desde < 2 or p_desde > 1000) then raise exception 'Desde 2 unidades en adelante' using errcode = '22023'; end if;
  if p_precio is not null and (p_precio < 0 or p_precio >= pr.precio) then raise exception 'El precio por cantidad tiene que ser menor que el precio común' using errcode = '22023'; end if;
  update public.productos set precio_x_cantidad_desde = p_desde, precio_x_cantidad = p_precio where id = p_producto_id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar' using errcode = '22023'; end if;
end $$;

create or replace function public.guardar_vencimiento_producto(p_producto_id uuid, p_vence date) returns void
language plpgsql security definer set search_path = '' as $$
declare pr public.productos; n int;
begin
  select * into pr from public.productos where id = p_producto_id for update;
  if not found then raise exception 'Sin permiso o producto inexistente' using errcode = '42501'; end if;
  perform privado.exigir_rol(pr.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pr.gimnasio_id, 'cantina_2');
  update public.productos set vence_en = p_vence where id = p_producto_id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar' using errcode = '22023'; end if;
end $$;

-- Lo que vence en los próximos 7 días (o ya venció) y todavía tiene stock (los que no llevan stock avisan siempre): va a «Para hacer hoy».
create or replace function public.productos_vencen_semana(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare hoy date;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina_2');
  select privado.dia_local(now(), g.zona_horaria) into hoy from public.gimnasios g where g.id = p_gimnasio_id;
  return coalesce((select jsonb_agg(jsonb_build_object('producto_id', x.id, 'nombre', x.nombre, 'vence_en', x.vence_en, 'stock', x.stock, 'vencido', x.vence_en < hoy) order by x.vence_en, x.nombre)
                     from (select p.id, p.nombre, p.vence_en, privado.stock_producto(p.id) as stock, p.controla_stock as lleva from public.productos p
                            where p.gimnasio_id = p_gimnasio_id and p.activo and p.vence_en is not null and p.vence_en <= hoy + 7) x where x.stock > 0 or not x.lleva), '[]'::jsonb);
end $$;

-- Los precios por cantidad, para que el carrito del mostrador aplique el descuento (lo ve quien vende).
create or replace function public.precios_cantidad(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina_2');
  return coalesce((select jsonb_object_agg(p.id, jsonb_build_object('desde', p.precio_x_cantidad_desde, 'precio', p.precio_x_cantidad))
                     from public.productos p where p.gimnasio_id = p_gimnasio_id and p.activo and p.precio_x_cantidad_desde is not null), '{}'::jsonb);
end $$;

-- La ganancia del mes con las mermas como categoría «Mermas» (costo de lo que se tiró o se consumió). Se cuentan una sola vez: salen de los movimientos de stock,
-- que ganancia_mes no mira. Con la llave apagada devuelve lo mismo que ganancia_mes.
create or replace function public.ganancia_mes_2(p_gimnasio_id uuid, p_mes date default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare base jsonb; zona text; m date; costo numeric; unidades int;
begin
  base := public.ganancia_mes(p_gimnasio_id, p_mes);
  if not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = p_gimnasio_id and f.clave = 'cantina_2' and f.activa) then return base; end if;
  select zona_horaria into zona from public.gimnasios where id = p_gimnasio_id;
  m := (base ->> 'mes')::date;
  select coalesce(sum(-s.cantidad * coalesce(s.costo_unitario, 0)), 0), coalesce(sum(-s.cantidad), 0)::int into costo, unidades
    from public.movimientos_stock s
   where s.gimnasio_id = p_gimnasio_id and s.tipo = 'merma'
     and s.creado_en >= privado.medianoche(m, zona) and s.creado_en < privado.medianoche((m + interval '1 month')::date, zona);
  return base || jsonb_build_object('mermas', costo, 'mermas_unidades', unidades,
    'total', (base ->> 'total')::numeric + costo, 'ganancia', (base ->> 'ganancia')::numeric - costo);
end $$;

create or replace function public.productos_cantina_2(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'cantina_2');
  return coalesce((select jsonb_agg(jsonb_build_object('producto_id', p.id, 'nombre', p.nombre, 'precio', p.precio, 'categoria', p.categoria, 'foto_path', p.foto_path,
            'codigo_barras', p.codigo_barras, 'vence_en', p.vence_en, 'es_combo', p.es_combo, 'lleva_stock', p.controla_stock,
            'desde', p.precio_x_cantidad_desde, 'precio_cantidad', p.precio_x_cantidad) order by p.nombre)
                     from public.productos p where p.gimnasio_id = p_gimnasio_id and p.activo and not p.recurrente), '[]'::jsonb);
end $$;

revoke all on function public.productos_cantina_2(uuid), public.guardar_combo(uuid, jsonb), public.combos_gimnasio(uuid), public.guardar_precio_cantidad(uuid, int, numeric), public.guardar_vencimiento_producto(uuid, date),
  public.productos_vencen_semana(uuid), public.precios_cantidad(uuid), public.ganancia_mes_2(uuid, date) from public, anon, authenticated;
grant execute on function public.productos_cantina_2(uuid), public.guardar_combo(uuid, jsonb), public.combos_gimnasio(uuid), public.guardar_precio_cantidad(uuid, int, numeric), public.guardar_vencimiento_producto(uuid, date),
  public.productos_vencen_semana(uuid), public.precios_cantidad(uuid), public.ganancia_mes_2(uuid, date) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.guardar_combo(uuid, jsonb)', 'public.combos_gimnasio(uuid)', 'public.guardar_precio_cantidad(uuid, int, numeric)', 'public.guardar_vencimiento_producto(uuid, date)',
    'public.productos_vencen_semana(uuid)', 'public.precios_cantidad(uuid)', 'public.ganancia_mes_2(uuid, date)', 'public.productos_cantina_2(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.combos_componentes'::regclass) then raise exception 'Verificación: combos_componentes sin RLS'; end if;
end $v$;
