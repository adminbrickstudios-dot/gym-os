-- Traé un amigo (19/12, etapa 15 · C8) · cuando el amigo (que entró por el link de un socio) paga su primera cuota, quien lo trajo recibe el beneficio que configuró el
-- gimnasio: días gratis (cortesía) o un cupón de porcentaje de un solo uso. Apagado por defecto. Además, las promos (cupones) pueden tener fecha «desde».
-- Detrás de la llave "trae_amigo": prendida en los [demo], apagada en los reales. Aditiva e idempotente. No toca el cobro: se otorga cuando alguien mira.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.cupones') is null or to_regclass('public.prospectos') is null
     or to_regprocedure('public.validar_cupon(uuid, text)') is null or to_regprocedure('public.guardar_cupon(uuid, text, text, numeric, integer, date, uuid[])') is null then
    raise exception 'Guarda: faltan el catálogo, los cupones o los prospectos';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''trae_amigo''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''trae_amigo'', ''titulo'', ''Traé un amigo: beneficio y promos con fechas'', ''plata'', true,\n'
      || E'      ''explicacion'', ''Cuando el amigo paga su primera cuota, quien lo trajo recibe días gratis o un cupón, según lo que elijas (apagado hasta que lo configures). Las promos pueden tener fecha de inicio.'',\n'
      || E'      ''novedad'', ''Traé un amigo con beneficio y promos con desde y hasta.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'trae_amigo', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

alter table public.cupones add column if not exists desde_en timestamptz;

-- La validación de siempre más la fecha de inicio (los cupones que ya existen no tienen: se comportan igual).
create or replace function public.validar_cupon(p_gimnasio_id uuid, p_codigo text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.cupones; v_cod text := upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g'));
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  select * into c from public.cupones where gimnasio_id = p_gimnasio_id and codigo = v_cod;
  if not found or not c.activo then raise exception 'No hay un cupón % activo.', v_cod using errcode = '22023'; end if;
  if c.desde_en is not null and c.desde_en > now() then raise exception 'El cupón % todavía no empezó.', v_cod using errcode = '22023'; end if;
  if c.vence_en is not null and c.vence_en <= now() then raise exception 'El cupón % ya venció.', v_cod using errcode = '22023'; end if;
  if c.tope_usos is not null and privado.usos_cupon(c.id) >= c.tope_usos then raise exception 'El cupón % ya se usó las % veces que tenía.', v_cod, c.tope_usos using errcode = '22023'; end if;
  return jsonb_build_object('cupon_id', c.id, 'codigo', c.codigo, 'tipo', c.tipo, 'valor', c.valor, 'planes', to_jsonb(coalesce(c.planes, '{}')));
end $$;

create table if not exists public.referido_beneficio_config (
  gimnasio_id uuid primary key references public.gimnasios(id) on delete cascade,
  modo text not null default 'apagado' check (modo in ('apagado', 'dias', 'porcentaje')),
  valor numeric(6,2) not null default 0 check (valor >= 0 and valor <= 100),
  activado_en timestamptz,
  actualizado_en timestamptz not null default now(),
  actualizado_por uuid
);
create table if not exists public.beneficios_referido (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  referente_id uuid not null references public.socios(id),
  amigo_id uuid not null references public.socios(id),
  tipo text not null check (tipo in ('dias', 'porcentaje')),
  valor numeric(6,2) not null,
  cobertura_id uuid references public.coberturas(id),
  cupon_id uuid references public.cupones(id),
  creado_en timestamptz not null default now(),
  unique (gimnasio_id, amigo_id)
);
create index if not exists beneficios_referido_referente on public.beneficios_referido (referente_id, creado_en desc);
alter table public.referido_beneficio_config enable row level security;
alter table public.beneficios_referido enable row level security;
revoke all on table public.referido_beneficio_config, public.beneficios_referido from public, anon, authenticated;
grant all on table public.referido_beneficio_config, public.beneficios_referido to service_role;

-- Otorga lo que falta: amigos con su primera cuota paga (después de que se prendió el beneficio) cuyo referente todavía no cobró. Una vez por amigo (unique).
create or replace function privado.otorgar_beneficios_referido(p_gimnasio_id uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare cfg public.referido_beneficio_config; r record; bid uuid; sus public.suscripciones; futuro timestamptz; v_desde timestamptz; v_hasta timestamptz; zona text; hoy date;
        cid uuid; cup uuid; cod text; dueno uuid; n int := 0; nom text;
begin
  select * into cfg from public.referido_beneficio_config where gimnasio_id = p_gimnasio_id;
  if not found or cfg.modo = 'apagado' or cfg.valor <= 0 then return 0; end if;
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  select e.id into dueno from public.equipo e where e.gimnasio_id = p_gimnasio_id and e.rol = 'dueno' order by e.creado_en limit 1;
  for r in
    select p.referido_por as referente, p.socio_id as amigo, a.nombre as amigo_nombre
      from public.prospectos p join public.socios a on a.id = p.socio_id
      join public.socios rf on rf.id = p.referido_por and rf.dado_de_baja_en is null
     where p.gimnasio_id = p_gimnasio_id and p.referido_por is not null and p.socio_id is not null and p.referido_por <> p.socio_id
       and not exists (select 1 from public.beneficios_referido b where b.gimnasio_id = p_gimnasio_id and b.amigo_id = p.socio_id)
       and exists (select 1 from public.coberturas c join public.venta_items vi on vi.id = c.venta_item_id join public.ventas v on v.id = vi.venta_id
                    where c.socio_id = p.socio_id and c.origen = 'pago' and c.anulada_en is null and v.estado <> 'anulada' and c.creado_en >= cfg.activado_en)
     order by p.creado_en
     for update of p skip locked
  loop
    insert into public.beneficios_referido (gimnasio_id, referente_id, amigo_id, tipo, valor) values (p_gimnasio_id, r.referente, r.amigo, cfg.modo, cfg.valor)
    on conflict (gimnasio_id, amigo_id) do nothing returning id into bid;
    if bid is null then continue; end if;
    nom := r.amigo_nombre;
    if cfg.modo = 'dias' then
      select * into sus from public.suscripciones where socio_id = r.referente and baja_en is null for update;
      if found then
        hoy := privado.dia_local(now(), zona);
        select max(c.hasta) into futuro from public.coberturas c where c.suscripcion_id = sus.id and c.anulada_en is null and c.origen <> 'compensacion' and c.hasta > now();
        v_desde := coalesce(futuro, privado.medianoche(hoy, zona));
        v_hasta := privado.medianoche(privado.dia_local(v_desde, zona) + cfg.valor::int, zona);
        insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, motivo)
        values (p_gimnasio_id, sus.id, r.referente, v_desde, v_hasta, 'cortesia', 'Traé un amigo: ' || nom) returning id into cid;
        update public.beneficios_referido set cobertura_id = cid where id = bid;
      end if;
    else
      loop
        cod := 'AMIGO' || upper(substr(translate(encode(extensions.gen_random_bytes(6), 'base64'), '+/=0O1Il', ''), 1, 5));
        exit when length(cod) = 10 and not exists (select 1 from public.cupones c where c.gimnasio_id = p_gimnasio_id and c.codigo = cod);
      end loop;
      insert into public.cupones (gimnasio_id, codigo, tipo, valor, tope_usos, creado_por) values (p_gimnasio_id, cod, 'porcentaje', cfg.valor, 1, dueno) returning id into cup;
      update public.beneficios_referido set cupon_id = cup where id = bid;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.guardar_beneficio_referido(p_gimnasio_id uuid, p_modo text, p_valor numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; prev public.referido_beneficio_config;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'trae_amigo');
  if p_modo not in ('apagado', 'dias', 'porcentaje') then raise exception 'Elegí días gratis, un porcentaje o apagado' using errcode = '22023'; end if;
  if p_modo = 'dias' and (p_valor is null or p_valor < 1 or p_valor > 31 or p_valor <> trunc(p_valor)) then raise exception 'Los días gratis van de 1 a 31' using errcode = '22023'; end if;
  if p_modo = 'porcentaje' and (p_valor is null or p_valor < 1 or p_valor > 100) then raise exception 'El porcentaje va de 1 a 100' using errcode = '22023'; end if;
  select * into prev from public.referido_beneficio_config where gimnasio_id = p_gimnasio_id;
  insert into public.referido_beneficio_config (gimnasio_id, modo, valor, activado_en, actualizado_por)
  values (p_gimnasio_id, p_modo, case when p_modo = 'apagado' then 0 else p_valor end, case when p_modo = 'apagado' then null else now() end, e.id)
  on conflict (gimnasio_id) do update set modo = excluded.modo, valor = excluded.valor, actualizado_en = now(), actualizado_por = excluded.actualizado_por,
    -- Solo cuenta lo que pagan los amigos desde que se prende: si ya estaba prendido y se cambia el valor, no se pierde la fecha.
    activado_en = case when excluded.modo = 'apagado' then null when prev.modo = 'apagado' or prev.activado_en is null then now() else public.referido_beneficio_config.activado_en end;
end $$;

create or replace function public.beneficio_referido(p_gimnasio_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare cfg public.referido_beneficio_config;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'trae_amigo');
  perform privado.otorgar_beneficios_referido(p_gimnasio_id);
  select * into cfg from public.referido_beneficio_config where gimnasio_id = p_gimnasio_id;
  return jsonb_build_object('modo', coalesce(cfg.modo, 'apagado'), 'valor', coalesce(cfg.valor, 0),
    'otorgados', coalesce((select jsonb_agg(jsonb_build_object('referente', trim(r.nombre || ' ' || r.apellido), 'amigo', trim(a.nombre || ' ' || a.apellido), 'tipo', b.tipo, 'valor', b.valor,
        'cupon', cu.codigo, 'cuando', b.creado_en) order by b.creado_en desc)
      from public.beneficios_referido b join public.socios r on r.id = b.referente_id join public.socios a on a.id = b.amigo_id left join public.cupones cu on cu.id = b.cupon_id
     where b.gimnasio_id = p_gimnasio_id), '[]'::jsonb));
end $$;

-- En la ficha del referente: lo que ganó por traer amigos (y el cupón, para usarlo al cobrar).
create or replace function public.beneficios_referido_socio(p_socio_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid;
begin
  select gimnasio_id into g from public.socios where id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(g, 'trae_amigo');
  perform privado.otorgar_beneficios_referido(g);
  return coalesce((select jsonb_agg(jsonb_build_object('amigo', trim(a.nombre || ' ' || a.apellido), 'tipo', b.tipo, 'valor', b.valor, 'cupon', cu.codigo,
      'cupon_usado', cu.id is not null and privado.usos_cupon(cu.id) > 0, 'cuando', b.creado_en) order by b.creado_en desc)
    from public.beneficios_referido b join public.socios a on a.id = b.amigo_id left join public.cupones cu on cu.id = b.cupon_id
   where b.gimnasio_id = g and b.referente_id = p_socio_id), '[]'::jsonb);
end $$;

-- Promo con fecha de inicio y de fin (el cupón de siempre más «desde»).
create or replace function public.guardar_promo(p_gimnasio_id uuid, p_codigo text, p_tipo text, p_valor numeric, p_desde date, p_hasta date, p_tope_usos integer default null, p_planes uuid[] default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; zona text;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'trae_amigo');
  if p_desde is null or p_hasta is null then raise exception 'Poné desde y hasta qué día vale la promo' using errcode = '22023'; end if;
  if p_hasta < p_desde then raise exception 'La promo no puede terminar antes de empezar' using errcode = '22023'; end if;
  v_id := public.guardar_cupon(p_gimnasio_id, p_codigo, p_tipo, p_valor, p_tope_usos, p_hasta, p_planes);
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  update public.cupones set desde_en = privado.medianoche(p_desde, zona) where id = v_id and gimnasio_id = p_gimnasio_id;
  return v_id;
end $$;

revoke all on function privado.otorgar_beneficios_referido(uuid) from public, anon, authenticated;
revoke all on function public.guardar_beneficio_referido(uuid, text, numeric), public.beneficio_referido(uuid), public.beneficios_referido_socio(uuid),
  public.guardar_promo(uuid, text, text, numeric, date, date, integer, uuid[]), public.validar_cupon(uuid, text) from public, anon, authenticated;
grant execute on function public.guardar_beneficio_referido(uuid, text, numeric), public.beneficio_referido(uuid), public.beneficios_referido_socio(uuid),
  public.guardar_promo(uuid, text, text, numeric, date, date, integer, uuid[]), public.validar_cupon(uuid, text) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.guardar_beneficio_referido(uuid, text, numeric)', 'public.beneficio_referido(uuid)', 'public.beneficios_referido_socio(uuid)',
    'public.guardar_promo(uuid, text, text, numeric, date, date, integer, uuid[])', 'privado.otorgar_beneficios_referido(uuid)', 'public.validar_cupon(uuid, text)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.beneficios_referido'::regclass) or not (select relrowsecurity from pg_class where oid = 'public.referido_beneficio_config'::regclass) then raise exception 'Verificación: tablas sin RLS'; end if;
end $v$;
