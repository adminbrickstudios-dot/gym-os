-- Caja nueva (17/12, etapa 3 · A.2) · Los botones de Cobrar y vender: cada gimnasio los ordena y oculta. Solo cambia lo que se ve: qué se
-- puede cobrar y a qué precio lo sigue decidiendo precios_venta. Aditiva.
do $g$ begin
  if to_regprocedure('privado.exigir_rol(uuid,text[],uuid)') is null then raise exception 'Guarda: falta privado.exigir_rol'; end if;
end $g$;

create table if not exists public.botones_caja (
  gimnasio_id uuid primary key references public.gimnasios(id) on delete cascade,
  orden       jsonb not null default '[]'::jsonb check (jsonb_typeof(orden) = 'array' and jsonb_array_length(orden) <= 500),
  ocultos     jsonb not null default '[]'::jsonb check (jsonb_typeof(ocultos) = 'array' and jsonb_array_length(ocultos) <= 500),
  cambiado_en timestamptz not null default now()
);
alter table public.botones_caja enable row level security;
-- Sin lectura ni escritura directa: todo por las dos funciones.
revoke all on table public.botones_caja from anon, authenticated;

create or replace function public.botones_caja(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  return coalesce((select jsonb_build_object('orden', b.orden, 'ocultos', b.ocultos) from public.botones_caja b where b.gimnasio_id = p_gimnasio_id),
                  '{"orden": [], "ocultos": []}'::jsonb);
end $$;

create or replace function public.guardar_botones_caja(p_gimnasio_id uuid, p_orden jsonb, p_ocultos jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  insert into public.botones_caja (gimnasio_id, orden, ocultos) values (p_gimnasio_id, coalesce(p_orden, '[]'::jsonb), coalesce(p_ocultos, '[]'::jsonb))
  on conflict (gimnasio_id) do update set orden = excluded.orden, ocultos = excluded.ocultos, cambiado_en = now();
end $$;
revoke all on function public.botones_caja(uuid), public.guardar_botones_caja(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.botones_caja(uuid), public.guardar_botones_caja(uuid, jsonb, jsonb) to authenticated, service_role;
