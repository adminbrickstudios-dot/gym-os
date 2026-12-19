-- Planes y precios (19/12, etapa 7 del plan) · duplicar un plan, historial de precios por plan y descuentos por pago adelantado (3/6/12 meses, solo en datos).
-- Detrás de la llave "planes_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
-- Lo que ya existía y no se toca: aumentos de precio con deshacer, cupones, precios acordados por persona, matrícula, plan privado.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.planes') is null or to_regclass('public.precios_plan') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, los planes o sus precios';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''planes_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''planes_2'', ''titulo'', ''Planes y precios ordenados'', ''plata'', true,\n'
      || E'      ''explicacion'', ''Duplicar un plan, ver cómo cambió su precio y cargar descuentos por pago adelantado.'',\n'
      || E'      ''novedad'', ''Ahora podés duplicar un plan, ver el historial de precios de cada uno y dejar cargados los descuentos por pagar 3, 6 o 12 meses juntos.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'planes_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create table if not exists public.descuentos_adelantado (
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  plan_id uuid not null,
  meses int not null check (meses in (3, 6, 12)),
  porcentaje numeric(5,2) not null check (porcentaje > 0 and porcentaje <= 50),
  actualizado_en timestamptz not null default now(),
  actualizado_por uuid,
  primary key (gimnasio_id, plan_id, meses),
  foreign key (gimnasio_id, plan_id) references public.planes(gimnasio_id, id) on delete cascade
);
alter table public.descuentos_adelantado enable row level security;
revoke all on table public.descuentos_adelantado from public, anon, authenticated;
grant all on table public.descuentos_adelantado to service_role;

-- Duplicar: copia el plan (queda INACTIVO para revisarlo), sus sedes, actividades y los precios vigentes.
create or replace function public.duplicar_plan(p_plan_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare pl public.planes; eid uuid; nuevo uuid; nom text; n int := 1;
begin
  select * into pl from public.planes where id = p_plan_id;
  if not found then raise exception 'Sin permiso o plan inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(pl.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pl.gimnasio_id, 'planes_2');
  nom := left(pl.nombre, 70) || ' (copia)';
  while exists (select 1 from public.planes where gimnasio_id = pl.gimnasio_id and nombre = nom) loop n := n + 1; nom := left(pl.nombre, 66) || ' (copia ' || n || ')'; end loop;
  insert into public.planes (gimnasio_id, tipo, nombre, descripcion, activo, orden, todas_las_sedes, duracion_meses, renovacion, dia_fijo, reinicio_tras_dias, tolerancia_dias,
      max_ingresos_semana, hora_desde, hora_hasta, cantidad_clases, validez_dias, consume_en, visible_en_landing, matricula, matricula_anual, usa_regla_gimnasio, privado)
  values (pl.gimnasio_id, pl.tipo, nom, pl.descripcion, false, coalesce((select max(orden) from public.planes where gimnasio_id = pl.gimnasio_id), 0) + 1, pl.todas_las_sedes, pl.duracion_meses,
      pl.renovacion, pl.dia_fijo, pl.reinicio_tras_dias, pl.tolerancia_dias, pl.max_ingresos_semana, pl.hora_desde, pl.hora_hasta, pl.cantidad_clases, pl.validez_dias, pl.consume_en,
      false, pl.matricula, pl.matricula_anual, pl.usa_regla_gimnasio, pl.privado)
  returning id into nuevo;
  insert into public.plan_sedes (gimnasio_id, plan_id, sede_id) select gimnasio_id, nuevo, sede_id from public.plan_sedes where plan_id = pl.id;
  insert into public.plan_actividades (gimnasio_id, plan_id, actividad_id) select gimnasio_id, nuevo, actividad_id from public.plan_actividades where plan_id = pl.id;
  -- Solo el precio vigente de cada combinación (sede, medio, día), con fecha de hoy.
  insert into public.precios_plan (gimnasio_id, plan_id, sede_id, monto, vigente_desde, medio_pago, pago_hasta_dia, creado_por)
  select distinct on (coalesce(sede_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(medio_pago, ''), coalesce(pago_hasta_dia, 0))
         gimnasio_id, nuevo, sede_id, monto, clock_timestamp(), medio_pago, pago_hasta_dia, auth.uid()
  from public.precios_plan where plan_id = pl.id and vigente_desde <= now()
  order by coalesce(sede_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(medio_pago, ''), coalesce(pago_hasta_dia, 0), vigente_desde desc;
  return nuevo;
end $$;

-- Historial: todos los precios que tuvo el plan, del más nuevo al más viejo, con quién lo cambió.
create or replace function public.historial_precios_plan(p_plan_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare pl public.planes;
begin
  select * into pl from public.planes where id = p_plan_id;
  if not found then raise exception 'Sin permiso o plan inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(pl.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pl.gimnasio_id, 'planes_2');
  return coalesce((select jsonb_agg(jsonb_build_object('desde', h.vigente_desde, 'monto', h.monto, 'medio_pago', h.medio_pago, 'sede_id', h.sede_id,
      'sede', s.nombre, 'quien', e.nombre) order by h.vigente_desde desc, h.creado_en desc)
    from public.precios_plan h left join public.sedes s on s.id = h.sede_id left join public.equipo e on e.usuario_id = h.creado_por and e.gimnasio_id = h.gimnasio_id
    where h.plan_id = pl.id and h.gimnasio_id = pl.gimnasio_id), '[]'::jsonb);
end $$;

create or replace function public.descuentos_adelantado_plan(p_plan_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare pl public.planes;
begin
  select * into pl from public.planes where id = p_plan_id;
  if not found then raise exception 'Sin permiso o plan inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(pl.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(pl.gimnasio_id, 'planes_2');
  return coalesce((select jsonb_object_agg(d.meses::text, d.porcentaje) from public.descuentos_adelantado d where d.plan_id = pl.id and d.gimnasio_id = pl.gimnasio_id), '{}'::jsonb);
end $$;

-- Un descuento por plan y cantidad de meses; porcentaje en blanco o cero lo saca.
create or replace function public.guardar_descuento_adelantado(p_plan_id uuid, p_meses int, p_porcentaje numeric) returns void
language plpgsql security definer set search_path = '' as $$
declare pl public.planes; eid uuid;
begin
  select * into pl from public.planes where id = p_plan_id;
  if not found then raise exception 'Sin permiso o plan inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(pl.gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(pl.gimnasio_id, 'planes_2');
  if p_meses not in (3, 6, 12) then raise exception 'Se puede pagar por adelantado 3, 6 o 12 meses' using errcode = '22023'; end if;
  if pl.tipo <> 'membresia' then raise exception 'Solo las membresías tienen pago adelantado' using errcode = '22023'; end if;
  if p_porcentaje is null or p_porcentaje <= 0 then
    delete from public.descuentos_adelantado where plan_id = pl.id and gimnasio_id = pl.gimnasio_id and meses = p_meses; return;
  end if;
  if p_porcentaje > 50 then raise exception 'El descuento no puede pasar el 50%%' using errcode = '22023'; end if;
  insert into public.descuentos_adelantado (gimnasio_id, plan_id, meses, porcentaje, actualizado_por) values (pl.gimnasio_id, pl.id, p_meses, p_porcentaje, eid)
  on conflict (gimnasio_id, plan_id, meses) do update set porcentaje = excluded.porcentaje, actualizado_en = now(), actualizado_por = excluded.actualizado_por;
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.duplicar_plan(uuid)', 'public.historial_precios_plan(uuid)', 'public.descuentos_adelantado_plan(uuid)', 'public.guardar_descuento_adelantado(uuid,int,numeric)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $perm$;

do $v$
begin
  if position('''planes_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: planes_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'planes_2' and not g.es_demo) then
    raise exception 'Verificación: planes_2 no puede estar prendida en un gimnasio real';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'public.descuentos_adelantado'::regclass) then raise exception 'Verificación: descuentos_adelantado necesita RLS'; end if;
end $v$;
