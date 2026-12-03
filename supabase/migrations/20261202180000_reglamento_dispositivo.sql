-- Vuelta grande · ítem 22 · Reglamento firmado: fecha, versión y dispositivo. La fecha y la versión ya se guardaban (aceptaciones_reglamento)
-- y la versión nueva ya se vuelve a pedir al abrir la app (20261116120000). Se suma de qué dispositivo se aceptó (un resumen: "Android ·
-- Chrome"; nunca la huella completa) y por dónde. Firmar no pregunta nada: ni salud ni nada médico (la base no tiene dónde guardarlo).
-- Aditiva: columnas nullable (las aceptaciones viejas quedan sin dispositivo); aceptar_reglamento suma p_dispositivo con default, así el
-- código anterior (dos argumentos con nombre) sigue andando, y la firma vieja se borra acá para que la llamada no sea ambigua.

do $g$
begin
  if to_regprocedure('public.aceptar_reglamento(uuid, integer)') is null then raise exception 'Guarda: falta aceptar_reglamento (20261116120000)'; end if;
  if to_regprocedure('public.reglamento_aceptado(uuid)') is null then raise exception 'Guarda: falta reglamento_aceptado'; end if;
end $g$;

alter table public.aceptaciones_reglamento add column if not exists dispositivo text;
alter table public.aceptaciones_reglamento add column if not exists via text;
do $c$ begin
  if not exists (select 1 from pg_constraint where conname = 'aceptaciones_reglamento_dispositivo_corto') then
    alter table public.aceptaciones_reglamento add constraint aceptaciones_reglamento_dispositivo_corto check (dispositivo is null or length(dispositivo) between 1 and 120);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'aceptaciones_reglamento_via_valida') then
    alter table public.aceptaciones_reglamento add constraint aceptaciones_reglamento_via_valida check (via is null or via in ('app', 'alta_online', 'recepcion'));
  end if;
end $c$;

drop function if exists public.aceptar_reglamento(uuid, integer);
create or replace function public.aceptar_reglamento(p_socio_id uuid, p_version int, p_dispositivo text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.socios; r public.reglamentos;
begin
  if p_socio_id is null or not (p_socio_id in (select privado.mis_socios())) then
    raise exception 'Esa ficha no es tuya' using errcode = '42501';
  end if;
  select * into s from public.socios x where x.id = p_socio_id and x.dado_de_baja_en is null;
  if s.id is null then raise exception 'Esa ficha no es tuya' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('gymos:reglamento:' || s.id::text, 0));
  select * into r from public.reglamentos x where x.gimnasio_id = s.gimnasio_id order by x.version desc limit 1;
  if r.id is null then raise exception 'Este gimnasio no tiene reglamento' using errcode = '22023'; end if;
  if p_version is distinct from r.version then
    raise exception 'El reglamento cambió: leelo de nuevo y aceptalo.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.aceptaciones_reglamento a where a.gimnasio_id = s.gimnasio_id and a.socio_id = s.id and a.reglamento_id = r.id) then
    insert into public.aceptaciones_reglamento (gimnasio_id, socio_id, reglamento_id, dispositivo, via)
    values (s.gimnasio_id, s.id, r.id, nullif(left(trim(p_dispositivo), 120), ''), 'app');
  end if;
end $$;
revoke all on function public.aceptar_reglamento(uuid, int, text) from public, anon, authenticated;
grant execute on function public.aceptar_reglamento(uuid, int, text) to authenticated, service_role;

-- La ficha muestra también de qué dispositivo y por dónde.
do $r$
declare def text := pg_get_functiondef('public.reglamento_aceptado(uuid)'::regprocedure);
        viejo text := '''aceptado_en'', a.aceptado_en)';
begin
  if position('''dispositivo''' in def) = 0 then
    if position(viejo in def) = 0 then raise exception 'Guarda: reglamento_aceptado cambió'; end if;
    def := replace(def, viejo, '''aceptado_en'', a.aceptado_en, ''dispositivo'', a.dispositivo, ''via'', a.via)');
    execute def;
  end if;
end $r$;

do $v$
begin
  if to_regprocedure('public.aceptar_reglamento(uuid, integer)') is not null then raise exception 'Verificación: quedó la firma vieja'; end if;
  if has_function_privilege('anon', 'public.aceptar_reglamento(uuid, integer, text)', 'execute') then raise exception 'Verificación: anon puede aceptar'; end if;
  if position('''dispositivo''' in pg_get_functiondef('public.reglamento_aceptado(uuid)'::regprocedure)) = 0 then raise exception 'Verificación: la ficha no lo muestra'; end if;
end $v$;
