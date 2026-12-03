-- Vuelta grande · ítem 9 · Caja que se abre sola, con el saldo que quedó, y su registro de movimientos.
--   · Arregla el error de plata del 0c: el saldo sugerido para abrir sale del ÚLTIMO turno cerrado, aunque se haya cerrado solo sin contar
--     (lo que el sistema dice que quedó: monto_esperado), marcado "sin contar". Antes salía del último turno CONTADO, de hace tres turnos
--     ($95.000 en vez de $25.000). El fondo fijo del gimnasio, si lo tiene, sigue mandando.
--   · abrir_caja_sola: abre el turno de quien cobra en la primera caja libre de la sede, con ese saldo. La llama el panel con el primer cobro
--     en efectivo del día y cuando entra la recepción. Dos llamadas a la vez = una caja (candado por sede y el índice de una abierta por caja).
--   · corregir_fondo: el que lo abrió (o el dueño/encargado) corrige el saldo de un turno abierto solo, mientras sigue abierto.
--   · registro_caja: cada movimiento (cobro, ingreso, retiro, apertura y cierre) con quién, qué, cuánto, cuándo y de qué socio. Dueño y
--     encargado (la recepción hace arqueo ciego).
-- El cierre solo ya existía (D20, sin cron: privado.turno_vence con la hora de corte editable de configuracion_caja) y queda "para revisar".
-- Aditiva: el código anterior no usa nada de esto y caja_para_cobrar mantiene su forma (suma un campo).

-- ── Guarda de entrada ───────────────────────────────────────────────
do $$
begin
  if to_regclass('public.turnos_caja') is null or to_regclass('public.configuracion_caja') is null then raise exception 'Guarda: falta la caja'; end if;
  if to_regprocedure('privado.cerrar_cajas_vencidas(uuid)') is null then raise exception 'Guarda: falta privado.cerrar_cajas_vencidas'; end if;
  if to_regprocedure('privado.turno_vence(uuid)') is null then raise exception 'Guarda: falta privado.turno_vence'; end if;
  if to_regprocedure('privado.dia_caja(timestamptz, text, time)') is null then raise exception 'Guarda: falta privado.dia_caja'; end if;
  if to_regprocedure('privado.medianoche(date, text)') is null then raise exception 'Guarda: falta privado.medianoche'; end if;
  if to_regprocedure('public.caja_para_cobrar(uuid)') is null then raise exception 'Guarda: falta public.caja_para_cobrar'; end if;
end $$;

-- ── Lo que se anota del turno que se abrió solo ─────────────────────
alter table public.turnos_caja add column if not exists abierto_solo boolean not null default false;
alter table public.turnos_caja add column if not exists fondo_sin_contar boolean not null default false;   -- el saldo vino de un turno sin contar
alter table public.turnos_caja add column if not exists fondo_corregido_en timestamptz;
-- Si la caja se abre sola es de cada gimnasio (dato, editable en Configuración → Caja). Apagado: entra apagado para los gimnasios reales.
alter table public.configuracion_caja add column if not exists abrir_sola boolean not null default false;

-- ── El saldo con el que se abre una caja ────────────────────────────
create or replace function privado.fondo_sugerido(p_caja_id uuid) returns jsonb
language sql stable set search_path = '' as $$
  select case when coalesce(k.fondo_fijo, 0) > 0
              then jsonb_build_object('monto', k.fondo_fijo, 'sin_contar', false, 'dejo', ult.dejo)
              else jsonb_build_object('monto', coalesce(ult.dejo, 0), 'sin_contar', coalesce(ult.sin, false), 'dejo', ult.dejo) end
    from public.cajas ca
    left join public.configuracion_caja k on k.gimnasio_id = ca.gimnasio_id
    left join lateral (select coalesce(t.monto_contado, t.monto_esperado) as dejo, t.monto_contado is null as sin
                         from public.turnos_caja t
                        where t.caja_id = ca.id and t.cerrado_en is not null
                        order by t.cerrado_en desc, t.abierto_en desc limit 1) ult on true
   where ca.id = p_caja_id
$$;
revoke all on function privado.fondo_sugerido(uuid) from public;

-- ── caja_para_cobrar: la misma, con el sugerido nuevo (y si salió de un turno sin contar) ──
create or replace function public.caja_para_cobrar(p_sede_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; eid uuid; k public.configuracion_caja; zona text; mio record; otra text; libres jsonb;
begin
  select gimnasio_id into g from public.sedes where id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(g, array['dueno', 'encargado', 'recepcion'], p_sede_id);
  select * into k from public.configuracion_caja where gimnasio_id = g;
  select zona_horaria into zona from public.gimnasios where id = g;

  select t.id, ca.nombre, ca.sede_id, t.abierto_en, (privado.turno_vence(t.id) <= now()) as vencido into mio
    from public.turnos_caja t join public.cajas ca on ca.id = t.caja_id
   where t.gimnasio_id = g and t.abierto_por = eid and t.cerrado_en is null
   order by (ca.sede_id = p_sede_id) desc, t.abierto_en limit 1;
  if mio.id is not null and mio.sede_id <> p_sede_id and not mio.vencido then
    select s.nombre into otra from public.sedes s where s.id = mio.sede_id;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('caja_id', ca.id, 'nombre', ca.nombre,
           'fondo_sugerido', (f.x ->> 'monto')::numeric,
           'fondo_sin_contar', (f.x ->> 'sin_contar')::boolean,
           'dejo_anterior', (f.x ->> 'dejo')::numeric,
           'con_vencida', exists (select 1 from public.turnos_caja t3 where t3.caja_id = ca.id and t3.cerrado_en is null and privado.turno_vence(t3.id) <= now()))
           order by ca.nombre), '[]'::jsonb) into libres
    from public.cajas ca
    cross join lateral (select privado.fondo_sugerido(ca.id) as x) f
   where ca.sede_id = p_sede_id and ca.activa
     and not exists (select 1 from public.turnos_caja t where t.caja_id = ca.id and t.cerrado_en is null and privado.turno_vence(t.id) > now())
     and not (coalesce(k.modo, 'por_turno') = 'una_por_dia' and exists (
           select 1 from public.turnos_caja t4 where t4.caja_id = ca.id
              and privado.dia_caja(t4.abierto_en, zona, coalesce(k.hora_corte, time '00:00')) = privado.dia_caja(now(), zona, coalesce(k.hora_corte, time '00:00'))
              and t4.cerrado_en is not null));

  return jsonb_build_object(
    'turno_id', case when mio.id is not null and mio.sede_id = p_sede_id and not mio.vencido then mio.id end,
    'caja', case when mio.id is not null and mio.sede_id = p_sede_id then mio.nombre end,
    'vencido', coalesce(mio.sede_id = p_sede_id and mio.vencido, false),
    'otra_sede', otra,
    'libres', libres,
    'modo', coalesce(k.modo, 'por_turno'),
    'abre_sola', coalesce(k.abrir_sola, false));
end $$;
revoke all on function public.caja_para_cobrar(uuid) from public, anon, authenticated;
grant execute on function public.caja_para_cobrar(uuid) to authenticated, service_role;

-- ── Abrir sola ──────────────────────────────────────────────────────
-- Devuelve el turno de quien llama en esta sede (abierto ahora o el que ya tenía). Sin caja libre, turno_id null y el motivo: nunca un error
-- por eso (la llama el panel al entrar; el cobro en efectivo sigue diciendo "sin_caja" si no hay dónde).
create or replace function public.abrir_caja_sola(p_sede_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; eid uuid; k public.configuracion_caja; zona text; mio record; c public.cajas; f jsonb; tid uuid;
begin
  select gimnasio_id into g from public.sedes where id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(g, array['dueno', 'encargado', 'recepcion'], p_sede_id);
  -- Dos aperturas a la vez en la sede: la segunda espera y ve la primera.
  perform pg_advisory_xact_lock(hashtextextended('gymos:caja-sola:' || p_sede_id::text, 0));
  perform privado.cerrar_cajas_vencidas(g);
  select t.id, ca.nombre, ca.sede_id into mio from public.turnos_caja t join public.cajas ca on ca.id = t.caja_id
   where t.gimnasio_id = g and t.abierto_por = eid and t.cerrado_en is null
   order by (ca.sede_id = p_sede_id) desc limit 1;
  if mio.id is not null and mio.sede_id = p_sede_id then
    return jsonb_build_object('turno_id', mio.id, 'caja', mio.nombre, 'abierta', false);
  end if;
  if mio.id is not null then
    return jsonb_build_object('turno_id', null, 'motivo', format('Tenés abierta la %s en otra sede', mio.nombre));
  end if;
  select * into k from public.configuracion_caja where gimnasio_id = g;
  if not coalesce(k.abrir_sola, false) then
    return jsonb_build_object('turno_id', null, 'motivo', 'Este gimnasio abre la caja a mano');
  end if;
  select zona_horaria into zona from public.gimnasios where id = g;
  select ca.* into c from public.cajas ca
   where ca.sede_id = p_sede_id and ca.activa
     and not exists (select 1 from public.turnos_caja t where t.caja_id = ca.id and t.cerrado_en is null)
     and not (coalesce(k.modo, 'por_turno') = 'una_por_dia' and exists (
           select 1 from public.turnos_caja t4 where t4.caja_id = ca.id
              and privado.dia_caja(t4.abierto_en, zona, coalesce(k.hora_corte, time '00:00')) = privado.dia_caja(now(), zona, coalesce(k.hora_corte, time '00:00'))))
   order by ca.nombre limit 1;
  if c.id is null then
    return jsonb_build_object('turno_id', null, 'motivo', 'No hay una caja libre en esta sede');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('gymos:caja:' || c.id::text, 0));   -- el mismo candado que abrir_caja
  if exists (select 1 from public.turnos_caja where caja_id = c.id and cerrado_en is null) then
    return jsonb_build_object('turno_id', null, 'motivo', format('La %s la acaba de abrir otra persona', c.nombre));
  end if;
  f := privado.fondo_sugerido(c.id);
  insert into public.turnos_caja (gimnasio_id, caja_id, abierto_por, monto_inicial, abierto_solo, fondo_sin_contar)
  values (g, c.id, eid, round((f ->> 'monto')::numeric, 2), true, (f ->> 'sin_contar')::boolean)
  returning id into tid;
  if tid is null then raise exception 'No se pudo abrir la caja'; end if;
  return jsonb_build_object('turno_id', tid, 'caja', c.nombre, 'abierta', true,
    'fondo', (f ->> 'monto')::numeric, 'fondo_sin_contar', (f ->> 'sin_contar')::boolean);
end $$;
revoke all on function public.abrir_caja_sola(uuid) from public, anon, authenticated;
grant execute on function public.abrir_caja_sola(uuid) to authenticated, service_role;

-- ── Corregir el saldo de un turno que se abrió solo ────────────────
create or replace function public.corregir_fondo(p_turno_id uuid, p_monto numeric) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t public.turnos_caja; eid uuid; rol text; n int;
begin
  select * into t from public.turnos_caja where id = p_turno_id for update;
  if not found then raise exception 'Sin permiso o turno inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(t.gimnasio_id, array['dueno', 'encargado', 'recepcion'], (select sede_id from public.cajas where id = t.caja_id));
  select e.rol into rol from public.equipo e where e.id = eid;
  if t.abierto_por <> eid and rol not in ('dueno', 'encargado') then
    raise exception 'Solo quien abrió la caja, el dueño o el encargado corrigen el saldo' using errcode = '42501';
  end if;
  if t.cerrado_en is not null then raise exception 'La caja ya se cerró: el saldo no se corrige' using errcode = '22023'; end if;
  if not t.abierto_solo then raise exception 'Esta caja se abrió a mano con su saldo: no se corrige' using errcode = '22023'; end if;
  if p_monto is null or p_monto < 0 then raise exception 'El saldo no puede ser negativo' using errcode = '22023'; end if;
  update public.turnos_caja set monto_inicial = round(p_monto, 2), fondo_sin_contar = false, fondo_corregido_en = now()
   where id = t.id and cerrado_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo corregir el saldo'; end if;
  return jsonb_build_object('turno_id', t.id, 'monto_inicial', round(p_monto, 2));
end $$;
revoke all on function public.corregir_fondo(uuid, numeric) from public, anon, authenticated;
grant execute on function public.corregir_fondo(uuid, numeric) to authenticated, service_role;

-- ── Los turnos abiertos solos de la sede (para "Corregir saldo") ────
create or replace function public.turnos_abiertos_solos(p_sede_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; eid uuid; rol text; r jsonb;
begin
  select gimnasio_id into g from public.sedes where id = p_sede_id;
  if g is null then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  eid := privado.exigir_rol(g, array['dueno', 'encargado', 'recepcion'], p_sede_id);
  select e.rol into rol from public.equipo e where e.id = eid;
  select coalesce(jsonb_agg(jsonb_build_object('turno_id', t.id, 'caja_id', t.caja_id, 'fondo', t.monto_inicial, 'fondo_sin_contar', t.fondo_sin_contar,
           'corregido', t.fondo_corregido_en is not null, 'puedo_corregir', t.abierto_por = eid or rol in ('dueno', 'encargado'))), '[]'::jsonb) into r
    from public.turnos_caja t join public.cajas ca on ca.id = t.caja_id
   where ca.sede_id = p_sede_id and t.cerrado_en is null and t.abierto_solo;
  return r;
end $$;
revoke all on function public.turnos_abiertos_solos(uuid) from public, anon, authenticated;
grant execute on function public.turnos_abiertos_solos(uuid) to authenticated, service_role;

-- ── Registro de movimientos ─────────────────────────────────────────
-- Del día local p_desde al p_hasta (inclusive), lo más nuevo primero, hasta 1000. p_que filtra: cobro, ingreso, retiro, apertura, cierre.
create or replace function public.registro_caja(p_gimnasio_id uuid, p_desde date, p_hasta date, p_que text default null, p_quien uuid default null)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare zona text; d timestamptz; h timestamptz; r jsonb;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  if p_desde is null or p_hasta is null or p_hasta < p_desde then raise exception 'Fechas inválidas' using errcode = '22023'; end if;
  if p_hasta - p_desde > 92 then raise exception 'Hasta tres meses por vez' using errcode = '22023'; end if;
  select zona_horaria into zona from public.gimnasios where id = p_gimnasio_id;
  d := privado.medianoche(p_desde, zona); h := privado.medianoche(p_hasta + 1, zona);
  select coalesce(jsonb_agg(x order by x ->> 'en' desc), '[]'::jsonb) into r from (
    select to_jsonb(m) as x from (
      select p.creado_en as en, 'cobro' as que, p.medio, p.monto, p.estado, p.creado_por as quien_id, e.nombre as quien, ca.nombre as caja,
             v.socio_id, nullif(trim(coalesce(s.nombre, '') || ' ' || coalesce(s.apellido, '')), '') as socio,
             (select string_agg(i.descripcion, ', ') from public.venta_items i where i.venta_id = v.id) as detalle
        from public.pagos p
        join public.ventas v on v.id = p.venta_id
        left join public.socios s on s.id = v.socio_id
        left join public.equipo e on e.id = p.creado_por
        left join public.turnos_caja t on t.id = p.turno_caja_id
        left join public.cajas ca on ca.id = t.caja_id
       where p.gimnasio_id = p_gimnasio_id and p.creado_en >= d and p.creado_en < h
      union all
      select mc.creado_en, mc.tipo, 'efectivo', mc.monto, null, mc.creado_por, e.nombre, ca.nombre, null::uuid, null, mc.motivo
        from public.movimientos_caja mc
        join public.turnos_caja t on t.id = mc.turno_caja_id
        join public.cajas ca on ca.id = t.caja_id
        left join public.equipo e on e.id = mc.creado_por
       where mc.gimnasio_id = p_gimnasio_id and mc.creado_en >= d and mc.creado_en < h
      union all
      select t.abierto_en, 'apertura', 'efectivo', t.monto_inicial, case when t.abierto_solo then 'sola' end, t.abierto_por, e.nombre, ca.nombre, null, null,
             case when t.fondo_sin_contar then 'Saldo del turno anterior, sin contar' end
        from public.turnos_caja t join public.cajas ca on ca.id = t.caja_id left join public.equipo e on e.id = t.abierto_por
       where t.gimnasio_id = p_gimnasio_id and t.abierto_en >= d and t.abierto_en < h
      union all
      select t.cerrado_en, 'cierre', 'efectivo', coalesce(t.monto_contado, t.monto_esperado), case when t.sin_contar then 'sin_contar' end,
             t.cerrado_por, e.nombre, ca.nombre, null, null,
             case when t.monto_contado is not null and t.monto_esperado is not null and t.monto_contado <> t.monto_esperado
                  then format('Esperado %s, contado %s', t.monto_esperado, t.monto_contado) end
        from public.turnos_caja t join public.cajas ca on ca.id = t.caja_id left join public.equipo e on e.id = t.cerrado_por
       where t.gimnasio_id = p_gimnasio_id and t.cerrado_en >= d and t.cerrado_en < h
    ) m
    where (p_que is null or m.que = p_que) and (p_quien is null or m.quien_id = p_quien)
    order by m.en desc limit 1000
  ) y;
  return r;
end $$;
revoke all on function public.registro_caja(uuid, date, date, text, uuid) from public, anon, authenticated;
grant execute on function public.registro_caja(uuid, date, date, text, uuid) to authenticated, service_role;

-- ── Verificación ────────────────────────────────────────────────────
do $$
declare f text;
begin
  foreach f in array array['public.caja_para_cobrar(uuid)', 'public.abrir_caja_sola(uuid)', 'public.corregir_fondo(uuid, numeric)',
                           'public.registro_caja(uuid, date, date, text, uuid)', 'privado.fondo_sugerido(uuid)', 'public.turnos_abiertos_solos(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then
      raise exception 'Verificación: % sin search_path vacío', f;
    end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if has_function_privilege('authenticated', 'privado.fondo_sugerido(uuid)', 'execute') then raise exception 'Verificación: fondo_sugerido expuesto'; end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'turnos_caja' and column_name = 'abierto_solo') then
    raise exception 'Verificación: falta turnos_caja.abierto_solo';
  end if;
  if position('fondo_sugerido' in pg_get_functiondef('public.caja_para_cobrar(uuid)'::regprocedure)) = 0 then
    raise exception 'Verificación: caja_para_cobrar no usa el sugerido nuevo';
  end if;
end $$;

-- ── Las lecturas nuevas entran a lote_lecturas (la pantalla de Caja y el registro, en un viaje) ──
do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''turnos_abiertos_solos''' in def) = 0 then
    if position('''valor_del_socio'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261129100000)'; end if;
    def := replace(def, '''valor_del_socio'']', '''valor_del_socio'',''turnos_abiertos_solos'',''registro_caja'']');
    execute def;
  end if;
end $lote$;

do $v$
declare def text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
begin
  if position('''turnos_abiertos_solos''' in def) = 0 or position('''registro_caja''' in def) = 0 then raise exception 'Verificación: faltan las lecturas de caja en lote_lecturas'; end if;
  if (select prosecdef from pg_proc where oid = 'public.lote_lecturas(jsonb)'::regprocedure) then raise exception 'Verificación: lote_lecturas quedó security definer'; end if;
  if not exists (select 1 from pg_proc where oid = 'public.lote_lecturas(jsonb)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: lote_lecturas sin search_path vacío'; end if;
end $v$;

-- ── La llave "se abre sola", por gimnasio (dueño) ──────────────────
create or replace function public.config_caja(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare k public.configuracion_caja;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  select * into k from public.configuracion_caja where gimnasio_id = p_gimnasio_id;
  return jsonb_build_object('modo', coalesce(k.modo, 'por_turno'), 'pedir_billetes', coalesce(k.pedir_billetes, false),
                            'fondo_fijo', coalesce(k.fondo_fijo, 0), 'hora_corte', to_char(coalesce(k.hora_corte, time '00:00'), 'HH24:MI'),
                            'horas_max', coalesce(k.horas_max, 14), 'abrir_sola', coalesce(k.abrir_sola, false));
end $$;
revoke all on function public.config_caja(uuid) from public, anon, authenticated;
grant execute on function public.config_caja(uuid) to authenticated, service_role;

create or replace function public.guardar_caja_sola(p_gimnasio_id uuid, p_abrir_sola boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; antes jsonb; n int;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  if p_abrir_sola is null then raise exception 'Elegí si la caja se abre sola' using errcode = '22023'; end if;
  antes := public.config_caja(p_gimnasio_id);
  insert into public.configuracion_caja (gimnasio_id) values (p_gimnasio_id) on conflict (gimnasio_id) do nothing;
  update public.configuracion_caja set abrir_sola = p_abrir_sola, actualizado_en = now(), actualizado_por = e.id where gimnasio_id = p_gimnasio_id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar'; end if;
  perform privado.registrar_cambios(p_gimnasio_id, 'caja.', antes, public.config_caja(p_gimnasio_id), array[]::text[]);
  return public.config_caja(p_gimnasio_id);
end $$;
revoke all on function public.guardar_caja_sola(uuid, boolean) from public, anon, authenticated;
grant execute on function public.guardar_caja_sola(uuid, boolean) to authenticated, service_role;

do $v$
begin
  if not exists (select 1 from pg_proc where oid = 'public.guardar_caja_sola(uuid, boolean)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: guardar_caja_sola sin search_path'; end if;
  if has_function_privilege('anon', 'public.guardar_caja_sola(uuid, boolean)', 'execute') then raise exception 'Verificación: anon puede guardar_caja_sola'; end if;
  if position('abrir_sola' in pg_get_functiondef('public.config_caja(uuid)'::regprocedure)) = 0 then raise exception 'Verificación: config_caja sin abrir_sola'; end if;
end $v$;
