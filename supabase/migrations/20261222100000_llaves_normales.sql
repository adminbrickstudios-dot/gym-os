-- Etapa 18 · paso 4 (22/12): las llaves del diseño 2 pasan a ser lo normal. Estaban prendidas en todos los gimnasios (reales y demo) desde la
-- ola 1 y 2 (migraciones 20261221210000 y 20261221220000, después de «Botones Temple» en 0). Expandir antes de contraer: la columna y las filas
-- NO se tocan; la pregunta «¿está prendida?» responde que sí para estas claves aunque no haya fila (un gimnasio nuevo ya las tiene).
-- Aditiva e idempotente. Volver atrás: crear or replace privado.llaves_normales() devolviendo '{}'.
do $g$ begin
  if to_regclass('public.funciones_nuevas_gimnasio') is null then raise exception 'Guarda: falta funciones_nuevas_gimnasio'; end if;
  if to_regprocedure('privado.funcion_activa(uuid,text)') is null then raise exception 'Guarda: falta privado.funcion_activa'; end if;
end $g$;

-- La lista (la misma que src/lib/panel/llaves-normales.ts; la prueba de la base y chequeos las comparan).
create or replace function privado.llaves_normales() returns text[]
language sql immutable set search_path = '' as $$
  select array['diseno_2', 'hoy_2', 'pase_2_organizacion', 'socios_2', 'clases_2', 'interesados_2', 'rutinas_2', 'planes_2', 'resultado_2',
               'app_2', 'puerta_2', 'tv_2', 'kiosco_2', 'novedades_d2', 'caja_2', 'sueldos_2', 'cantina_2']
$$;
revoke all on function privado.llaves_normales() from public, anon, authenticated;

create or replace function privado.funcion_activa(p_gimnasio_id uuid, p_clave text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_clave = any(privado.llaves_normales())
      or coalesce((select f.activa from public.funciones_nuevas_gimnasio f where f.gimnasio_id = p_gimnasio_id and f.clave = p_clave), false)
$$;
revoke all on function privado.funcion_activa(uuid, text) from public, anon, authenticated;

create or replace function public.funciones_nuevas_activas(p_gimnasio_id uuid) returns text[]
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe']);
  return coalesce((select array_agg(c order by c) from (
            select f.clave c from public.funciones_nuevas_gimnasio f where f.gimnasio_id = p_gimnasio_id and f.activa
            union select unnest(privado.llaves_normales())) t), '{}');
end $$;
revoke all on function public.funciones_nuevas_activas(uuid) from public, anon, authenticated;
grant execute on function public.funciones_nuevas_activas(uuid) to authenticated, service_role;

-- Un gimnasio nuevo nace con las filas de las llaves normales (las funciones que leen la tabla directo, como la dirección, las ven).
create or replace function privado.sembrar_llaves_normales() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
  select new.id, k, true, now(), now() from unnest(privado.llaves_normales()) k
  on conflict (gimnasio_id, clave) do nothing;
  return new;
end $$;
revoke all on function privado.sembrar_llaves_normales() from public, anon, authenticated;
drop trigger if exists sembrar_llaves_normales on public.gimnasios;
create trigger sembrar_llaves_normales after insert on public.gimnasios for each row execute function privado.sembrar_llaves_normales();

do $v$ begin
  if not privado.funcion_activa('00000000-0000-0000-0000-000000000000'::uuid, 'diseno_2') then raise exception 'Verificación: diseno_2 debería ser normal'; end if;
  if privado.funcion_activa('00000000-0000-0000-0000-000000000000'::uuid, 'una_llave_que_no_existe') then raise exception 'Verificación: una llave inexistente no puede estar prendida'; end if;
end $v$;
