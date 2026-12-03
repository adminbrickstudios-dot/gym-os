-- Vuelta grande · ítem 12 · Equipo y sueldos. Sobre la liquidación de profes que ya existe (VD-52 + fichaje), para todo el equipo:
--   · Forma de pago por persona: por hora, fijo por mes, por clase, por alumno presente, comisión (% de lo que cobró esa persona en el mes,
--     pagos aprobados de ventas no anuladas) o ninguna. Todo opcional: sin regla, no suma.
--   · Adelantos con fecha (pagos_profe.tipo = 'adelanto'): no piden que el mes ya deba algo; cuentan como pagado de ese mes.
--   · Lo que se le debe sale de la base: 'saldo' (lo que suma − lo pagado, puede ser negativo si se adelantó de más) y 'pendiente' (≥ 0).
--   · Contacto por persona (teléfono y mail, opcionales). El horario ya existía (equipo_horario_trabajo); el PIN lo pone cada uno.
-- Aditiva. liquidacion_calculo y guardar_regla_profe se editan en su texto vigente (reemplazos con guarda), sin cambiar firmas.

do $g$
begin
  if to_regprocedure('privado.liquidacion_calculo(uuid, date, uuid)') is null then raise exception 'Guarda: falta la liquidación (VD-52)'; end if;
  if to_regprocedure('privado.fichaje_mes(uuid, uuid, date, timestamptz)') is null then raise exception 'Guarda: falta el fichaje'; end if;
  if to_regclass('public.pagos_profe') is null or to_regclass('public.reglas_pago_profe') is null then raise exception 'Guarda: faltan las tablas de la liquidación'; end if;
end $g$;

-- ── Columnas ───────────────────────────────────────────────────────
alter table public.equipo add column if not exists telefono text;
alter table public.equipo add column if not exists email_contacto text;
do $c$ begin
  if not exists (select 1 from pg_constraint where conname = 'equipo_telefono_valido') then
    alter table public.equipo add constraint equipo_telefono_valido check (telefono is null or telefono ~ '^\+[0-9]{8,15}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'equipo_email_valido') then
    alter table public.equipo add constraint equipo_email_valido check (email_contacto is null or (length(email_contacto) <= 120 and email_contacto ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'));
  end if;
end $c$;

alter table public.pagos_profe add column if not exists tipo text not null default 'pago';
do $c$ begin
  if not exists (select 1 from pg_constraint where conname = 'pagos_profe_tipo_valido') then
    alter table public.pagos_profe add constraint pagos_profe_tipo_valido check (tipo in ('pago', 'adelanto'));
  end if;
end $c$;

-- Las formas nuevas (ensancha el check: lo viejo sigue valiendo).
alter table public.reglas_pago_profe drop constraint if exists reglas_pago_profe_modo_check;
alter table public.reglas_pago_profe add constraint reglas_pago_profe_modo_check
  check (modo in ('por_clase', 'por_presente', 'por_hora', 'fijo', 'comision', 'ninguna'));

-- ── guardar_regla_profe acepta las formas nuevas (la comisión es un %, hasta 100) ──
do $r$
declare def text := pg_get_functiondef('public.guardar_regla_profe(uuid, uuid, text, numeric, date)'::regprocedure);
begin
  if position('''fijo''' in def) = 0 then
    if position('p_modo not in (''por_clase'', ''por_presente'', ''por_hora'')' in def) = 0 then raise exception 'Guarda: guardar_regla_profe cambió'; end if;
    def := replace(def, 'p_modo not in (''por_clase'', ''por_presente'', ''por_hora'')', 'p_modo not in (''por_clase'', ''por_presente'', ''por_hora'', ''fijo'', ''comision'', ''ninguna'')');
    def := replace(def, 'Elegí cómo se le paga: por clase, por alumno presente o por hora.', 'Elegí cómo se le paga: por hora, fijo por mes, por clase, por alumno presente, comisión o ninguna.');
    def := replace(def, '  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;',
      '  if p_modo = ''comision'' and p_monto > 100 then raise exception ''La comisión es un porcentaje: de 0 a 100.'' using errcode = ''22023''; end if;' || chr(10) ||
      '  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;');
    execute def;
  end if;
end $r$;

-- ── El cálculo: fijo, comisión y ninguna; adelantos y saldo ─────────
do $l$
declare def text := pg_get_functiondef('privado.liquidacion_calculo(uuid, date, uuid)'::regprocedure);
        viejo text := 'when rf.modo = ''por_hora'' and h.minutos is not null then';
        nuevo text := 'when rf.modo = ''ninguna'' then 0 when rf.modo = ''fijo'' then rf.monto when rf.modo = ''comision'' then round(rf.monto * coalesce(cm.base, 0) / 100, 2) when rf.modo = ''por_hora'' and h.minutos is not null then';
        suma text := 'case when rf.modo = ''ninguna'' then 0 when rf.modo = ''fijo'' then rf.monto when rf.modo = ''comision'' then round(rf.monto * coalesce(cm.base, 0) / 100, 2) when rf.modo = ''por_hora'' and h.minutos is not null then round(rf.monto * h.minutos / 60.0, 2) else coalesce(t.importe, 0) end';
begin
  if position('cm.base' in def) > 0 then return; end if;
  if (length(def) - length(replace(def, viejo, ''))) / length(viejo) <> 2
     or position('select sum(pp.monto) pagado from public.pagos_profe pp' in def) = 0
     or position('''pagado'', coalesce(p.pagado, 0),' in def) = 0
     or position('jsonb_build_object(''pendiente'',' in def) = 0
     or position('      left join lateral (select sum(pp.monto) pagado' in def) = 0 then
    raise exception 'Guarda: liquidacion_calculo cambió y no se puede editar con seguridad';
  end if;
  def := replace(def, viejo, nuevo);
  def := replace(def, 'select sum(pp.monto) pagado from public.pagos_profe pp',
                      'select sum(pp.monto) pagado, sum(pp.monto) filter (where pp.tipo = ''adelanto'') adelantos from public.pagos_profe pp');
  def := replace(def, '''pagado'', coalesce(p.pagado, 0),',
                      '''pagado'', coalesce(p.pagado, 0), ''adelantos'', coalesce(p.adelantos, 0), ''comision_base'', coalesce(cm.base, 0),');
  def := replace(def, 'jsonb_build_object(''pendiente'',', 'jsonb_build_object(''saldo'', ' || suma || ' - coalesce(p.pagado, 0), ''pendiente'',');
  def := replace(def, '      left join lateral (select sum(pp.monto) pagado',
    '      left join lateral (select sum(pg.monto) base from public.pagos pg join public.ventas v on v.id = pg.venta_id' || chr(10) ||
    '                          where pg.gimnasio_id = p_gimnasio_id and pg.creado_por = e.id and pg.estado = ''aprobado'' and v.estado <> ''anulada''' || chr(10) ||
    '                            and pg.creado_en >= privado.medianoche(v_mes, zona) and pg.creado_en < v_fin and rf.modo = ''comision'') cm on true' || chr(10) ||
    '      left join lateral (select sum(pp.monto) pagado');
  execute def;
end $l$;

-- El detalle del mes dice si cada pago fue un adelanto.
do $d$
declare def text := pg_get_functiondef('public.liquidacion_profe_detalle(uuid, uuid, date)'::regprocedure);
begin
  if position('''tipo'', p.tipo' in def) = 0 then
    if position('jsonb_build_object(''id'', p.id, ''monto'', p.monto,' in def) = 0 then raise exception 'Guarda: liquidacion_profe_detalle cambió'; end if;
    def := replace(def, 'jsonb_build_object(''id'', p.id, ''monto'', p.monto,', 'jsonb_build_object(''id'', p.id, ''tipo'', p.tipo, ''monto'', p.monto,');
    execute def;
  end if;
end $d$;

-- ── Adelanto: con fecha, sin tope del mes; en efectivo sale de la caja de quien paga. Dos a la vez con la misma clave = uno. ──
create or replace function public.adelanto_equipo(p_gimnasio_id uuid, p_persona_id uuid, p_mes date, p_monto numeric, p_medio text,
                                                  p_nota text default null, p_turno_id uuid default null, p_clave text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; v_mes date := date_trunc('month', p_mes)::date; nuevo uuid; mov uuid; nom text; previo uuid;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  -- Candado por persona: dos adelantos a la vez (dos pestañas) no se pisan; con la misma clave, el segundo devuelve el primero.
  perform pg_advisory_xact_lock(hashtextextended('gymos:sueldo:' || coalesce(p_persona_id::text, ''), 0));
  if p_clave is not null then
    select p.id into previo from public.pagos_profe p where p.gimnasio_id = p_gimnasio_id and p.clave = p_clave;
    if found then return previo; end if;
  end if;
  select q.nombre into nom from public.equipo q where q.id = p_persona_id and q.gimnasio_id = p_gimnasio_id;
  if nom is null then raise exception 'Esa persona no es del equipo.' using errcode = '22023'; end if;
  if p_mes is null or v_mes > (date_trunc('month', now()) + interval '1 month')::date then raise exception 'Un adelanto es de este mes o del que viene.' using errcode = '22023'; end if;
  if p_medio is null or p_medio not in ('efectivo', 'transferencia', 'otro') then raise exception 'Elegí cómo se le dio: efectivo, transferencia u otro.' using errcode = '22023'; end if;
  if p_monto is null or p_monto <= 0 or p_monto <> round(p_monto, 2) or p_monto > 99999999 then raise exception 'El monto tiene que ser mayor a cero, con hasta dos decimales.' using errcode = '22023'; end if;
  if p_medio = 'efectivo' then
    if p_turno_id is null then raise exception 'Para darlo en efectivo abrí tu turno de caja: la plata sale de ahí.' using errcode = '22023'; end if;
    if not exists (select 1 from public.turnos_caja t where t.id = p_turno_id and t.gimnasio_id = p_gimnasio_id and t.abierto_por = e.id and t.cerrado_en is null) then
      raise exception 'Ese turno de caja no es tuyo o ya está cerrado.' using errcode = '22023';
    end if;
    insert into public.movimientos_caja (gimnasio_id, turno_caja_id, tipo, monto, motivo, creado_por)
    values (p_gimnasio_id, p_turno_id, 'retiro', p_monto, 'Adelanto: ' || nom || ' · ' || to_char(v_mes, 'MM/YYYY'), e.id) returning id into mov;
    if mov is null then raise exception 'No se pudo registrar el retiro de caja.'; end if;
  end if;
  insert into public.pagos_profe (gimnasio_id, profe_id, mes, monto, medio, movimiento_caja_id, nota, clave, pagado_por, tipo)
  values (p_gimnasio_id, p_persona_id, v_mes, p_monto, p_medio, mov, nullif(trim(coalesce(p_nota, '')), ''), p_clave, e.id, 'adelanto') returning id into nuevo;
  if nuevo is null then raise exception 'No se pudo registrar el adelanto.'; end if;
  return nuevo;
end $$;
revoke all on function public.adelanto_equipo(uuid, uuid, date, numeric, text, text, uuid, text) from public, anon, authenticated;
grant execute on function public.adelanto_equipo(uuid, uuid, date, numeric, text, text, uuid, text) to authenticated, service_role;

-- ── Contacto de una persona (dueño). Vacío = sin dato. ─────────────
create or replace function public.guardar_contacto_equipo(p_gimnasio_id uuid, p_equipo_id uuid, p_telefono text, p_email text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare tel text := nullif(regexp_replace(coalesce(p_telefono, ''), '[^0-9+]', '', 'g'), ''); mail text := nullif(lower(trim(coalesce(p_email, ''))), ''); n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  if tel is not null and tel !~ '^\+' then tel := '+' || tel; end if;
  if tel is not null and tel !~ '^\+[0-9]{8,15}$' then raise exception 'El teléfono: con característica, por ejemplo +54 9 387 …' using errcode = '22023'; end if;
  if mail is not null and (length(mail) > 120 or mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'Ese mail no parece válido' using errcode = '22023'; end if;
  update public.equipo set telefono = tel, email_contacto = mail where id = p_equipo_id and gimnasio_id = p_gimnasio_id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'Sin permiso o persona inexistente' using errcode = '42501'; end if;
  return jsonb_build_object('telefono', tel, 'email', mail);
end $$;
revoke all on function public.guardar_contacto_equipo(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.guardar_contacto_equipo(uuid, uuid, text, text) to authenticated, service_role;

-- La ficha de sueldo de una persona: su regla, el mes (saldo incluido), los pagos y adelantos con fecha, el contacto y si tiene PIN.
create or replace function public.sueldo_persona(p_gimnasio_id uuid, p_persona_id uuid, p_mes date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare q public.equipo; v_mes date := date_trunc('month', coalesce(p_mes, now()))::date;
begin
  perform privado.ve_liquidacion(p_gimnasio_id);
  select * into q from public.equipo where id = p_persona_id and gimnasio_id = p_gimnasio_id;
  if not found then raise exception 'Sin permiso o persona inexistente' using errcode = '42501'; end if;
  return jsonb_build_object('persona_id', q.id, 'nombre', q.nombre, 'rol', q.rol, 'activo', q.activo, 'telefono', q.telefono, 'email', q.email_contacto,
    'tiene_pin', exists (select 1 from privado.pines_equipo pe where pe.equipo_id = q.id),
    'mes', v_mes,
    'liquidacion', coalesce((privado.liquidacion_calculo(p_gimnasio_id, v_mes, q.id)) -> 0, jsonb_build_object('saldo', 0, 'pendiente', 0, 'pagado', 0, 'total', 0)),
    'reglas', coalesce((select jsonb_agg(jsonb_build_object('modo', r.modo, 'monto', r.monto, 'vigente_desde', r.vigente_desde) order by r.vigente_desde desc)
                          from public.reglas_pago_profe r where r.profe_id = q.id and r.gimnasio_id = p_gimnasio_id), '[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'tipo', p.tipo, 'mes', p.mes, 'monto', p.monto, 'medio', p.medio, 'nota', p.nota,
                                                          'pagado_en', p.pagado_en, 'anulado', p.anulado_en is not null) order by p.pagado_en desc)
                         from public.pagos_profe p where p.profe_id = q.id and p.gimnasio_id = p_gimnasio_id and p.pagado_en > now() - interval '13 months'), '[]'::jsonb));
end $$;
revoke all on function public.sueldo_persona(uuid, uuid, date) from public, anon, authenticated;
grant execute on function public.sueldo_persona(uuid, uuid, date) to authenticated, service_role;

do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''sueldo_persona''' in def) = 0 then
    if position('''planes_privados'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261202120000)'; end if;
    def := replace(def, '''planes_privados'']', '''planes_privados'',''sueldo_persona'']');
    execute def;
  end if;
end $lote$;

-- ── Verificación ───────────────────────────────────────────────────
do $v$
declare f text;
begin
  foreach f in array array['public.adelanto_equipo(uuid, uuid, date, numeric, text, text, uuid, text)', 'public.guardar_contacto_equipo(uuid, uuid, text, text)',
                           'public.sueldo_persona(uuid, uuid, date)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if position('cm.base' in pg_get_functiondef('privado.liquidacion_calculo(uuid, date, uuid)'::regprocedure)) = 0 then raise exception 'Verificación: la liquidación no suma comisión'; end if;
  if position('''saldo''' in pg_get_functiondef('privado.liquidacion_calculo(uuid, date, uuid)'::regprocedure)) = 0 then raise exception 'Verificación: la liquidación no da el saldo'; end if;
  if position('''fijo''' in pg_get_functiondef('public.guardar_regla_profe(uuid, uuid, text, numeric, date)'::regprocedure)) = 0 then raise exception 'Verificación: la regla no acepta fijo'; end if;
end $v$;
