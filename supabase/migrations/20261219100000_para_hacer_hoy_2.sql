-- Para hacer hoy (19/12, etapa 5 del plan) · La llave "hoy_2" y lo que le faltaba a la lista:
--   · "¿Qué te dijo?": Va a pagar el… (promesa), Respondió, No contestó (vuelve en N días), Se da de baja (con motivo, queda para la estadística).
--   · No molestar: al que ya se le avisó, o no contestó, no vuelve a "Avisar" hasta N días después (N en datos: ajustes_hoy).
--   · "Plata recuperada hoy": lo cobrado hoy de lo que estaba en juego (socios avisados o con promesa).
--   · Etiquetas de la fila (prometió el…, avisado hace N d) y de quién es cada tarea (filtro "De").
-- Aditiva e idempotente. Sin la llave, nada de esto se ve ni se puede escribir. Prendida en los [demo], apagada en Temple Gym.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.funciones_nuevas_gimnasio') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas o su tabla';
  end if;
  if to_regprocedure('privado.exigir_rol(uuid,text[],uuid)') is null or to_regprocedure('privado.exigir_funcion(uuid,text)') is null then
    raise exception 'Guarda: faltan privado.exigir_rol o privado.exigir_funcion';
  end if;
  if to_regclass('public.avisos_enviados') is null or to_regclass('public.tareas') is null then
    raise exception 'Guarda: faltan avisos_enviados o tareas';
  end if;
end $g$;

-- ── La llave ──
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''hoy_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''hoy_2'', ''titulo'', ''Para hacer hoy completo'', ''plata'', false,\n'
      || E'      ''explicacion'', ''La lista del día con “¿Qué te dijo?”, no molestar, plata recuperada hoy y el filtro por persona.'',\n'
      || E'      ''novedad'', ''Para hacer hoy ahora anota qué te dijo cada socio, no vuelve a molestarlo antes de tiempo y cuenta lo recuperado.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'hoy_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- ── Datos ──
create table if not exists public.ajustes_hoy (
  gimnasio_id       uuid primary key references public.gimnasios(id) on delete cascade,
  no_molestar_dias  int not null default 3 check (no_molestar_dias between 0 and 60),
  cambiado_en       timestamptz not null default now()
);
alter table public.ajustes_hoy enable row level security;
revoke all on table public.ajustes_hoy from anon, authenticated;

create table if not exists public.respuestas_aviso (
  id            uuid primary key default gen_random_uuid(),
  gimnasio_id   uuid not null references public.gimnasios(id),
  socio_id      uuid not null,
  resultado     text not null check (resultado in ('va_a_pagar', 'respondio', 'no_contesto', 'se_da_de_baja')),
  fecha_promesa date,
  vuelve_en     date,
  motivo        text check (motivo is null or length(trim(motivo)) between 3 and 200),
  creado_en     timestamptz not null default clock_timestamp(),
  creado_por    uuid not null,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, socio_id) references public.socios (gimnasio_id, id),
  foreign key (gimnasio_id, creado_por) references public.equipo (gimnasio_id, id),
  check ((resultado = 'va_a_pagar') = (fecha_promesa is not null)),
  check ((resultado = 'se_da_de_baja') = (motivo is not null))
);
create index if not exists respuestas_aviso_socio on public.respuestas_aviso (gimnasio_id, socio_id, creado_en desc);
alter table public.respuestas_aviso enable row level security;
revoke all on table public.respuestas_aviso from anon, authenticated;

-- ── Funciones ──
create or replace function public.ajustes_hoy(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'hoy_2');
  return jsonb_build_object('no_molestar_dias', coalesce((select a.no_molestar_dias from public.ajustes_hoy a where a.gimnasio_id = p_gimnasio_id), 3));
end $$;

create or replace function public.guardar_ajustes_hoy(p_gimnasio_id uuid, p_no_molestar_dias int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'hoy_2');
  if p_no_molestar_dias is null or p_no_molestar_dias < 0 or p_no_molestar_dias > 60 then
    raise exception 'Los días de no molestar van de 0 a 60';
  end if;
  insert into public.ajustes_hoy (gimnasio_id, no_molestar_dias) values (p_gimnasio_id, p_no_molestar_dias)
  on conflict (gimnasio_id) do update set no_molestar_dias = excluded.no_molestar_dias, cambiado_en = now();
end $$;

create or replace function public.anotar_respuesta_aviso(p_gimnasio_id uuid, p_socio_id uuid, p_resultado text,
  p_fecha date default null, p_dias int default null, p_motivo text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  yo uuid; hoy date; dias int; nuevo uuid;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'hoy_2');
  select e.id into yo from public.equipo e where e.gimnasio_id = p_gimnasio_id and e.usuario_id = auth.uid() and e.activo limit 1;
  if yo is null then raise exception 'No se encontró quién anota'; end if;
  if not exists (select 1 from public.socios s where s.gimnasio_id = p_gimnasio_id and s.id = p_socio_id) then
    raise exception 'El socio no existe en este gimnasio';
  end if;
  select (now() at time zone g.zona_horaria)::date into hoy from public.gimnasios g where g.id = p_gimnasio_id;
  if p_resultado not in ('va_a_pagar', 'respondio', 'no_contesto', 'se_da_de_baja') then raise exception 'Resultado desconocido'; end if;
  if p_resultado = 'va_a_pagar' and (p_fecha is null or p_fecha < hoy or p_fecha > hoy + 60) then
    raise exception 'Poné el día en que va a pagar (desde hoy y hasta 60 días)';
  end if;
  if p_resultado = 'se_da_de_baja' and (p_motivo is null or length(trim(p_motivo)) < 3) then
    raise exception 'Escribí el motivo de la baja';
  end if;
  dias := coalesce(p_dias, (select a.no_molestar_dias from public.ajustes_hoy a where a.gimnasio_id = p_gimnasio_id), 3);
  if p_resultado = 'no_contesto' and (dias < 1 or dias > 60) then raise exception 'Los días para volver van de 1 a 60'; end if;
  insert into public.respuestas_aviso (gimnasio_id, socio_id, resultado, fecha_promesa, vuelve_en, motivo, creado_por)
  values (p_gimnasio_id, p_socio_id, p_resultado,
          case when p_resultado = 'va_a_pagar' then p_fecha end,
          case when p_resultado = 'no_contesto' then hoy + dias end,
          case when p_resultado = 'se_da_de_baja' then trim(p_motivo) end, yo)
  returning id into nuevo;
  return nuevo;
end $$;

-- Todo lo que la lista necesita además de lo que ya traía, en un solo viaje.
create or replace function public.hoy_extra(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  hoy date; dias int; yo uuid;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'hoy_2');
  select (now() at time zone g.zona_horaria)::date into hoy from public.gimnasios g where g.id = p_gimnasio_id;
  dias := coalesce((select a.no_molestar_dias from public.ajustes_hoy a where a.gimnasio_id = p_gimnasio_id), 3);
  select e.id into yo from public.equipo e where e.gimnasio_id = p_gimnasio_id and e.usuario_id = auth.uid() and e.activo limit 1;
  return jsonb_build_object(
    'no_molestar_dias', dias,
    -- A quién no hay que volver a avisar todavía: avisado hace menos de N días, o "no contestó" con la vuelta en el futuro.
    'avisados', coalesce((select jsonb_agg(x) from (
        select a.socio_id, max(a.creado_en) as en, (hoy - (max(a.creado_en) at time zone (select g.zona_horaria from public.gimnasios g where g.id = p_gimnasio_id))::date) as hace_dias
          from public.avisos_enviados a where a.gimnasio_id = p_gimnasio_id and a.creado_en >= now() - interval '60 days' group by a.socio_id) x), '[]'::jsonb),
    'respuestas', coalesce((select jsonb_agg(r) from (
        select distinct on (ra.socio_id) ra.socio_id, ra.resultado, ra.fecha_promesa, ra.vuelve_en, ra.creado_en
          from public.respuestas_aviso ra where ra.gimnasio_id = p_gimnasio_id and ra.creado_en >= now() - interval '60 days'
          order by ra.socio_id, ra.creado_en desc) r), '[]'::jsonb),
    -- Plata recuperada hoy: lo cobrado hoy (aprobado, sin anular) a socios que estaban en juego: avisados o con promesa en los últimos 30 días.
    'recuperado', coalesce((select sum(p.monto) from public.pagos p
        join public.ventas v on v.gimnasio_id = p.gimnasio_id and v.id = p.venta_id
        join public.gimnasios g on g.id = p.gimnasio_id
       where p.gimnasio_id = p_gimnasio_id and p.estado = 'aprobado' and v.anulada_en is null and v.socio_id is not null
         and (p.aprobado_en at time zone g.zona_horaria)::date = hoy
         and (exists (select 1 from public.avisos_enviados a where a.gimnasio_id = p.gimnasio_id and a.socio_id = v.socio_id
                        and a.creado_en >= now() - interval '30 days' and a.creado_en < p.aprobado_en)
              or exists (select 1 from public.respuestas_aviso ra where ra.gimnasio_id = p.gimnasio_id and ra.socio_id = v.socio_id
                        and ra.resultado = 'va_a_pagar' and ra.creado_en >= now() - interval '30 days' and ra.creado_en < p.aprobado_en))), 0),
    -- De quién es cada tarea (para el filtro "De": Todos / Yo / Recepción / Dueño).
    'tareas', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'para_rol', e.rol, 'para_nombre', e.nombre, 'mia', t.para = yo))
        from public.tareas t join public.equipo e on e.gimnasio_id = t.gimnasio_id and e.id = t.para
       where t.gimnasio_id = p_gimnasio_id and t.hecha_en is null and t.dia <= hoy), '[]'::jsonb)
  );
end $$;

revoke all on function public.ajustes_hoy(uuid), public.guardar_ajustes_hoy(uuid, int), public.anotar_respuesta_aviso(uuid, uuid, text, date, int, text), public.hoy_extra(uuid)
  from public, anon, authenticated;
grant execute on function public.ajustes_hoy(uuid), public.guardar_ajustes_hoy(uuid, int), public.anotar_respuesta_aviso(uuid, uuid, text, date, int, text), public.hoy_extra(uuid)
  to authenticated, service_role;

-- ── Verificación ──
do $v$
begin
  if position('''hoy_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then
    raise exception 'Verificación: hoy_2 no quedó en el catálogo';
  end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'hoy_2' and not g.es_demo) then
    raise exception 'Verificación: hoy_2 no puede estar prendida en un gimnasio real';
  end if;
  if has_function_privilege('anon', 'public.anotar_respuesta_aviso(uuid, uuid, text, date, int, text)', 'execute') then
    raise exception 'Verificación: anotar_respuesta_aviso no puede ser ejecutable por anon';
  end if;
end $v$;
