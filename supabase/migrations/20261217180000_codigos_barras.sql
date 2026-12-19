-- Caja nueva (17/12, etapa 3 · A.1) · Código de barras de cada producto: el buscador de Cobrar lo reconoce (lector USB, a mano o la cámara).
-- Único por gimnasio. No cambia precios ni stock. Aditiva.
do $g$ begin
  if to_regprocedure('privado.exigir_rol(uuid,text[],uuid)') is null or to_regclass('public.productos') is null then
    raise exception 'Guarda: faltan exigir_rol o productos';
  end if;
end $g$;

alter table public.productos add column if not exists codigo_barras text check (codigo_barras is null or length(codigo_barras) between 1 and 40);
create unique index if not exists productos_codigo_barras on public.productos (gimnasio_id, codigo_barras) where codigo_barras is not null;

create or replace function public.codigos_productos(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  return coalesce((select jsonb_object_agg(p.codigo_barras, p.id) from public.productos p
                    where p.gimnasio_id = p_gimnasio_id and p.codigo_barras is not null), '{}'::jsonb);
end $$;

create or replace function public.guardar_codigo_producto(p_gimnasio_id uuid, p_producto_id uuid, p_codigo text) returns void
language plpgsql security definer set search_path = '' as $$
declare c text := nullif(trim(p_codigo), '');
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  if exists (select 1 from public.productos p where p.gimnasio_id = p_gimnasio_id and p.codigo_barras = c and p.id <> p_producto_id) then
    raise exception 'Ese código ya lo tiene otro producto' using errcode = '22023';
  end if;
  update public.productos set codigo_barras = c where gimnasio_id = p_gimnasio_id and id = p_producto_id;
  if not found then raise exception 'El producto no es de este gimnasio' using errcode = '42501'; end if;
end $$;
revoke all on function public.codigos_productos(uuid), public.guardar_codigo_producto(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.codigos_productos(uuid), public.guardar_codigo_producto(uuid, uuid, text) to authenticated, service_role;
