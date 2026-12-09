-- Vuelta 3 · 4 (8/12) · Las cinco mejoras de "Lo grande, con propuesta" (PASE-1.0), detrás de la llave mejoras_listas.
--   1. el orden de las listas largas queda guardado en equipo.preferencias   2. Interesados: último contacto
--   3. notas del equipo sobre una clase, un turno de caja o un gasto         4. configuracion_alta: qué pide el alta online
--   5. "Cambiar solo esta" clase (clases.reemplaza_a), con las reservas en la misma transacción
do $g$ begin
  if to_regprocedure('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)') is null or to_regprocedure('public.alta_online(text, uuid, jsonb, integer, text)') is null
     or to_regclass('public.turnos_caja') is null or to_regclass('public.gastos') is null or to_regprocedure('privado.exigir_funcion(uuid, text)') is null then
    raise exception 'Guarda: faltan funciones o tablas de base'; end if;
end $g$;

-- ── La llave: prendida en los [demo], apagada en los gimnasios reales ──
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''mejoras_listas''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''mejoras_listas'', ''titulo'', ''Cinco mejoras: orden, notas, campos del alta y cambiar una clase'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Elegís el orden de Socios, Vencen hoy y Retención y queda guardado; Interesados se ordena por último contacto y se exporta; notas del equipo en clases, caja y gastos; elegís qué pide el alta online; y se puede cambiar una sola clase sin tocar la serie.'',\n'
      || E'      ''novedad'', ''Podés ordenar las listas, dejar notas en clases, caja y gastos, elegir qué pide el alta y cambiar una sola clase.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;
insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'mejoras_listas', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;


-- ── 1. El orden de las listas ───────────────────────────────────────
create or replace function public.mi_orden_listas(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare e public.equipo;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'mejoras_listas');
  return coalesce(e.preferencias -> 'orden', '{}'::jsonb);
end $$;
create or replace function public.guardar_orden_lista(p_gimnasio_id uuid, p_lista text, p_orden text) returns void
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; n int;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'mejoras_listas');
  if not coalesce(case p_lista when 'socios' then p_orden in ('nombre', 'vence', 'nuevos') when 'vencen' then p_orden in ('urgencia', 'nombre')
                               when 'retencion' then p_orden in ('urgencia', 'nombre') when 'interesados' then p_orden in ('llegada', 'contacto') end, false) then
    raise exception 'Orden desconocido' using errcode = '22023';
  end if;
  update public.equipo q set preferencias = q.preferencias || jsonb_build_object('orden', coalesce(q.preferencias -> 'orden', '{}'::jsonb) || jsonb_build_object(p_lista, p_orden))
   where q.id = e.id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se guardó el orden'; end if;
end $$;
revoke all on function public.mi_orden_listas(uuid), public.guardar_orden_lista(uuid, text, text) from public, anon, authenticated;
grant execute on function public.mi_orden_listas(uuid), public.guardar_orden_lista(uuid, text, text) to authenticated, service_role;

do $o$
declare d text := pg_get_functiondef('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)'::regprocedure); n text; x record;
begin
  if position('mi_orden' in d) > 0 then return; end if;
  n := d;
  for x in select * from (values
    ('  return query', '  -- El orden que eligió esta persona (sin la llave o sin elegir: por nombre, como siempre).
  mi_orden := case when privado.funcion_activa(p_gimnasio_id, ''mejoras_listas'') then e.preferencias -> ''orden'' ->> ''socios'' end;
  return query'),
    ('order by (s.dado_de_baja_en is not null), s.nombre, s.apellido', 'order by (s.dado_de_baja_en is not null), case when mi_orden = ''vence'' then s.cubierto_hasta end, case when mi_orden = ''nuevos'' then s.creado_en end desc, s.nombre, s.apellido'),
    ('order by c.baja, c.nombre, c.apellido', 'order by c.baja, case when mi_orden = ''vence'' then c.cubierto_hasta end, case when mi_orden = ''nuevos'' then c.creado_en end desc, c.nombre, c.apellido'),
    ('order by s.baja, s.nombre, s.apellido
     limit p_limite', 'order by s.baja, case when mi_orden = ''vence'' then s.cubierto_hasta end, case when mi_orden = ''nuevos'' then s.creado_en end desc, s.nombre, s.apellido
     limit p_limite'),
    ('order by s.baja, s.nombre, s.apellido;', 'order by s.baja, case when mi_orden = ''vence'' then s.cubierto_hasta end, case when mi_orden = ''nuevos'' then s.creado_en end desc, s.nombre, s.apellido;')
  ) t(antes, despues) loop
    if position(x.antes in n) = 0 then raise exception 'Guarda: buscar_socios no tiene "%"', x.antes; end if;
    n := replace(n, x.antes, x.despues);
  end loop;
  n := regexp_replace(n, '\mdeclare\M', 'declare mi_orden text;');
  execute n;
end $o$;

-- ── 2. Interesados: último contacto ─────────────────────────────────
do $p$
declare d text := pg_get_functiondef('public.prospectos_panel(uuid)'::regprocedure); n text;
begin
  if position('ultimo_contacto' in d) = 0 then
    n := replace(d, 'then jsonb_build_object(''campana'', p.campana,', 'then jsonb_build_object(''campana'', p.campana,
           ''ultimo_contacto'', (select max(u.momento) from public.prospectos_eventos u where u.prospecto_id = p.id and u.tipo in (''contactado'', ''respondio'')),');
    if n = d then raise exception 'Guarda: prospectos_panel no tiene lo que se esperaba'; end if;
    execute n;
  end if;
end $p$;

-- ── 3. Notas del equipo (en lo que no es socio) ─────────────────────
create table if not exists public.notas (
  id          uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id),
  sobre       text not null check (sobre in ('clase', 'turno_caja', 'gasto')),
  sobre_id    uuid not null,                       -- según "sobre"; lo valida agregar_nota_sobre
  texto       text not null check (length(trim(texto)) between 1 and 500),
  autor       uuid not null,
  creada_en   timestamptz not null default now(),
  anulada_en  timestamptz,
  anulada_por uuid,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, autor) references public.equipo (gimnasio_id, id),
  foreign key (gimnasio_id, anulada_por) references public.equipo (gimnasio_id, id)
);
create index if not exists notas_sobre on public.notas (gimnasio_id, sobre, sobre_id) where anulada_en is null;
-- Sin lectura directa: quién ve cada nota depende de sobre qué es, y eso lo deciden las funciones.
select privado.politicas_estandar('public.notas', array['dueno'], null, false);
revoke all on table public.notas from anon;
revoke insert, update, delete, truncate, references, trigger on public.notas from authenticated;

-- Quién puede: clase = dueño, encargado, recepción y el profe de esa clase; turno de caja = dueño, encargado y recepción; gasto = dueño y encargado.
create or replace function privado.exigir_nota(p_gimnasio_id uuid, p_sobre text, p_sobre_id uuid) returns public.equipo
language plpgsql stable security definer set search_path = '' as $$
declare e public.equipo;
begin
  e := privado.exigir_equipo(p_gimnasio_id, case p_sobre when 'gasto' then array['dueno', 'encargado'] when 'turno_caja' then array['dueno', 'encargado', 'recepcion']
                                                         else array['dueno', 'encargado', 'recepcion', 'profe'] end);
  perform privado.exigir_funcion(p_gimnasio_id, 'mejoras_listas');
  if p_sobre = 'clase' and exists (select 1 from public.clases c where c.gimnasio_id = p_gimnasio_id and c.id = p_sobre_id and (e.rol <> 'profe' or c.profe_id = e.id)) then return e; end if;
  if p_sobre = 'turno_caja' and exists (select 1 from public.turnos_caja t where t.gimnasio_id = p_gimnasio_id and t.id = p_sobre_id) then return e; end if;
  if p_sobre = 'gasto' and exists (select 1 from public.gastos x where x.gimnasio_id = p_gimnasio_id and x.id = p_sobre_id) then return e; end if;
  raise exception 'Sin permiso para esas notas' using errcode = '42501';
end $$;
revoke all on function privado.exigir_nota(uuid, text, uuid) from public, anon, authenticated;

create or replace function public.notas_de(p_gimnasio_id uuid, p_sobre text, p_sobre_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_nota(p_gimnasio_id, p_sobre, p_sobre_id);
  return (select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'texto', n.texto, 'autor', q.nombre, 'creada_en', n.creada_en) order by n.creada_en), '[]'::jsonb)
            from public.notas n join public.equipo q on q.id = n.autor
           where n.gimnasio_id = p_gimnasio_id and n.sobre = p_sobre and n.sobre_id = p_sobre_id and n.anulada_en is null);
end $$;
create or replace function public.agregar_nota_sobre(p_gimnasio_id uuid, p_sobre text, p_sobre_id uuid, p_texto text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; v uuid;
begin
  e := privado.exigir_nota(p_gimnasio_id, p_sobre, p_sobre_id);
  if length(trim(coalesce(p_texto, ''))) not between 1 and 500 then raise exception 'La nota: de 1 a 500 letras.' using errcode = '22023'; end if;
  insert into public.notas (gimnasio_id, sobre, sobre_id, texto, autor) values (p_gimnasio_id, p_sobre, p_sobre_id, trim(p_texto), e.id) returning id into v;
  return v;
end $$;
create or replace function public.anular_nota_sobre(p_gimnasio_id uuid, p_nota_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare x public.notas; e public.equipo;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe']);
  select * into x from public.notas n where n.gimnasio_id = p_gimnasio_id and n.id = p_nota_id and n.anulada_en is null for update;
  if x.id is null then raise exception 'Esa nota ya no está.' using errcode = 'P0002'; end if;
  e := privado.exigir_nota(p_gimnasio_id, x.sobre, x.sobre_id);
  if x.autor <> e.id and e.rol <> 'dueno' then raise exception 'La saca quien la escribió o el dueño.' using errcode = '42501'; end if;
  update public.notas set anulada_en = now(), anulada_por = e.id where id = x.id;
end $$;
revoke all on function public.notas_de(uuid, text, uuid), public.agregar_nota_sobre(uuid, text, uuid, text), public.anular_nota_sobre(uuid, uuid) from public, anon, authenticated;
grant execute on function public.notas_de(uuid, text, uuid), public.agregar_nota_sobre(uuid, text, uuid, text), public.anular_nota_sobre(uuid, uuid) to authenticated, service_role;

-- ── 4. Qué pide el alta online ──────────────────────────────────────
create table if not exists public.configuracion_alta (
  gimnasio_id     uuid primary key references public.gimnasios(id),
  pide_dni        boolean not null default true,
  pide_nacimiento boolean not null default true,
  pide_mail       boolean not null default true,
  cambiada_en     timestamptz not null default now()
);
select privado.politicas_estandar('public.configuracion_alta', array['dueno', 'encargado'], null, false);
revoke all on table public.configuracion_alta from anon;
revoke insert, update, delete, truncate, references, trigger on public.configuracion_alta from authenticated;

-- Sin la llave (o sin fila) pide todo, como siempre.
create or replace function privado.campos_alta(p_gimnasio_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('dni', c.pide_dni, 'nacimiento', c.pide_nacimiento, 'mail', c.pide_mail) from public.configuracion_alta c
                    where c.gimnasio_id = p_gimnasio_id and privado.funcion_activa(p_gimnasio_id, 'mejoras_listas')),
                  '{"dni": true, "nacimiento": true, "mail": true}'::jsonb)
$$;
revoke all on function privado.campos_alta(uuid) from public, anon, authenticated;

create or replace function public.campos_alta_panel(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'mejoras_listas');
  return privado.campos_alta(p_gimnasio_id);
end $$;
create or replace function public.guardar_campos_alta(p_gimnasio_id uuid, p_dni boolean, p_nacimiento boolean, p_mail boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'mejoras_listas');
  insert into public.configuracion_alta (gimnasio_id, pide_dni, pide_nacimiento, pide_mail)
  values (p_gimnasio_id, coalesce(p_dni, true), coalesce(p_nacimiento, true), coalesce(p_mail, true))
  on conflict (gimnasio_id) do update set pide_dni = excluded.pide_dni, pide_nacimiento = excluded.pide_nacimiento, pide_mail = excluded.pide_mail, cambiada_en = now();
end $$;
revoke all on function public.campos_alta_panel(uuid), public.guardar_campos_alta(uuid, boolean, boolean, boolean) from public, anon, authenticated;
grant execute on function public.campos_alta_panel(uuid), public.guardar_campos_alta(uuid, boolean, boolean, boolean) to authenticated, service_role;

do $a$
declare d text; n text; x record;
begin
  d := pg_get_functiondef('public.alta_online(text, uuid, jsonb, integer, text)'::regprocedure);
  if position('campos_alta' in d) = 0 then
    n := d;
    for x in select * from (values
      ('if v_dni !~ ''^[0-9]{7,8}$'' then', 'if (v_dni <> '''' or (privado.campos_alta(g) ->> ''dni'')::boolean) and v_dni !~ ''^[0-9]{7,8}$'' then'),
      ('if coalesce(p_datos ->> ''fecha_nacimiento'', '''') = '''' then', 'v_dni := nullif(v_dni, '''');
  if coalesce(p_datos ->> ''fecha_nacimiento'', '''') = '''' and (privado.campos_alta(g) ->> ''nacimiento'')::boolean then'),
      ('v_nac := (p_datos ->> ''fecha_nacimiento'')::date;', 'v_nac := nullif(p_datos ->> ''fecha_nacimiento'', '''')::date;'),
      ('v_menor := privado.es_menor(v_nac, hoy);', 'v_menor := privado.es_menor(v_nac, hoy);
  -- Sin fecha de nacimiento, "menor" se pregunta con un sí o no.
  if v_nac is null then
    if coalesce(p_datos ->> ''es_menor'', '''') not in (''si'', ''no'') then raise exception ''Decinos si sos menor de 18.''; end if;
    v_menor := p_datos ->> ''es_menor'' = ''si'';
  end if;')
    ) t(antes, despues) loop
      if position(x.antes in n) = 0 then raise exception 'Guarda: alta_online no tiene "%"', x.antes; end if;
      n := replace(n, x.antes, x.despues);
    end loop;
    execute n;
  end if;
  d := pg_get_functiondef('public.alta_publica(text)'::regprocedure);
  if position('campos_alta' in d) = 0 then
    n := replace(d, '''abierta'', true,', '''abierta'', true, ''campos'', privado.campos_alta(g),');
    if n = d then raise exception 'Guarda: alta_publica no tiene lo que se esperaba'; end if;
    execute n;
  end if;
end $a$;

-- ── 5. Cambiar solo esta clase ──────────────────────────────────────
alter table public.clases add column if not exists reemplaza_a uuid;
do $fk$ begin
  if not exists (select 1 from pg_constraint where conname = 'clases_reemplaza_a_fk') then
    alter table public.clases add constraint clases_reemplaza_a_fk foreign key (gimnasio_id, reemplaza_a) references public.clases (gimnasio_id, id);
  end if;
end $fk$;
create unique index if not exists clases_un_reemplazo on public.clases (gimnasio_id, reemplaza_a) where reemplaza_a is not null;

-- La de antes queda cancelada (así la serie no la vuelve a crear) y la nueva se lleva las reservas, en la misma transacción.
create or replace function public.cambiar_clase(p_clase_id uuid, p_inicio timestamptz, p_minutos int, p_cupo int, p_profe_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c public.clases; nueva uuid; zona text; act text; anotados int;
begin
  select * into c from public.clases where id = p_clase_id;
  if not found then raise exception 'Sin permiso o clase inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(c.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(c.gimnasio_id, 'mejoras_listas');
  select * into c from public.clases where id = p_clase_id for update;
  if c.cancelada_en is not null then raise exception 'Esa clase ya no está (se canceló o ya se cambió).'; end if;
  if c.inicio <= now() then raise exception 'La clase ya empezó: no se puede cambiar.'; end if;
  if p_inicio is null or p_inicio <= now() then raise exception 'Elegí un día y una hora que no hayan pasado.' using errcode = '22023'; end if;
  if p_minutos is null or p_minutos not between 10 and 600 then raise exception 'La duración: de 10 a 600 minutos.' using errcode = '22023'; end if;
  select count(*) into anotados from public.reservas r where r.clase_id = c.id and r.estado = 'confirmada';
  if p_cupo is not null and (p_cupo < 1 or p_cupo > 500) then raise exception 'El cupo: de 1 a 500.' using errcode = '22023'; end if;
  if p_cupo is not null and p_cupo < anotados then raise exception 'Hay % anotados: el cupo no puede ser menor.', anotados; end if;
  if p_profe_id is not null and not exists (select 1 from public.equipo q where q.gimnasio_id = c.gimnasio_id and q.id = p_profe_id) then raise exception 'Ese profe no es de este gimnasio.'; end if;
  insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo, profe_id, wod, wod_en, wod_por, reemplaza_a)
  values (c.gimnasio_id, c.sede_id, c.actividad_id, p_inicio, p_inicio + make_interval(mins => p_minutos), p_cupo, p_profe_id, c.wod, c.wod_en, c.wod_por, c.id)
  returning id into nueva;
  select g.zona_horaria into zona from public.gimnasios g where g.id = c.gimnasio_id;
  select a.nombre into act from public.actividades a where a.id = c.actividad_id;
  if p_inicio <> c.inicio then
    insert into public.avisos_pendientes (gimnasio_id, socio_id, tipo, clase_id, texto)
    select c.gimnasio_id, r.socio_id, 'clase_cancelada', nueva,
           act || ' del ' || privado.fecha_corta(c.inicio, zona) || ' a las ' || to_char(c.inicio at time zone zona, 'HH24:MI')
           || ' pasa al ' || privado.fecha_corta(p_inicio, zona) || ' a las ' || to_char(p_inicio at time zone zona, 'HH24:MI') || '. Tu lugar sigue reservado.'
      from public.reservas r where r.clase_id = c.id and r.estado <> 'cancelada';
  end if;
  update public.reservas set clase_id = nueva where clase_id = c.id and estado <> 'cancelada';
  update public.pruebas_gratis set clase_id = nueva where clase_id = c.id and anulada_en is null;
  update public.clases set cancelada_en = now(), cancelada_motivo = 'Se cambió: mirá la clase nueva' where id = c.id;
  return nueva;
end $$;
revoke all on function public.cambiar_clase(uuid, timestamptz, int, int, uuid) from public, anon, authenticated;
grant execute on function public.cambiar_clase(uuid, timestamptz, int, int, uuid) to authenticated, service_role;

do $l$
declare d text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure); n text;
begin
  if position('''mi_orden_listas''' in d) = 0 then
    n := replace(d, '''prospectos_panel'',', '''prospectos_panel'',''mi_orden_listas'',''notas_de'',''campos_alta_panel'',');
    if n = d then raise exception 'Guarda: lote_lecturas no tiene prospectos_panel'; end if;
    execute n;
  end if;
end $l$;

do $v$
begin
  if position('mi_orden' in pg_get_functiondef('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)'::regprocedure)) = 0 then raise exception 'Verificación: buscar_socios sin orden'; end if;
  if has_function_privilege('anon', 'public.cambiar_clase(uuid, timestamptz, integer, integer, uuid)', 'execute') then raise exception 'Verificación: cambiar_clase quedó para anon'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio x join public.gimnasios g on g.id = x.gimnasio_id
              where not g.es_demo and x.clave = 'mejoras_listas' and x.activa) then raise exception 'Verificación: mejoras_listas prendida en un gimnasio real'; end if;
end $v$;
