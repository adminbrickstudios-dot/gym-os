-- Vuelta grande · ítem 11 · Planes y precios: "Algo especial" para un socio, y planes privados.
--   · precios_acordados: un precio acordado con un socio por un tiempo (desde y hasta, días del gimnasio). Es un hecho con fecha: se anula,
--     no se borra. El cobro lo lee (privado.beneficio_cuota reemplaza a convenio_vigente en vender y precios_venta): la cuota sale a ese
--     precio, sea cual sea el medio; si no hay acuerdo vigente, rige el convenio como siempre.
--   · Días extra: ya existen (las cortesías, coberturas que lee calcular_acceso). La ficha las junta en "Algo especial".
--   · Plan privado (planes.privado + planes_socios): un plan que solo pueden tener los socios elegidos. La base lo exige al asignarlo y al
--     cobrarlo (triggers), y Vender no lo ofrece a los demás. Precio por medio de pago: el de siempre (precios_plan).
--   · Todo detrás de la llave "algo_especial" (apagada en los gimnasios reales, prendida en los [demo]).
-- Aditiva. Las funciones que se tocan se editan en su texto vigente (reemplazo con guarda), sin cambiar firmas.

do $g$
begin
  if to_regprocedure('privado.convenio_vigente(uuid, timestamptz)') is null then raise exception 'Guarda: falta convenio_vigente'; end if;
  if to_regprocedure('public.precios_venta(uuid, uuid)') is null then raise exception 'Guarda: falta precios_venta'; end if;
  if to_regprocedure('privado.funcion_activa(uuid, text)') is null then raise exception 'Guarda: faltan las funciones nuevas'; end if;
  if position('conv := privado.convenio_vigente(p_socio_id, p_momento);' in (select string_agg(pg_get_functiondef(p.oid), '') from pg_proc p
       where p.pronamespace = 'privado'::regnamespace and p.proname = 'vender')) = 0
     and position('privado.beneficio_cuota(' in (select string_agg(pg_get_functiondef(p.oid), '') from pg_proc p
       where p.pronamespace = 'privado'::regnamespace and p.proname = 'vender')) = 0 then
    raise exception 'Guarda: privado.vender no lee el convenio como se esperaba';
  end if;
end $g$;

-- ── Precio acordado ────────────────────────────────────────────────
create table if not exists public.precios_acordados (
  id           uuid primary key default gen_random_uuid(),
  gimnasio_id  uuid not null references public.gimnasios(id),
  socio_id     uuid not null,
  monto        numeric(12,2) not null check (monto >= 0),
  desde        timestamptz not null,
  hasta        timestamptz,
  motivo       text check (motivo is null or length(motivo) <= 200),
  creado_por   uuid not null,
  creado_en    timestamptz not null default now(),
  anulado_en   timestamptz,
  anulado_por  uuid,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, socio_id) references public.socios (gimnasio_id, id),
  foreign key (gimnasio_id, creado_por) references public.equipo (gimnasio_id, id),
  foreign key (gimnasio_id, anulado_por) references public.equipo (gimnasio_id, id),
  check (hasta is null or hasta > desde),
  check ((anulado_en is null) = (anulado_por is null))
);
create index if not exists precios_acordados_socio on public.precios_acordados (gimnasio_id, socio_id, desde desc) where anulado_en is null;
select privado.politicas_estandar('public.precios_acordados', array['dueno', 'encargado', 'recepcion'], null);
revoke all on table public.precios_acordados from anon;
revoke insert, update, delete, truncate, references, trigger on public.precios_acordados from authenticated;

-- ── Plan privado ───────────────────────────────────────────────────
alter table public.planes add column if not exists privado boolean not null default false;
create table if not exists public.planes_socios (
  id            uuid primary key default gen_random_uuid(),
  gimnasio_id   uuid not null references public.gimnasios(id),
  plan_id       uuid not null,
  socio_id      uuid not null,
  agregado_en   timestamptz not null default now(),
  agregado_por  uuid not null,
  quitado_en    timestamptz,
  quitado_por   uuid,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, plan_id) references public.planes (gimnasio_id, id),
  foreign key (gimnasio_id, socio_id) references public.socios (gimnasio_id, id),
  foreign key (gimnasio_id, agregado_por) references public.equipo (gimnasio_id, id),
  foreign key (gimnasio_id, quitado_por) references public.equipo (gimnasio_id, id),
  check ((quitado_en is null) = (quitado_por is null))
);
create unique index if not exists planes_socios_uno on public.planes_socios (gimnasio_id, plan_id, socio_id) where quitado_en is null;
select privado.politicas_estandar('public.planes_socios', array['dueno', 'encargado', 'recepcion'], null);
revoke all on table public.planes_socios from anon;
revoke insert, update, delete, truncate, references, trigger on public.planes_socios from authenticated;

-- El plan está al alcance de este socio: no es privado, o el socio está en su lista.
create or replace function privado.plan_al_alcance(p_plan_id uuid, p_socio_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select not pl.privado or exists (select 1 from public.planes_socios ps
                     where ps.plan_id = pl.id and ps.socio_id = p_socio_id and ps.quitado_en is null)
                     from public.planes pl where pl.id = p_plan_id), true)
$$;
revoke all on function privado.plan_al_alcance(uuid, uuid) from public, anon, authenticated;

-- La base lo exige al asignar el plan y al cobrarlo (sea cual sea la pantalla).
create or replace function privado.exigir_plan_privado_suscripcion() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.plan_id is not distinct from old.plan_id then return new; end if;
  if not privado.plan_al_alcance(new.plan_id, new.socio_id) then
    raise exception 'Ese plan es privado: solo lo pueden tener los socios elegidos (Planes → el plan → Para quién).' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function privado.exigir_plan_privado_suscripcion() from public, anon, authenticated;
drop trigger if exists plan_privado on public.suscripciones;
create trigger plan_privado before insert or update of plan_id on public.suscripciones
  for each row execute function privado.exigir_plan_privado_suscripcion();

create or replace function privado.exigir_plan_privado_venta() returns trigger
language plpgsql security definer set search_path = '' as $$
declare so uuid;
begin
  if new.plan_id is null then return new; end if;
  select v.socio_id into so from public.ventas v where v.id = new.venta_id;
  if not privado.plan_al_alcance(new.plan_id, so) then
    raise exception 'Ese plan es privado: solo se les cobra a los socios elegidos.' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function privado.exigir_plan_privado_venta() from public, anon, authenticated;
drop trigger if exists plan_privado on public.venta_items;
create trigger plan_privado before insert on public.venta_items
  for each row execute function privado.exigir_plan_privado_venta();

-- ── Lo que lee el cobro: el acuerdo vigente o, si no hay, el convenio ──
-- Misma forma que convenio_vigente; tipo 'precio' = la cuota sale a ese valor (el descuento es lo que sobra del precio, nunca negativo).
create or replace function privado.beneficio_cuota(p_socio_id uuid, p_momento timestamptz) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select jsonb_build_object('precio_acordado_id', a.id, 'nombre', 'Precio acordado', 'etiqueta', 'Precio acordado', 'tipo', 'precio',
                               'valor', a.monto, 'hasta', a.hasta)
       from public.precios_acordados a
      where a.socio_id = p_socio_id and a.anulado_en is null and a.desde <= p_momento and (a.hasta is null or a.hasta > p_momento)
        and privado.funcion_activa(a.gimnasio_id, 'algo_especial')
      order by a.creado_en desc limit 1),
    privado.convenio_vigente(p_socio_id, p_momento))
$$;
revoke all on function privado.beneficio_cuota(uuid, timestamptz) from public, anon, authenticated;

-- vender: la cuota lee el beneficio (acuerdo o convenio). Tres reemplazos con guarda en su texto vigente.
do $vender$
declare r record; def text;
begin
  for r in select p.oid from pg_proc p where p.pronamespace = 'privado'::regnamespace and p.proname = 'vender' loop
    def := pg_get_functiondef(r.oid);
    if position('privado.beneficio_cuota(' in def) > 0 then continue; end if;
    if position('conv := privado.convenio_vigente(p_socio_id, p_momento);' in def) = 0
       or position('round(case when conv ->> ''tipo'' = ''porcentaje'' then' in def) = 0
       or position('''Convenio '' || (conv ->> ''nombre'')' in def) = 0 then
      raise exception 'Guarda: privado.vender cambió y no se puede editar con seguridad';
    end if;
    def := replace(def, 'conv := privado.convenio_vigente(p_socio_id, p_momento);', 'conv := privado.beneficio_cuota(p_socio_id, p_momento);');
    def := replace(def, 'round(case when conv ->> ''tipo'' = ''porcentaje'' then',
                        'round(case when conv ->> ''tipo'' = ''precio'' then greatest(precio - (conv ->> ''valor'')::numeric, 0) when conv ->> ''tipo'' = ''porcentaje'' then');
    def := replace(def, '''Convenio '' || (conv ->> ''nombre'')', 'coalesce(conv ->> ''etiqueta'', ''Convenio '' || (conv ->> ''nombre''))');
    execute def;
  end loop;
end $vender$;

-- precios_venta: muestra el beneficio (Cobrar lo dibuja como línea aparte) y no ofrece pases ni packs privados a otros socios.
do $pv$
declare def text := pg_get_functiondef('public.precios_venta(uuid, uuid)'::regprocedure);
begin
  if position('privado.beneficio_cuota(' in def) = 0 then
    if position('privado.convenio_vigente(p_socio_id, now())' in def) = 0
       or position('where p.gimnasio_id = g and p.activo and p.tipo = ''pase_diario''' in def) = 0
       or position('where p.gimnasio_id = g and p.activo and p.tipo = ''pack''' in def) = 0 then
      raise exception 'Guarda: precios_venta cambió y no se puede editar con seguridad';
    end if;
    def := replace(def, 'privado.convenio_vigente(p_socio_id, now())', 'privado.beneficio_cuota(p_socio_id, now())');
    def := replace(def, 'where p.gimnasio_id = g and p.activo and p.tipo = ''pase_diario''', 'where p.gimnasio_id = g and p.activo and p.tipo = ''pase_diario'' and privado.plan_al_alcance(p.id, p_socio_id)');
    def := replace(def, 'where p.gimnasio_id = g and p.activo and p.tipo = ''pack''', 'where p.gimnasio_id = g and p.activo and p.tipo = ''pack'' and privado.plan_al_alcance(p.id, p_socio_id)');
    execute def;
  end if;
end $pv$;

-- ── Lo que usa la ficha ────────────────────────────────────────────
-- Dueño y encargado acuerdan un precio (es plata). Días del gimnasio: desde el día `desde` hasta el final del día `hasta` (o sin fin).
create or replace function public.dar_precio_acordado(p_socio_id uuid, p_monto numeric, p_desde date, p_hasta date default null, p_motivo text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare so public.socios; eid uuid; zona text; d timestamptz; h timestamptz; nid uuid; m text := nullif(trim(coalesce(p_motivo, '')), '');
begin
  select * into so from public.socios where id = p_socio_id;
  if not found then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(so.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(so.gimnasio_id, 'algo_especial');
  if p_monto is null or p_monto < 0 then raise exception 'El precio no puede ser negativo' using errcode = '22023'; end if;
  if p_desde is null then raise exception 'Elegí desde cuándo' using errcode = '22023'; end if;
  if p_hasta is not null and p_hasta < p_desde then raise exception 'El hasta es antes del desde' using errcode = '22023'; end if;
  if length(m) > 200 then raise exception 'El motivo: hasta 200 letras' using errcode = '22023'; end if;
  select zona_horaria into zona from public.gimnasios where id = so.gimnasio_id;
  d := privado.medianoche(p_desde, zona);
  h := case when p_hasta is not null then privado.medianoche(p_hasta + 1, zona) end;
  insert into public.precios_acordados (gimnasio_id, socio_id, monto, desde, hasta, motivo, creado_por)
  values (so.gimnasio_id, so.id, round(p_monto, 2), d, h, m, eid) returning id into nid;
  return jsonb_build_object('id', nid, 'monto', round(p_monto, 2), 'desde', d, 'hasta', h);
end $$;
revoke all on function public.dar_precio_acordado(uuid, numeric, date, date, text) from public, anon, authenticated;
grant execute on function public.dar_precio_acordado(uuid, numeric, date, date, text) to authenticated, service_role;

create or replace function public.anular_precio_acordado(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.precios_acordados; eid uuid; n int;
begin
  select * into a from public.precios_acordados where id = p_id for update;
  if not found then raise exception 'Sin permiso o acuerdo inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(a.gimnasio_id, array['dueno', 'encargado']);
  if a.anulado_en is not null then raise exception 'Ya estaba anulado' using errcode = '22023'; end if;
  update public.precios_acordados set anulado_en = now(), anulado_por = eid where id = p_id and anulado_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo anular'; end if;
end $$;
revoke all on function public.anular_precio_acordado(uuid) from public, anon, authenticated;
grant execute on function public.anular_precio_acordado(uuid) to authenticated, service_role;

-- "Algo especial" de un socio: sus acuerdos (vigentes y pasados), las cortesías y los planes privados que tiene a mano.
create or replace function public.algo_especial_socio(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare so public.socios; e public.equipo;
begin
  select * into so from public.socios where id = p_socio_id;
  if not found then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  e := privado.exigir_equipo(so.gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  return jsonb_build_object(
    'activa', privado.funcion_activa(so.gimnasio_id, 'algo_especial'),
    'puede', e.rol in ('dueno', 'encargado'),
    'vigente', privado.beneficio_cuota(so.id, now()),
    'acuerdos', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'monto', a.monto, 'desde', a.desde, 'hasta', a.hasta, 'motivo', a.motivo,
                                   'anulado', a.anulado_en is not null, 'quien', q.nombre, 'creado_en', a.creado_en) order by a.creado_en desc)
                            from public.precios_acordados a left join public.equipo q on q.id = a.creado_por where a.socio_id = so.id), '[]'::jsonb),
    'planes_privados', coalesce((select jsonb_agg(jsonb_build_object('plan_id', pl.id, 'nombre', pl.nombre) order by pl.nombre)
                                   from public.planes_socios ps join public.planes pl on pl.id = ps.plan_id
                                  where ps.socio_id = so.id and ps.quitado_en is null and pl.activo), '[]'::jsonb));
end $$;
revoke all on function public.algo_especial_socio(uuid) from public, anon, authenticated;
grant execute on function public.algo_especial_socio(uuid) to authenticated, service_role;

-- El dueño marca un plan como privado y elige para quién. La lista se reemplaza: los que salen quedan con quitado_en (no se borran).
create or replace function public.guardar_plan_privado(p_plan_id uuid, p_privado boolean, p_socios uuid[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare pl public.planes; eid uuid; n int;
begin
  select * into pl from public.planes where id = p_plan_id for update;
  if not found then raise exception 'Sin permiso o plan inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(pl.gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(pl.gimnasio_id, 'algo_especial');
  if p_privado is null then raise exception 'Elegí si el plan es privado' using errcode = '22023'; end if;
  if exists (select 1 from unnest(coalesce(p_socios, '{}')) s where not exists (select 1 from public.socios x where x.id = s and x.gimnasio_id = pl.gimnasio_id)) then
    raise exception 'Hay socios que no son de este gimnasio' using errcode = '42501';
  end if;
  update public.planes set privado = p_privado, visible_en_landing = case when p_privado then false else visible_en_landing end,
         actualizado_en = now(), actualizado_por = eid where id = pl.id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar el plan'; end if;
  update public.planes_socios set quitado_en = now(), quitado_por = eid
   where plan_id = pl.id and quitado_en is null and not (socio_id = any (coalesce(p_socios, '{}')));
  insert into public.planes_socios (gimnasio_id, plan_id, socio_id, agregado_por)
  select pl.gimnasio_id, pl.id, s, eid from unnest(coalesce(p_socios, '{}')) s
  on conflict (gimnasio_id, plan_id, socio_id) where quitado_en is null do nothing;
  return jsonb_build_object('plan_id', pl.id, 'privado', p_privado,
    'socios', (select count(*) from public.planes_socios where plan_id = pl.id and quitado_en is null));
end $$;
revoke all on function public.guardar_plan_privado(uuid, boolean, uuid[]) from public, anon, authenticated;
grant execute on function public.guardar_plan_privado(uuid, boolean, uuid[]) to authenticated, service_role;

create or replace function public.plan_privado(p_plan_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare pl public.planes;
begin
  select * into pl from public.planes where id = p_plan_id;
  if not found then raise exception 'Sin permiso o plan inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(pl.gimnasio_id, array['dueno', 'encargado']);
  return jsonb_build_object('plan_id', pl.id, 'privado', pl.privado, 'activa', privado.funcion_activa(pl.gimnasio_id, 'algo_especial'),
    'socios', coalesce((select jsonb_agg(jsonb_build_object('socio_id', s.id, 'nombre', trim(s.nombre || ' ' || s.apellido)) order by s.nombre, s.apellido)
                          from public.planes_socios ps join public.socios s on s.id = ps.socio_id where ps.plan_id = pl.id and ps.quitado_en is null), '[]'::jsonb));
end $$;
revoke all on function public.plan_privado(uuid) from public, anon, authenticated;
grant execute on function public.plan_privado(uuid) to authenticated, service_role;

-- Planes → "Planes privados": todos los planes activos con su lista, y el socio que llega desde su ficha ("Plan a medida").
create or replace function public.planes_privados(p_gimnasio_id uuid, p_socio_id uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  if p_socio_id is not null and not exists (select 1 from public.socios where id = p_socio_id and gimnasio_id = p_gimnasio_id) then
    raise exception 'Sin permiso o socio inexistente' using errcode = '42501';
  end if;
  return jsonb_build_object('activa', privado.funcion_activa(p_gimnasio_id, 'algo_especial'),
    'socio', (select jsonb_build_object('socio_id', s.id, 'nombre', trim(s.nombre || ' ' || s.apellido)) from public.socios s where s.id = p_socio_id),
    'planes', coalesce((select jsonb_agg(jsonb_build_object('plan_id', pl.id, 'nombre', pl.nombre, 'tipo', pl.tipo, 'privado', pl.privado,
                 'socios', coalesce((select jsonb_agg(jsonb_build_object('socio_id', s.id, 'nombre', trim(s.nombre || ' ' || s.apellido)) order by s.nombre, s.apellido)
                                      from public.planes_socios ps join public.socios s on s.id = ps.socio_id where ps.plan_id = pl.id and ps.quitado_en is null), '[]'::jsonb))
                 order by pl.privado desc, pl.orden, pl.nombre)
                 from public.planes pl where pl.gimnasio_id = p_gimnasio_id and pl.activo), '[]'::jsonb));
end $$;
revoke all on function public.planes_privados(uuid, uuid) from public, anon, authenticated;
grant execute on function public.planes_privados(uuid, uuid) to authenticated, service_role;

-- ── La llave, en el catálogo, prendida en los [demo] ───────────────
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''algo_especial''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''algo_especial'', ''titulo'', ''Algo especial para un socio'', ''plata'', true,\n'
      || E'      ''explicacion'', ''En la ficha, un precio acordado por un tiempo, días extra o un plan a medida; y planes privados que solo pueden tener los socios que elegís. El cobro aplica el precio acordado solo.'',\n'
      || E'      ''novedad'', ''Ahora podés acordar un precio con un socio por un tiempo, darle días extra y armarle un plan privado, desde su ficha.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;
insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'algo_especial', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- Lecturas al lote (la ficha en un viaje).
do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''algo_especial_socio''' in def) = 0 then
    if position('''permisos_mensajes'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261202110000)'; end if;
    def := replace(def, '''permisos_mensajes'']', '''permisos_mensajes'',''algo_especial_socio'',''plan_privado'',''convenio_socio'',''planes_privados'']');
    execute def;
  end if;
end $lote$;

-- ── Verificación ───────────────────────────────────────────────────
do $v$
declare f text;
begin
  foreach f in array array['public.dar_precio_acordado(uuid, numeric, date, date, text)', 'public.anular_precio_acordado(uuid)', 'public.algo_especial_socio(uuid)',
                           'public.guardar_plan_privado(uuid, boolean, uuid[])', 'public.plan_privado(uuid)', 'public.planes_privados(uuid, uuid)', 'privado.beneficio_cuota(uuid, timestamptz)',
                           'privado.plan_al_alcance(uuid, uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if has_function_privilege('authenticated', 'privado.beneficio_cuota(uuid, timestamptz)', 'execute') then raise exception 'Verificación: beneficio_cuota expuesto'; end if;
  if position('privado.beneficio_cuota(' in (select string_agg(pg_get_functiondef(p.oid), '') from pg_proc p where p.pronamespace = 'privado'::regnamespace and p.proname = 'vender')) = 0 then
    raise exception 'Verificación: vender no lee el precio acordado';
  end if;
  if position('privado.beneficio_cuota(' in pg_get_functiondef('public.precios_venta(uuid, uuid)'::regprocedure)) = 0 then raise exception 'Verificación: precios_venta no muestra el acuerdo'; end if;
  if not exists (select 1 from jsonb_array_elements(privado.funciones_nuevas_catalogo()) c where c ->> 'clave' = 'algo_especial') then raise exception 'Verificación: falta la llave en el catálogo'; end if;
  if not (select relrowsecurity from pg_class where oid = 'public.precios_acordados'::regclass) or not (select relrowsecurity from pg_class where oid = 'public.planes_socios'::regclass) then
    raise exception 'Verificación: RLS apagada';
  end if;
end $v$;
