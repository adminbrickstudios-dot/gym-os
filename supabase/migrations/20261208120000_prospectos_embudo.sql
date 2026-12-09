-- Vuelta 2 (8/12) · Prospectos: el embudo sale de hechos.
--   prospectos_eventos   llegó, contactado, respondió, vino, socio, no le interesa (con motivo). El estado actual se calcula de acá.
--   prospectos.estado    queda como espejo (expandir y contraer): lo siguen leyendo las pantallas de hoy; chequeos verifica espejo = calculado.
--   origen               página, Instagram, Facebook, anuncio (con campaña), referido (de quién), recepción, WhatsApp, otro; utm y "¿cómo nos conociste?".
--   llave                prospectos_embudo: prendida en los [demo], apagada en los gimnasios reales.

do $g$ begin
  if to_regprocedure('public.prospectos_panel(uuid)') is null or to_regprocedure('privado.funcion_activa(uuid, text)') is null
     or to_regprocedure('privado.exigir_funcion(uuid, text)') is null or to_regprocedure('privado.para_hacer_hoy_con(uuid, jsonb)') is null
     or to_regprocedure('privado.funciones_nuevas_catalogo()') is null then
    raise exception 'Guarda: faltan las funciones de prospectos, de llaves o Para hacer hoy';
  end if;
end $g$;

-- ── La llave ─────────────────────────────────────────────────────────
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''prospectos_embudo''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''prospectos_embudo'', ''titulo'', ''Interesados: de dónde llegan y cuántos se anotan'', ''plata'', false,\n'
      || E'      ''explicacion'', ''En Interesados: cuántos llegaron, con cuántos hablaron, cuántos vinieron y cuántos se hicieron socios, de dónde vino cada uno, por qué no vinieron y a quién escribirle hoy. La página pregunta “¿Cómo nos conociste?”.'',\n'
      || E'      ''novedad'', ''Interesados muestra cuántos llegaron, cuántos vinieron y cuántos se hicieron socios, de dónde vino cada uno y a quién escribirle hoy.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'prospectos_embudo', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- ── Origen ───────────────────────────────────────────────────────────
alter table public.prospectos
  add column if not exists campana        text check (campana is null or length(campana) <= 80),
  add column if not exists utm_source     text check (utm_source is null or length(utm_source) <= 80),
  add column if not exists utm_campaign   text check (utm_campaign is null or length(utm_campaign) <= 80),
  add column if not exists como_conociste text check (como_conociste is null or como_conociste in ('instagram', 'facebook', 'anuncio', 'amigo', 'whatsapp', 'otro'));
alter table public.prospectos drop constraint if exists prospectos_origen_check;
alter table public.prospectos add constraint prospectos_origen_check
  check (origen in ('pagina', 'instagram', 'facebook', 'anuncio', 'referido', 'recepcion', 'whatsapp', 'otro'));

-- ── Los hechos ───────────────────────────────────────────────────────
create table if not exists public.prospectos_eventos (
  id           uuid primary key default gen_random_uuid(),
  orden        bigint generated always as identity,           -- desempata dos hechos del mismo instante
  gimnasio_id  uuid not null references public.gimnasios(id),
  prospecto_id uuid not null,
  tipo         text not null check (tipo in ('llego', 'contactado', 'respondio', 'vino', 'socio', 'no_interesa')),
  -- Lista cerrada: no se escribe texto libre para no guardar datos de salud.
  motivo       text check (motivo is null or motivo in ('precio', 'horarios', 'lejos', 'otro_gimnasio', 'no_contesta', 'otro')),
  momento      timestamptz not null default now(),
  avanza       boolean not null default true,                 -- false: un seguimiento que no cambia en qué paso está
  estimado     boolean not null default false,                -- cargado desde el estado viejo: la fecha es la del último cambio
  creado_por   uuid,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, prospecto_id) references public.prospectos (gimnasio_id, id) on delete cascade,
  foreign key (gimnasio_id, creado_por) references public.equipo (gimnasio_id, id)
);
create index if not exists prospectos_eventos_por_prospecto on public.prospectos_eventos (prospecto_id, momento desc, orden desc);
create index if not exists prospectos_eventos_por_fecha on public.prospectos_eventos (gimnasio_id, tipo, momento);
select privado.politicas_estandar('public.prospectos_eventos', array['dueno', 'encargado', 'recepcion'], null, false);
revoke all on table public.prospectos_eventos from anon;
revoke insert, update, delete, truncate, references, trigger on public.prospectos_eventos from authenticated;

-- El paso en el que está: socio no se deshace; si no, el último hecho que avanza.
create or replace function privado.prospecto_estado(p_prospecto_id uuid) returns text
language sql stable set search_path = '' as $$
  select case when exists (select 1 from public.prospectos_eventos e where e.prospecto_id = p_prospecto_id and e.tipo = 'socio') then 'socio'
    else coalesce((select case e.tipo when 'llego' then 'nuevo' when 'contactado' then 'contactado' when 'respondio' then 'contactado'
                                      when 'vino' then 'vino' else 'no' end
                     from public.prospectos_eventos e where e.prospecto_id = p_prospecto_id and e.avanza
                    order by e.momento desc, e.orden desc limit 1), 'nuevo') end
$$;
revoke all on function privado.prospecto_estado(uuid) from public, anon, authenticated;

-- Lo que ya había: llegó cuando se cargó; el paso de hoy, con la fecha del último cambio (marcado como estimado).
insert into public.prospectos_eventos (gimnasio_id, prospecto_id, tipo, momento, estimado)
select p.gimnasio_id, p.id, x.tipo, x.momento, x.estimado
  from public.prospectos p
  cross join lateral (values
    (1, 'llego', p.creado_en, false),
    (2, case p.estado when 'contactado' then 'contactado' when 'vino' then 'vino' when 'socio' then 'socio' when 'no' then 'no_interesa' end,
        greatest(p.actualizado_en, p.creado_en), true)) x(n, tipo, momento, estimado)
 where x.tipo is not null and not exists (select 1 from public.prospectos_eventos e where e.prospecto_id = p.id)
 order by p.creado_en, x.n;

-- Las funciones de antes (página, mostrador, prueba gratis, invitado, alta) siguen escribiendo prospectos: cada cambio deja su hecho.
create or replace function privado.prospecto_anota_hecho() returns trigger
language plpgsql security definer set search_path = '' as $$
declare eid uuid;
begin
  if coalesce(current_setting('privado.espejo_prospecto', true), '') = 'si' then return new; end if;
  if tg_op = 'UPDATE' and new.estado is not distinct from old.estado then return new; end if;
  select e.id into eid from public.equipo e where e.gimnasio_id = new.gimnasio_id and e.usuario_id = (select auth.uid()) limit 1;
  if tg_op = 'INSERT' then
    insert into public.prospectos_eventos (gimnasio_id, prospecto_id, tipo, momento, creado_por)
    values (new.gimnasio_id, new.id, 'llego', new.creado_en, eid);
    if new.estado = 'nuevo' then return new; end if;
  end if;
  insert into public.prospectos_eventos (gimnasio_id, prospecto_id, tipo, creado_por)
  values (new.gimnasio_id, new.id, case new.estado when 'nuevo' then 'llego' when 'no' then 'no_interesa' else new.estado end, eid);
  return new;
end $$;
revoke all on function privado.prospecto_anota_hecho() from public, anon, authenticated;
drop trigger if exists prospecto_anota_hecho on public.prospectos;
create trigger prospecto_anota_hecho after insert or update of estado on public.prospectos
  for each row execute function privado.prospecto_anota_hecho();

-- ── Anotar un paso (las pantallas nuevas) ────────────────────────────
create or replace function public.anotar_prospecto(p_gimnasio_id uuid, p_prospecto_id uuid, p_paso text, p_motivo text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; actual text; tipo_nuevo text; avanza_nuevo boolean := true;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'prospectos_embudo');
  if p_paso is null or p_paso not in ('contactado', 'respondio', 'vino', 'no_interesa', 'volver') then raise exception 'Paso inválido'; end if;
  if p_paso = 'no_interesa' and coalesce(p_motivo, '') not in ('precio', 'horarios', 'lejos', 'otro_gimnasio', 'no_contesta', 'otro') then
    raise exception 'Elegí por qué no le interesa.' using errcode = '22023';
  end if;
  -- Con la fila tomada, dos toques a la vez anotan uno solo.
  perform 1 from public.prospectos p where p.gimnasio_id = p_gimnasio_id and p.id = p_prospecto_id for update;
  if not found then raise exception 'No se encontró ese interesado.'; end if;
  actual := privado.prospecto_estado(p_prospecto_id);
  if actual = 'socio' then raise exception 'Ya es socio.'; end if;
  tipo_nuevo := case when p_paso = 'volver' then 'llego' else p_paso end;
  if exists (select 1 from public.prospectos_eventos x where x.prospecto_id = p_prospecto_id and x.tipo = tipo_nuevo
              and x.momento > now() - interval '1 minute'
              and not exists (select 1 from public.prospectos_eventos y where y.prospecto_id = p_prospecto_id and y.orden > x.orden)) then
    return actual;
  end if;
  -- Escribirle a quien ya vino es un seguimiento: no lo devuelve a "contactado".
  if actual = 'vino' and p_paso in ('contactado', 'respondio') then avanza_nuevo := false; end if;
  insert into public.prospectos_eventos (gimnasio_id, prospecto_id, tipo, motivo, avanza, creado_por)
  values (p_gimnasio_id, p_prospecto_id, tipo_nuevo, case when p_paso = 'no_interesa' then p_motivo end, avanza_nuevo, e.id);
  actual := privado.prospecto_estado(p_prospecto_id);
  perform set_config('privado.espejo_prospecto', 'si', true);
  update public.prospectos p set estado = actual, actualizado_en = now() where p.gimnasio_id = p_gimnasio_id and p.id = p_prospecto_id;
  perform set_config('privado.espejo_prospecto', '', true);
  return actual;
end $$;
revoke all on function public.anotar_prospecto(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.anotar_prospecto(uuid, uuid, text, text) to authenticated, service_role;

-- A quién escribirle hoy: los nuevos sin contactar, y los que vinieron a probar hace 2 días o más y no se anotaron ni se los volvió a escribir.
create or replace function privado.prospecto_escribir_hoy(p_prospecto_id uuid, p_estado text, p_momento timestamptz, p_zona text) returns text
language sql stable set search_path = '' as $$
  select case
    when p_estado = 'nuevo' then 'Todavía no le escribieron'
    when p_estado = 'vino' then (
      select 'Vino a probar y no se anotó' from public.prospectos_eventos v
       where v.prospecto_id = p_prospecto_id and v.tipo = 'vino'
         and privado.dia_local(v.momento, p_zona) <= privado.dia_local(p_momento, p_zona) - 2
         and not exists (select 1 from public.prospectos_eventos c where c.prospecto_id = p_prospecto_id and c.tipo in ('contactado', 'respondio')
                          and privado.dia_local(c.momento, p_zona) >= privado.dia_local(v.momento, p_zona) + 2)
       order by v.momento desc limit 1) end
$$;
revoke all on function privado.prospecto_escribir_hoy(uuid, text, timestamptz, text) from public, anon, authenticated;

-- ── La lista ─────────────────────────────────────────────────────────
-- Sin la llave: exactamente lo de antes. Con la llave: suma campaña, motivo, escribir_hoy y el WhatsApp según el paso.
create or replace function public.prospectos_panel(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare plantilla text; gim text; zona text; embudo boolean;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  select g.nombre, g.zona_horaria into gim, zona from public.gimnasios g where g.id = p_gimnasio_id;
  embudo := privado.funcion_activa(p_gimnasio_id, 'prospectos_embudo');
  select coalesce(p.texto, (select m ->> 'original' from jsonb_array_elements(privado.mensajes_catalogo()) m where m ->> 'clave' = 'prospecto'))
    into plantilla from public.plantillas_mensaje p where p.gimnasio_id = p_gimnasio_id and p.clave = 'prospecto';
  if plantilla is null then
    select m ->> 'original' into plantilla from jsonb_array_elements(privado.mensajes_catalogo()) m where m ->> 'clave' = 'prospecto';
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'id', p.id, 'nombre', p.nombre, 'telefono', p.telefono, 'dni', p.dni, 'interes', p.interes, 'origen', p.origen, 'estado', x.estado,
      'nota', p.nota, 'socio_id', p.socio_id, 'creado_en', p.creado_en, 'actualizado_en', p.actualizado_en,
      'referido_por', (select trim(r.nombre || ' ' || r.apellido) from public.socios r where r.id = p.referido_por), 'referido_por_id', p.referido_por,
      'mensaje', privado.armar_mensaje(
        case when not embudo or x.estado = 'nuevo' then plantilla
             when x.estado = 'contactado' then 'Hola {nombre}! ¿Querés venir a probar una clase en {gimnasio} esta semana? Decime qué día te queda bien.'
             when x.estado = 'vino' then 'Hola {nombre}! ¿Cómo te fue en {gimnasio}? Si querés anotarte, contame y te paso los planes.'
             else 'Hola {nombre}! Te escribimos de {gimnasio}. Si más adelante querés volver a probar, acá estamos.' end,
        jsonb_build_object('nombre', split_part(p.nombre, ' ', 1), 'gimnasio', gim)))
      || case when embudo then jsonb_build_object('campana', p.campana,
           'motivo', case when x.estado = 'no' then (select v.motivo from public.prospectos_eventos v where v.prospecto_id = p.id and v.tipo = 'no_interesa' order by v.orden desc limit 1) end,
           'escribir_hoy', privado.prospecto_escribir_hoy(p.id, x.estado, now(), zona)) else '{}'::jsonb end
      order by (x.estado = 'nuevo') desc, p.creado_en desc), '[]')
    from public.prospectos p cross join lateral (select privado.prospecto_estado(p.id) as estado) x
   where p.gimnasio_id = p_gimnasio_id);
end $$;

-- ── Los números ──────────────────────────────────────────────────────
-- De los que llegaron entre p_desde y p_hasta (días del gimnasio, los dos incluidos): hasta dónde llegó cada uno.
create or replace function public.prospectos_embudo(p_gimnasio_id uuid, p_desde date, p_hasta date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare zona text; r jsonb;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'prospectos_embudo');
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta - p_desde > 366 then raise exception 'Elegí un período de hasta un año.' using errcode = '22023'; end if;
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  with llegadas as (
    select e.prospecto_id, min(e.momento) as llego from public.prospectos_eventos e
     where e.gimnasio_id = p_gimnasio_id and e.tipo = 'llego' group by e.prospecto_id),
  gente as materialized (
    select p.id, p.origen, p.campana, l.llego, privado.prospecto_estado(p.id) as estado,
           bool_or(e.tipo in ('contactado', 'respondio', 'vino', 'socio')) as hablamos,
           bool_or(e.tipo in ('vino', 'socio')) as vino,
           bool_or(e.tipo = 'socio') as socio,
           bool_or(e.estimado) as estimado,
           min(e.momento) filter (where e.tipo in ('contactado', 'respondio') and not e.estimado) as contestado
      from llegadas l
      join public.prospectos p on p.id = l.prospecto_id
      join public.prospectos_eventos e on e.prospecto_id = p.id
     where l.llego >= privado.medianoche(p_desde, zona) and l.llego < privado.medianoche(p_hasta + 1, zona)
     group by p.id, p.origen, p.campana, l.llego)
  select jsonb_build_object(
    'desde', p_desde, 'hasta', p_hasta,
    'llegaron', (select count(*) from gente),
    'hablamos', (select count(*) from gente where hablamos),
    'vinieron', (select count(*) from gente where vino),
    'socios',   (select count(*) from gente where socio),
    'por_origen', coalesce((select jsonb_agg(jsonb_build_object('origen', o.origen, 'campana', o.campana, 'llegaron', o.n, 'socios', o.s) order by o.n desc, o.origen, o.campana)
                              from (select origen, campana, count(*) n, count(*) filter (where socio) s from gente group by origen, campana) o), '[]'::jsonb),
    'no_vinieron', coalesce((select jsonb_agg(jsonb_build_object('motivo', m.motivo, 'cantidad', m.n) order by m.n desc, m.motivo)
        from (select case when g.estado = 'no' then coalesce((select v.motivo from public.prospectos_eventos v where v.prospecto_id = g.id and v.tipo = 'no_interesa' order by v.orden desc limit 1), 'sin_motivo')
                          when g.hablamos then 'pendiente' else 'sin_contestar' end as motivo, count(*) n
                from gente g where not g.vino group by 1) m), '[]'::jsonb),
    -- Cuánto tardan en contestarles: no cuenta a quien se anotó en el mostrador (ya lo atendieron) ni lo cargado del historial.
    'respuesta', (select jsonb_build_object(
          'horas_mediana', round((percentile_cont(0.5) within group (order by extract(epoch from (contestado - llego)) / 3600.0) filter (where contestado is not null))::numeric, 1),
          'medidos', count(*) filter (where contestado is not null),
          'sin_contestar', count(*) filter (where not hablamos))
        from gente where origen <> 'recepcion')) into r;
  return r;
end $$;
revoke all on function public.prospectos_embudo(uuid, date, date) from public, anon, authenticated;
grant execute on function public.prospectos_embudo(uuid, date, date) to authenticated, service_role;

-- ── Cargar uno en el mostrador: más orígenes, campaña y quién lo recomendó ──
drop function if exists public.crear_prospecto(uuid, text, text, text, text, text);
create or replace function public.crear_prospecto(p_gimnasio_id uuid, p_nombre text, p_telefono text, p_interes text default null, p_origen text default 'recepcion',
                                                  p_dni text default null, p_campana text default null, p_referido_por uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare tel text; v_dni text; v_id uuid; v_campana text := nullif(trim(coalesce(p_campana, '')), '');
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  if length(trim(coalesce(p_nombre, ''))) = 0 then raise exception 'Escribí el nombre.'; end if;
  if p_origen is null or p_origen not in ('recepcion', 'referido', 'instagram', 'facebook', 'anuncio', 'whatsapp', 'otro', 'pagina') then raise exception 'Origen inválido'; end if;
  if length(v_campana) > 80 then raise exception 'La campaña: hasta 80 letras.'; end if;
  if p_referido_por is not null and not exists (select 1 from public.socios s where s.gimnasio_id = p_gimnasio_id and s.id = p_referido_por) then
    raise exception 'Quien lo recomendó no es de este gimnasio.';
  end if;
  tel := privado.telefono_normalizado(p_telefono, 'WhatsApp');
  if tel is null then raise exception 'WhatsApp: escribilo con característica, por ejemplo 387 555 1234.'; end if;
  v_dni := nullif(regexp_replace(coalesce(p_dni, ''), '\D', '', 'g'), '');
  if v_dni is not null and v_dni !~ '^[0-9]{6,12}$' then raise exception 'DNI: tiene que tener entre 6 y 12 números.'; end if;
  if exists (select 1 from public.prospectos p where p.gimnasio_id = p_gimnasio_id and p.telefono = tel) then
    raise exception 'Ya hay un prospecto con ese WhatsApp.';
  end if;
  if v_dni is not null and exists (select 1 from public.prospectos p where p.gimnasio_id = p_gimnasio_id and p.dni = v_dni) then
    raise exception 'Ya hay un interesado con ese DNI.';
  end if;
  insert into public.prospectos (gimnasio_id, nombre, telefono, interes, origen, dni, campana, referido_por)
  values (p_gimnasio_id, trim(p_nombre), tel, nullif(trim(coalesce(p_interes, '')), ''), p_origen, v_dni,
          case when p_origen = 'anuncio' then v_campana end, case when p_origen = 'referido' then p_referido_por end)
  returning prospectos.id into v_id;
  return v_id;
end $$;
revoke all on function public.crear_prospecto(uuid, text, text, text, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.crear_prospecto(uuid, text, text, text, text, text, text, uuid) to authenticated, service_role;

-- ── La página: guarda utm y "¿Cómo nos conociste?" (las dos formas: pedido y clase gratis) ──
-- Solo con la llave y solo la primera vez. El link de un socio sigue valiendo como "referido".
create or replace function privado.origen_de_pagina(p_prospecto_id uuid, p_utm_source text, p_utm_campaign text, p_como text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_fuente text := nullif(left(lower(trim(coalesce(p_utm_source, ''))), 80), '');
  v_campana text := nullif(left(trim(coalesce(p_utm_campaign, '')), 80), '');
  v_como text := case when p_como in ('instagram', 'facebook', 'anuncio', 'amigo', 'whatsapp', 'otro') then p_como end;
  v_origen text;
begin
  v_origen := case when v_campana is not null then 'anuncio'
                   when v_fuente in ('instagram', 'ig') then 'instagram' when v_fuente in ('facebook', 'fb', 'meta') then 'facebook'
                   when v_fuente in ('whatsapp', 'wa') then 'whatsapp'
                   when v_como = 'amigo' then 'referido' else coalesce(v_como, 'pagina') end;
  update public.prospectos p set utm_source = v_fuente, utm_campaign = v_campana, como_conociste = v_como,
         origen = case when p.origen = 'referido' then p.origen else v_origen end,
         campana = case when p.origen <> 'referido' and v_origen = 'anuncio' then v_campana else p.campana end
   where p.id = p_prospecto_id and p.origen in ('pagina', 'referido') and p.utm_source is null and p.utm_campaign is null and p.como_conociste is null
     and privado.funcion_activa(p.gimnasio_id, 'prospectos_embudo');
end $$;
revoke all on function privado.origen_de_pagina(uuid, text, text, text) from public, anon, authenticated;

do $q$
declare def text; n text; x record;
  args constant text := ', p_utm_source text DEFAULT NULL::text, p_utm_campaign text DEFAULT NULL::text, p_como text DEFAULT NULL::text)
 RETURNS';
begin
  for x in select * from (values
      ('public.quiero_probar(text, text, text, text, text)', 'return jsonb_build_object(''ok'', true, ''repetido''',
       'perform privado.origen_de_pagina((select o.id from public.prospectos o where o.gimnasio_id = g and o.telefono = tel), p_utm_source, p_utm_campaign, p_como);
    '),
      ('public.reservar_prueba_publica(text, uuid, text, text, text)', 'insert into public.pruebas_gratis',
       'perform privado.origen_de_pagina(pid, p_utm_source, p_utm_campaign, p_como);
  ')) t(firma, antes_de, llamada)
  loop
    if to_regprocedure(x.firma) is null then continue; end if;
    def := pg_get_functiondef(to_regprocedure(x.firma));
    n := regexp_replace(def, '\)\s+RETURNS', args);
    n := replace(n, x.antes_de, x.llamada || x.antes_de);
    -- El tope de pedidos por hora cuenta todo lo que no es del mostrador (ahora hay más orígenes de la página).
    n := replace(n, 'p.origen in (''pagina'', ''referido'')', 'p.origen <> ''recepcion''');
    if position('p_como text' in n) = 0 or position('origen_de_pagina' in n) = 0 then raise exception 'Guarda: % no tiene lo que se esperaba', x.firma; end if;
    execute 'drop function ' || x.firma;
    execute n;
  end loop;
end $q$;
revoke all on function public.quiero_probar(text, text, text, text, text, text, text, text) from public;
grant execute on function public.quiero_probar(text, text, text, text, text, text, text, text) to anon, authenticated, service_role;
revoke all on function public.reservar_prueba_publica(text, uuid, text, text, text, text, text, text) from public;
grant execute on function public.reservar_prueba_publica(text, uuid, text, text, text, text, text, text) to anon, authenticated, service_role;

do $m$
declare d text; n text;
begin
  -- La página pública sabe si tiene que preguntar "¿Cómo nos conociste?".
  d := pg_get_functiondef('public.landing_publica(text)'::regprocedure);
  if position('prospectos_embudo' in d) = 0 then
    n := replace(d, '''tiene_terminos'',', '''prospectos_embudo'', privado.funcion_activa(g, ''prospectos_embudo''),
    ''tiene_terminos'',');
    if n = d then raise exception 'Guarda: landing_publica no tiene lo que se esperaba'; end if;
    execute n;
  end if;

  -- Los números van en el mismo viaje que la lista (Interesados no hace un viaje de más).
  d := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''prospectos_embudo''' in d) = 0 then
    n := replace(d, '''prospectos_panel'',', '''prospectos_panel'',''prospectos_embudo'',');
    if n = d then raise exception 'Guarda: lote_lecturas no tiene prospectos_panel'; end if;
    execute n;
  end if;

  -- Para hacer hoy (y el Inicio): a quién escribirle.
  d := pg_get_functiondef('privado.para_hacer_hoy_con(uuid, jsonb)'::regprocedure);
  if position('escribir_interesados' in d) = 0 then
    n := replace(d, 'end loop;
  return salida;', 'end loop;
  if privado.funcion_activa(p_gimnasio_id, ''prospectos_embudo'') and not (''prospectos'' = any (c.secciones_apagadas)) then
    select count(*), string_agg(split_part(p.nombre, '' '', 1), '', '' order by p.creado_en desc) into cant, texto
      from public.prospectos p
     where p.gimnasio_id = p_gimnasio_id and privado.prospecto_escribir_hoy(p.id, privado.prospecto_estado(p.id), now(), zona) is not null;
    if cant > 0 then
      salida := jsonb_build_array(jsonb_build_object(''clave'', ''escribir_interesados'', ''emoji'', ''💬'', ''titulo'', ''Escribirles a los interesados'',
        ''texto'', ''Escribirle hoy a '' || cant || case when cant = 1 then '' interesado: '' else '' interesados: '' end
                 || array_to_string((string_to_array(texto, '', ''))[1:3], '', '') || case when cant > 3 then '' y '' || (cant - 3) || '' más'' else '''' end,
        ''cantidad'', cant, ''href'', ''/prospectos'', ''cobrar'', false)) || salida;
    end if;
  end if;
  return salida;');
    if n = d then raise exception 'Guarda: para_hacer_hoy_con no termina como se esperaba'; end if;
    execute n;
  end if;
end $m$;

do $v$
begin
  if exists (select 1 from public.prospectos p where p.estado <> privado.prospecto_estado(p.id)) then
    raise exception 'Verificación: hay interesados cuyo estado calculado no coincide con el guardado'; end if;
  if exists (select 1 from public.prospectos p where not exists (select 1 from public.prospectos_eventos e where e.prospecto_id = p.id and e.tipo = 'llego')) then
    raise exception 'Verificación: quedó un interesado sin su llegada'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio x join public.gimnasios g on g.id = x.gimnasio_id
              where not g.es_demo and x.clave = 'prospectos_embudo' and x.activa) then
    raise exception 'Verificación: prospectos_embudo quedó prendida en un gimnasio real'; end if;
  if has_function_privilege('anon', 'public.prospectos_embudo(uuid, date, date)', 'execute') then raise exception 'Verificación: el embudo quedó para anon'; end if;
end $v$;
