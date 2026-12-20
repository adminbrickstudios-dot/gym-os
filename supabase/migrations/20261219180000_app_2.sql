-- App del socio (19/12, etapa 12 del plan) · contacto de emergencia y consentimiento de WhatsApp, que el socio cuida desde su perfil.
-- Datos de contacto (no de salud). Detrás de la llave "app_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.socios') is null or to_regprocedure('privado.mis_socios()') is null
     or to_regprocedure('privado.telefono_normalizado(text,text)') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, los socios o los ayudantes de la app';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''app_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''app_2'', ''titulo'', ''Mi perfil: emergencia y WhatsApp'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Cada socio deja su contacto de emergencia y elige si acepta mensajes de WhatsApp.'',\n'
      || E'      ''novedad'', ''Ahora cada socio puede dejar su contacto de emergencia y elegir si recibe WhatsApp.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'app_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create table if not exists public.preferencias_socio (
  socio_id uuid primary key references public.socios(id) on delete cascade,
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  emergencia_nombre text check (emergencia_nombre is null or length(trim(emergencia_nombre)) between 1 and 80),
  emergencia_telefono text check (emergencia_telefono is null or emergencia_telefono ~ '^\+[0-9]{8,15}$'),
  whatsapp_acepta boolean,
  whatsapp_cambiado_en timestamptz,
  actualizado_en timestamptz not null default now(),
  check ((emergencia_nombre is null) = (emergencia_telefono is null))
);
alter table public.preferencias_socio enable row level security;
revoke all on table public.preferencias_socio from public, anon, authenticated;
grant all on table public.preferencias_socio to service_role;

create or replace function privado.exigir_mi_socio(p_socio_id uuid) returns uuid
language plpgsql stable set search_path = '' as $$
declare g uuid;
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null or p_socio_id not in (select privado.mis_socios()) then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  perform privado.exigir_funcion(g, 'app_2');
  return g;
end $$;
revoke all on function privado.exigir_mi_socio(uuid) from public, anon, authenticated;

create or replace function public.mis_preferencias(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; r public.preferencias_socio;
begin
  g := privado.exigir_mi_socio(p_socio_id);
  select * into r from public.preferencias_socio where socio_id = p_socio_id;
  return jsonb_build_object('emergencia_nombre', r.emergencia_nombre, 'emergencia_telefono', r.emergencia_telefono,
    'whatsapp_acepta', r.whatsapp_acepta, 'whatsapp_cambiado_en', r.whatsapp_cambiado_en);
end $$;

-- Nombre y teléfono juntos; los dos en blanco lo borran.
create or replace function public.guardar_contacto_emergencia(p_socio_id uuid, p_nombre text, p_telefono text) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid; nom text := nullif(trim(coalesce(p_nombre, '')), ''); tel text; n int;
begin
  g := privado.exigir_mi_socio(p_socio_id);
  if nom is null and nullif(trim(coalesce(p_telefono, '')), '') is null then
    update public.preferencias_socio set emergencia_nombre = null, emergencia_telefono = null, actualizado_en = now() where socio_id = p_socio_id;
    return;
  end if;
  if nom is null then raise exception 'Escribí el nombre de tu contacto' using errcode = '22023'; end if;
  if length(nom) > 80 then raise exception 'El nombre es muy largo (hasta 80 letras)' using errcode = '22023'; end if;
  begin tel := privado.telefono_normalizado(p_telefono, 'teléfono'); exception when others then raise exception 'Revisá el teléfono: con característica, por ejemplo 387 555 1234' using errcode = '22023'; end;
  if tel is null then raise exception 'Escribí el teléfono de tu contacto' using errcode = '22023'; end if;
  insert into public.preferencias_socio (socio_id, gimnasio_id, emergencia_nombre, emergencia_telefono) values (p_socio_id, g, nom, tel)
  on conflict (socio_id) do update set emergencia_nombre = excluded.emergencia_nombre, emergencia_telefono = excluded.emergencia_telefono, actualizado_en = now();
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar el contacto' using errcode = '22023'; end if;
end $$;

create or replace function public.guardar_consentimiento_whatsapp(p_socio_id uuid, p_acepta boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid; n int;
begin
  g := privado.exigir_mi_socio(p_socio_id);
  if p_acepta is null then raise exception 'Elegí si aceptás o no' using errcode = '22023'; end if;
  insert into public.preferencias_socio (socio_id, gimnasio_id, whatsapp_acepta, whatsapp_cambiado_en) values (p_socio_id, g, p_acepta, now())
  on conflict (socio_id) do update set whatsapp_acepta = excluded.whatsapp_acepta, whatsapp_cambiado_en = now(), actualizado_en = now();
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar tu elección' using errcode = '22023'; end if;
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.mis_preferencias(uuid)', 'public.guardar_contacto_emergencia(uuid,text,text)', 'public.guardar_consentimiento_whatsapp(uuid,boolean)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $perm$;

do $v$
begin
  if position('''app_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: app_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'app_2' and not g.es_demo) then raise exception 'Verificación: app_2 no puede estar prendida en un gimnasio real'; end if;
  if not (select relrowsecurity from pg_class where oid = 'public.preferencias_socio'::regclass) then raise exception 'Verificación: preferencias_socio necesita RLS'; end if;
end $v$;
