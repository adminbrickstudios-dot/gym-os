-- Caja nueva (17/12, etapa 3 · D) · Abrir el cajón sin venta (con motivo), reabrir una caja cerrada y cerrar el turno de otro: solo con caja_2.
-- Aditiva. Los gimnasios sin caja_2 (Temple Gym) siguen exactamente como estaban.
do $g$ begin
  if to_regprocedure('privado.exigir_rol(uuid,text[],uuid)') is null or to_regprocedure('privado.exigir_funcion(uuid,text)') is null
     or to_regprocedure('public.cerrar_caja(uuid,numeric,text,jsonb)') is null then raise exception 'Guarda: faltan funciones de la Caja'; end if;
end $g$;

-- 1. Aperturas del cajón sin venta.
create table if not exists public.aperturas_cajon (
  id            uuid primary key default gen_random_uuid(),
  gimnasio_id   uuid not null references public.gimnasios(id),
  turno_caja_id uuid not null,
  motivo        text not null check (length(trim(motivo)) between 1 and 200),
  creado_en     timestamptz not null default now(),
  creado_por    uuid not null,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, turno_caja_id) references public.turnos_caja (gimnasio_id, id),
  foreign key (gimnasio_id, creado_por) references public.equipo (gimnasio_id, id)
);
alter table public.aperturas_cajon enable row level security;
revoke all on table public.aperturas_cajon from anon, authenticated;

-- 2. Reaperturas: quién, cuándo y por qué, con lo que se había contado.
create table if not exists public.reaperturas_caja (
  id               uuid primary key default gen_random_uuid(),
  gimnasio_id      uuid not null references public.gimnasios(id),
  turno_caja_id    uuid not null,
  motivo           text not null check (length(trim(motivo)) between 1 and 200),
  contado_antes    numeric(12,2),
  esperado_antes   numeric(12,2),
  cerrado_en_antes timestamptz,
  creado_en        timestamptz not null default now(),
  creado_por       uuid not null,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, turno_caja_id) references public.turnos_caja (gimnasio_id, id),
  foreign key (gimnasio_id, creado_por) references public.equipo (gimnasio_id, id)
);
alter table public.reaperturas_caja enable row level security;
revoke all on table public.reaperturas_caja from anon, authenticated;

create or replace function public.abrir_cajon(p_turno_id uuid, p_motivo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare t public.turnos_caja; c public.cajas; eid uuid; nid uuid; mot text := trim(coalesce(p_motivo, ''));
begin
  select * into t from public.turnos_caja where id = p_turno_id;
  if not found then raise exception 'Sin permiso o turno inexistente' using errcode = '42501'; end if;
  select * into c from public.cajas where id = t.caja_id;
  eid := privado.exigir_rol(t.gimnasio_id, array['dueno', 'encargado', 'recepcion'], c.sede_id);
  perform privado.exigir_funcion(t.gimnasio_id, 'caja_2');
  if t.cerrado_en is not null then raise exception 'La caja está cerrada' using errcode = '22023'; end if;
  if mot = '' then raise exception 'Escribí para qué se abre el cajón' using errcode = '22023'; end if;
  insert into public.aperturas_cajon (gimnasio_id, turno_caja_id, motivo, creado_por) values (t.gimnasio_id, t.id, left(mot, 200), eid) returning id into nid;
  return nid;
end $$;

create or replace function public.aperturas_cajon(p_turno_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare t public.turnos_caja; c public.cajas;
begin
  select * into t from public.turnos_caja where id = p_turno_id;
  if not found then raise exception 'Sin permiso o turno inexistente' using errcode = '42501'; end if;
  select * into c from public.cajas where id = t.caja_id;
  perform privado.exigir_rol(t.gimnasio_id, array['dueno', 'encargado', 'recepcion'], c.sede_id);
  return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'motivo', a.motivo, 'en', a.creado_en, 'quien', e.nombre) order by a.creado_en desc)
                     from public.aperturas_cajon a join public.equipo e on e.gimnasio_id = a.gimnasio_id and e.id = a.creado_por
                    where a.turno_caja_id = t.id and a.gimnasio_id = t.gimnasio_id), '[]'::jsonb);
end $$;

create or replace function public.reabrir_caja(p_turno_id uuid, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.turnos_caja; c public.cajas; eid uuid; n int; mot text := trim(coalesce(p_motivo, ''));
begin
  select * into t from public.turnos_caja where id = p_turno_id for update;
  if not found then raise exception 'Sin permiso o turno inexistente' using errcode = '42501'; end if;
  select * into c from public.cajas where id = t.caja_id;
  eid := privado.exigir_rol(t.gimnasio_id, array['dueno', 'encargado'], c.sede_id);
  perform privado.exigir_funcion(t.gimnasio_id, 'caja_2');
  if t.cerrado_en is null then raise exception 'Esa caja ya está abierta' using errcode = '22023'; end if;
  if mot = '' then raise exception 'Escribí por qué se reabre' using errcode = '22023'; end if;
  if exists (select 1 from public.turnos_caja o where o.gimnasio_id = t.gimnasio_id and o.caja_id = t.caja_id and o.cerrado_en is null) then
    raise exception 'Esa caja ya tiene otro turno abierto' using errcode = '22023';
  end if;
  insert into public.reaperturas_caja (gimnasio_id, turno_caja_id, motivo, contado_antes, esperado_antes, cerrado_en_antes, creado_por)
  values (t.gimnasio_id, t.id, left(mot, 200), t.monto_contado, t.monto_esperado, t.cerrado_en, eid);
  update public.turnos_caja
     set cerrado_en = null, cerrado_por = null, monto_contado = null, monto_esperado = null, contado_en = null, billetes = null,
         sin_contar = false, sin_contar_en = null, revisado_en = null, revisado_por = null, nota = null
   where id = t.id and cerrado_en is not null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo reabrir la caja'; end if;
end $$;

-- 3. Cerrar el turno de otro: con caja_2, solo el dueño o el encargado (antes la hora de vencimiento era lo único que lo frenaba).
do $r$
declare d text; antes text := 'vence := privado.turno_vence(t.id);'; despues text;
begin
  d := pg_get_functiondef('public.cerrar_caja(uuid,numeric,text,jsonb)'::regprocedure);
  despues := antes || E'\n  if t.abierto_por <> eid and exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = t.gimnasio_id and f.clave = ''caja_2'' and f.activa)'
          || E'\n     and not exists (select 1 from public.equipo q where q.id = eid and q.rol in (''dueno'', ''encargado'')) then'
          || E'\n    raise exception ''El turno de otra persona lo cierra el dueño o el encargado'' using errcode = ''42501'';'
          || E'\n  end if;';
  if position('El turno de otra persona lo cierra' in d) > 0 then return; end if;
  if position(antes in d) = 0 then raise exception 'Guarda: cerrar_caja no tiene el texto esperado'; end if;
  execute replace(d, antes, despues);
end $r$;

-- 4. El motivo de una diferencia se anota después de contar (la caja es ciega: recién ahí se ve la diferencia).
create or replace function public.anotar_motivo_cierre(p_turno_id uuid, p_motivo text) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.turnos_caja; c public.cajas; eid uuid; n int; mot text := trim(coalesce(p_motivo, ''));
begin
  select * into t from public.turnos_caja where id = p_turno_id for update;
  if not found then raise exception 'Sin permiso o turno inexistente' using errcode = '42501'; end if;
  select * into c from public.cajas where id = t.caja_id;
  eid := privado.exigir_rol(t.gimnasio_id, array['dueno', 'encargado', 'recepcion'], c.sede_id);
  perform privado.exigir_funcion(t.gimnasio_id, 'caja_2');
  if t.cerrado_en is null or t.cerrado_por is distinct from eid then raise exception 'Solo quien cerró la caja anota el motivo' using errcode = '42501'; end if;
  if mot = '' then raise exception 'Escribí el motivo' using errcode = '22023'; end if;
  update public.turnos_caja set nota = left(case when nota is null then mot else nota || ' · ' || mot end, 500) where id = t.id and cerrado_por = eid;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo anotar el motivo'; end if;
end $$;

revoke all on function public.abrir_cajon(uuid, text), public.aperturas_cajon(uuid), public.reabrir_caja(uuid, text), public.anotar_motivo_cierre(uuid, text) from public, anon, authenticated;
grant execute on function public.abrir_cajon(uuid, text), public.aperturas_cajon(uuid), public.reabrir_caja(uuid, text), public.anotar_motivo_cierre(uuid, text) to authenticated, service_role;
