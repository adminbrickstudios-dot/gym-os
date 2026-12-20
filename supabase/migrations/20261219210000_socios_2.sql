-- Socios (19/12, etapa 15 · C2, C3, C4, C5) · cambiar de plan en lote desde el próximo vencimiento, transferir de sede, consentimiento de WhatsApp con fecha
-- y contacto de emergencia visible para todo el equipo. Detrás de la llave "socios_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regprocedure('privado.cambiar_plan(uuid, uuid, timestamptz, uuid)') is null
     or to_regprocedure('privado.validar_plan_nuevo(uuid, uuid)') is null or to_regclass('public.sedes') is null or to_regclass('public.coberturas') is null then
    raise exception 'Guarda: faltan el catálogo, el cambio de plan, las sedes o las coberturas';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''socios_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''socios_2'', ''titulo'', ''Socios: cambio de plan en lote, transferir de sede y contacto de emergencia'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Cambiás de plan a varios socios que empieza en el próximo vencimiento de cada uno (sin cobrar ni devolver), pasás un socio de sede y el equipo ve el contacto de emergencia.'',\n'
      || E'      ''novedad'', ''Socios: cambio de plan en lote, transferir de sede y contacto de emergencia.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'socios_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

alter table public.socios add column if not exists sede_id uuid references public.sedes(id);
alter table public.socios add column if not exists whatsapp_acepta_en timestamptz;

-- ── C2 · cambios de plan programados (empiezan en el próximo vencimiento de cada socio) ──
create table if not exists public.cambios_plan_programados (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  socio_id uuid not null references public.socios(id) on delete cascade,
  plan_nuevo_id uuid not null references public.planes(id),
  aplicar_desde timestamptz not null,
  creado_por uuid,
  creado_en timestamptz not null default now(),
  aplicado_en timestamptz,
  anulado_en timestamptz,
  error text
);
create unique index if not exists cambios_plan_programados_uno_por_socio on public.cambios_plan_programados (socio_id) where aplicado_en is null and anulado_en is null;
create index if not exists cambios_plan_programados_gimnasio on public.cambios_plan_programados (gimnasio_id) where aplicado_en is null and anulado_en is null;
alter table public.cambios_plan_programados enable row level security;
revoke all on table public.cambios_plan_programados from public, anon, authenticated;
grant all on table public.cambios_plan_programados to service_role;

-- ── C3 · transferencias de sede (quién y cuándo) ──
create table if not exists public.transferencias_sede_socio (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  socio_id uuid not null references public.socios(id) on delete cascade,
  desde_sede_id uuid references public.sedes(id),
  hacia_sede_id uuid not null references public.sedes(id),
  cubierto_hasta timestamptz,
  motivo text,
  hecha_por uuid,
  hecha_en timestamptz not null default now()
);
create index if not exists transferencias_sede_socio_socio on public.transferencias_sede_socio (socio_id, hecha_en desc);
alter table public.transferencias_sede_socio enable row level security;
revoke all on table public.transferencias_sede_socio from public, anon, authenticated;
grant all on table public.transferencias_sede_socio to service_role;

-- Aplica los cambios cuyo vencimiento ya pasó. Se calcula cuando alguien mira (no hay cron). Un cambio que no se puede (congelamiento en curso) queda
-- pendiente con su motivo y se reintenta. Los días que el socio hubiera pagado de más pasan al plan nuevo (traspaso), como en cualquier cambio de plan.
create or replace function privado.aplicar_cambios_plan_vencidos(p_gimnasio_id uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare c record; n int := 0;
begin
  for c in select * from public.cambios_plan_programados
            where gimnasio_id = p_gimnasio_id and aplicado_en is null and anulado_en is null and aplicar_desde <= now() order by aplicar_desde for update skip locked loop
    begin
      if exists (select 1 from public.suscripciones s where s.socio_id = c.socio_id and s.baja_en is null and s.plan_id = c.plan_nuevo_id) then
        update public.cambios_plan_programados set aplicado_en = now(), error = 'Ya estaba en ese plan' where id = c.id;
      else
        perform privado.cambiar_plan(c.socio_id, c.plan_nuevo_id, c.aplicar_desde, c.creado_por);
        update public.cambios_plan_programados set aplicado_en = now(), error = null where id = c.id;
        n := n + 1;
      end if;
    exception when others then
      update public.cambios_plan_programados set error = left(sqlerrm, 300) where id = c.id;
    end;
  end loop;
  return n;
end $$;
revoke all on function privado.aplicar_cambios_plan_vencidos(uuid) from public, anon, authenticated;

create or replace function public.programar_cambio_plan_lote(p_gimnasio_id uuid, p_plan_id uuid, p_socios uuid[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; s uuid; vieja public.suscripciones; fin timestamptz; hechos int := 0; saltados jsonb := '[]'::jsonb; pn public.planes;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'socios_2');
  pn := privado.validar_plan_nuevo(p_gimnasio_id, p_plan_id);
  if p_socios is null or cardinality(p_socios) = 0 then raise exception 'Elegí al menos un socio' using errcode = '22023'; end if;
  if cardinality(p_socios) > 500 then raise exception 'Son demasiados de una vez: hasta 500' using errcode = '22023'; end if;
  perform privado.aplicar_cambios_plan_vencidos(p_gimnasio_id);
  foreach s in array (select array_agg(distinct x) from unnest(p_socios) x) loop
    if not exists (select 1 from public.socios so where so.id = s and so.gimnasio_id = p_gimnasio_id) then
      raise exception 'Hay un socio que no es de este gimnasio' using errcode = '42501';
    end if;
    select * into vieja from public.suscripciones where socio_id = s and baja_en is null for update;
    if not found then saltados := saltados || jsonb_build_object('socio_id', s, 'motivo', 'No tiene una membresía activa'); continue; end if;
    if vieja.plan_id = p_plan_id then saltados := saltados || jsonb_build_object('socio_id', s, 'motivo', 'Ya está en ese plan'); continue; end if;
    select max(c.hasta) into fin from public.coberturas c where c.suscripcion_id = vieja.id and c.anulada_en is null and c.hasta > now();
    if fin is null then saltados := saltados || jsonb_build_object('socio_id', s, 'motivo', 'Ya venció: cambiale el plan desde su ficha'); continue; end if;
    update public.cambios_plan_programados set anulado_en = now() where socio_id = s and aplicado_en is null and anulado_en is null;
    insert into public.cambios_plan_programados (gimnasio_id, socio_id, plan_nuevo_id, aplicar_desde, creado_por) values (p_gimnasio_id, s, p_plan_id, fin, e.usuario_id);
    hechos := hechos + 1;
  end loop;
  return jsonb_build_object('programados', hechos, 'saltados', saltados, 'plan', pn.nombre);
end $$;

create or replace function public.cambios_plan_programados_gimnasio(p_gimnasio_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'socios_2');
  perform privado.aplicar_cambios_plan_vencidos(p_gimnasio_id);
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'socio_id', c.socio_id, 'socio', so.nombre || ' ' || coalesce(so.apellido, ''), 'plan', p.nombre,
                                                       'aplicar_desde', c.aplicar_desde, 'error', c.error) order by c.aplicar_desde)
                     from public.cambios_plan_programados c join public.socios so on so.id = c.socio_id join public.planes p on p.id = c.plan_nuevo_id
                    where c.gimnasio_id = p_gimnasio_id and c.aplicado_en is null and c.anulado_en is null), '[]'::jsonb);
end $$;

create or replace function public.anular_cambio_plan_programado(p_gimnasio_id uuid, p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'socios_2');
  update public.cambios_plan_programados set anulado_en = now() where id = p_id and gimnasio_id = p_gimnasio_id and aplicado_en is null and anulado_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'Ese cambio ya no está pendiente' using errcode = '22023'; end if;
end $$;

-- ── C3 · transferir de sede ──
create or replace function public.transferir_sede_socio(p_socio_id uuid, p_sede_id uuid, p_motivo text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid; e public.equipo; so public.socios; n int;
begin
  select * into so from public.socios where id = p_socio_id;
  if not found then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  g := so.gimnasio_id;
  e := privado.exigir_equipo(g, array['dueno', 'encargado']);
  perform privado.exigir_funcion(g, 'socios_2');
  if not exists (select 1 from public.sedes s where s.id = p_sede_id and s.gimnasio_id = g and s.activa) then raise exception 'Esa sede no es de este gimnasio o no está activa' using errcode = '22023'; end if;
  if so.sede_id is not distinct from p_sede_id then raise exception 'Ya está en esa sede' using errcode = '22023'; end if;
  update public.socios set sede_id = p_sede_id, actualizado_en = now(), actualizado_por = e.usuario_id where id = p_socio_id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo transferir' using errcode = '22023'; end if;
  insert into public.transferencias_sede_socio (gimnasio_id, socio_id, desde_sede_id, hacia_sede_id, cubierto_hasta, motivo, hecha_por)
  values (g, p_socio_id, so.sede_id, p_sede_id, so.cubierto_hasta, nullif(left(trim(coalesce(p_motivo, '')), 200), ''), e.usuario_id);
end $$;

create or replace function public.historial_sede_socio(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid;
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(g, 'socios_2');
  return jsonb_build_object(
    'sede_id', (select sede_id from public.socios where id = p_socio_id),
    'sede', (select sd.nombre from public.socios so join public.sedes sd on sd.id = so.sede_id where so.id = p_socio_id),
    'movimientos', coalesce((select jsonb_agg(jsonb_build_object('hecha_en', t.hecha_en, 'desde', d.nombre, 'hacia', h.nombre, 'por', coalesce(q.nombre, 'el equipo'), 'motivo', t.motivo) order by t.hecha_en desc)
                               from public.transferencias_sede_socio t left join public.sedes d on d.id = t.desde_sede_id join public.sedes h on h.id = t.hacia_sede_id
                               left join public.equipo q on q.usuario_id = t.hecha_por and q.gimnasio_id = t.gimnasio_id where t.socio_id = p_socio_id), '[]'::jsonb));
end $$;

-- ── C4 · consentimiento de WhatsApp con fecha (el "No escribirle" sigue bloqueando) ──
create or replace function public.registrar_consentimiento_whatsapp(p_socio_id uuid, p_acepta boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid; n int;
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(g, 'socios_2');
  if p_acepta is null then raise exception 'Elegí si acepta o no' using errcode = '22023'; end if;
  update public.socios set whatsapp_acepta_en = case when p_acepta then now() end where id = p_socio_id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar' using errcode = '22023'; end if;
end $$;

-- ── C5 · contacto de emergencia: lo ve todo el equipo (recepción, encargado, dueño y profe) ──
create or replace function public.contacto_emergencia_socio(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; so public.socios;
begin
  select * into so from public.socios where id = p_socio_id;
  if not found then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  g := so.gimnasio_id;
  perform privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion', 'profe']);
  perform privado.exigir_funcion(g, 'socios_2');
  return jsonb_build_object('nombre', so.contacto_emergencia_nombre, 'telefono', so.contacto_emergencia_telefono,
                            'hay', so.contacto_emergencia_telefono is not null and so.contacto_emergencia_telefono <> '',
                            'whatsapp_acepta_en', so.whatsapp_acepta_en, 'no_escribirle', so.no_escribirle_en is not null);
end $$;

revoke all on function public.programar_cambio_plan_lote(uuid, uuid, uuid[]), public.cambios_plan_programados_gimnasio(uuid), public.anular_cambio_plan_programado(uuid, uuid),
  public.transferir_sede_socio(uuid, uuid, text), public.historial_sede_socio(uuid), public.registrar_consentimiento_whatsapp(uuid, boolean),
  public.contacto_emergencia_socio(uuid) from public, anon, authenticated;
grant execute on function public.programar_cambio_plan_lote(uuid, uuid, uuid[]), public.cambios_plan_programados_gimnasio(uuid), public.anular_cambio_plan_programado(uuid, uuid),
  public.transferir_sede_socio(uuid, uuid, text), public.historial_sede_socio(uuid), public.registrar_consentimiento_whatsapp(uuid, boolean),
  public.contacto_emergencia_socio(uuid) to authenticated, service_role;

-- ── Verificación ──
do $v$
declare f text;
begin
  foreach f in array array['public.programar_cambio_plan_lote(uuid, uuid, uuid[])', 'public.cambios_plan_programados_gimnasio(uuid)', 'public.anular_cambio_plan_programado(uuid, uuid)',
    'public.transferir_sede_socio(uuid, uuid, text)', 'public.historial_sede_socio(uuid)', 'public.registrar_consentimiento_whatsapp(uuid, boolean)',
    'public.contacto_emergencia_socio(uuid)', 'privado.aplicar_cambios_plan_vencidos(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.cambios_plan_programados'::regclass) or not (select relrowsecurity from pg_class where oid = 'public.transferencias_sede_socio'::regclass) then
    raise exception 'Verificación: tablas nuevas sin RLS';
  end if;
end $v$;
