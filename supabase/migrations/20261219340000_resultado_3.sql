-- Resultado 3 (19/12, etapa 15 · C13) · todos los años juntos, la morosidad como número propio y el aviso a la dueña cuando cambia un gasto fijo.
-- SOLO LECTURA de plata (no mueve nada) + un aviso por cambio. Detrás de la llave que ya existe, "resultado_2" (prendida en [demo], apagada en los reales).
-- Aditiva e idempotente. No toca privado.vender ni privado.confirmar_venta.
do $g$ begin
  if to_regprocedure('public.resultado_historia(uuid, int)') is null or to_regprocedure('privado.cobros_pendientes(uuid, timestamptz, timestamptz, timestamptz)') is null
     or to_regclass('public.gastos_fijos') is null then
    raise exception 'Guarda: faltan resultado_2, los cobros pendientes o los gastos fijos';
  end if;
end $g$;

-- ── Los cambios de gastos fijos que la dueña todavía no vio ────────
create table if not exists public.gastos_fijos_cambios (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  fijo_id uuid not null,
  tipo text not null check (tipo in ('nuevo', 'termino', 'cambio')),
  categoria text not null,
  detalle text,
  monto_antes numeric(12,2),
  monto_despues numeric(12,2),
  creado_en timestamptz not null default now(),
  visto_en timestamptz,
  visto_por uuid
);
create index if not exists gastos_fijos_cambios_pend on public.gastos_fijos_cambios (gimnasio_id, creado_en desc) where visto_en is null;
alter table public.gastos_fijos_cambios enable row level security;
revoke all on table public.gastos_fijos_cambios from public, anon, authenticated;
grant all on table public.gastos_fijos_cambios to service_role;

create or replace function privado.anotar_cambio_gasto_fijo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Solo donde la función está prendida; una falla acá nunca debe frenar el gasto.
  if not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = new.gimnasio_id and f.clave = 'resultado_2' and f.activa) then return new; end if;
  if tg_op = 'INSERT' then
    insert into public.gastos_fijos_cambios (gimnasio_id, fijo_id, tipo, categoria, detalle, monto_despues) values (new.gimnasio_id, new.id, 'nuevo', new.categoria, new.detalle, new.monto);
  elsif old.anulado_en is null and new.anulado_en is not null or old.hasta is null and new.hasta is not null then
    insert into public.gastos_fijos_cambios (gimnasio_id, fijo_id, tipo, categoria, detalle, monto_antes) values (new.gimnasio_id, new.id, 'termino', new.categoria, new.detalle, old.monto);
  elsif old.monto is distinct from new.monto then
    insert into public.gastos_fijos_cambios (gimnasio_id, fijo_id, tipo, categoria, detalle, monto_antes, monto_despues) values (new.gimnasio_id, new.id, 'cambio', new.categoria, new.detalle, old.monto, new.monto);
  end if;
  return new;
end $$;
revoke all on function privado.anotar_cambio_gasto_fijo() from public, anon, authenticated;
drop trigger if exists gastos_fijos_aviso on public.gastos_fijos;
create trigger gastos_fijos_aviso after insert or update on public.gastos_fijos for each row execute function privado.anotar_cambio_gasto_fijo();

create or replace function public.cambios_gastos_fijos(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'resultado_2');
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'tipo', c.tipo, 'categoria', c.categoria, 'detalle', c.detalle,
           'monto_antes', c.monto_antes, 'monto_despues', c.monto_despues, 'creado_en', c.creado_en) order by c.creado_en desc)
      from public.gastos_fijos_cambios c where c.gimnasio_id = p_gimnasio_id and c.visto_en is null and c.creado_en > now() - interval '30 days'), '[]'::jsonb);
end $$;

create or replace function public.visto_cambio_gasto_fijo(p_cambio_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_g uuid; v_e public.equipo; v_n int;
begin
  select c.gimnasio_id into v_g from public.gastos_fijos_cambios c where c.id = p_cambio_id;
  if v_g is null then raise exception 'Sin permiso o aviso inexistente' using errcode = '42501'; end if;
  v_e := privado.exigir_equipo(v_g, array['dueno']);
  perform privado.exigir_funcion(v_g, 'resultado_2');
  update public.gastos_fijos_cambios set visto_en = now(), visto_por = v_e.id where id = p_cambio_id and gimnasio_id = v_g and visto_en is null;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'Ese aviso ya estaba visto' using errcode = '22023'; end if;
end $$;

-- ── Morosidad: lo que se debe hoy (cuotas vencidas sin cobrar), como número propio ──
create or replace function public.morosidad_resultado(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_zona text; v_hoy date; v_deben int; v_monto numeric; v_activos int; v_mas_viejo timestamptz; v_cobrado numeric; v_mes date;
begin
  perform privado.exigir_resultado(p_gimnasio_id);
  perform privado.exigir_funcion(p_gimnasio_id, 'resultado_2');
  select g.zona_horaria into v_zona from public.gimnasios g where g.id = p_gimnasio_id;
  v_hoy := privado.dia_local(now(), v_zona);
  v_mes := date_trunc('month', v_hoy)::date;
  select count(distinct c.socio_id), coalesce(sum(c.monto), 0), min(c.vence) into v_deben, v_monto, v_mas_viejo
    from privado.cobros_pendientes(p_gimnasio_id, now(), privado.medianoche(v_hoy, v_zona), privado.medianoche((v_mes + interval '1 month')::date, v_zona)) c where c.que = 'debe';
  select count(*) into v_activos from public.socios s where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null;
  v_cobrado := privado.cobrado_entre(p_gimnasio_id, privado.medianoche(v_mes, v_zona), now());
  return jsonb_build_object('socios_que_deben', v_deben, 'monto_adeudado', v_monto, 'socios_activos', v_activos,
    'pct_socios', case when v_activos > 0 then round(100.0 * v_deben / v_activos, 1) end,
    'pct_sobre_lo_facturable', case when v_cobrado + v_monto > 0 then round(100.0 * v_monto / (v_cobrado + v_monto), 1) end,
    'cobrado_mes', v_cobrado, 'debe_desde', v_mas_viejo);
end $$;

-- ── Todos los años: mes a mes desde el primer movimiento, y el total de cada año ──
create or replace function public.resultado_todo(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_zona text; v_actual date; v_primero date; v_meses jsonb; v_anios jsonb;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'resultado_2');
  select g.zona_horaria into v_zona from public.gimnasios g where g.id = p_gimnasio_id;
  v_actual := date_trunc('month', privado.dia_local(now(), v_zona))::date;
  select date_trunc('month', least(
           coalesce((select min(p.aprobado_en at time zone v_zona) from public.pagos p where p.gimnasio_id = p_gimnasio_id and p.estado = 'aprobado'), now()),
           coalesce((select min(x.mes)::timestamp from public.gastos x where x.gimnasio_id = p_gimnasio_id and x.anulado_en is null), now())))::date into v_primero;
  v_primero := greatest(v_primero, (v_actual - interval '119 months')::date);
  select coalesce(jsonb_agg(jsonb_build_object('mes', q.m, 'entro', e.entro, 'salio', e.salio, 'quedo', e.entro - e.salio) order by q.m), '[]'::jsonb) into v_meses
    from generate_series(v_primero, v_actual, interval '1 month') mm(m0), lateral (select m0::date m) q,
         lateral (select privado.cobrado_entre(p_gimnasio_id, privado.medianoche(q.m, v_zona), least(now(), privado.medianoche((q.m + interval '1 month')::date, v_zona))) entro,
                         (select coalesce(sum(x.monto), 0) from public.gastos x where x.gimnasio_id = p_gimnasio_id and x.mes = q.m and x.anulado_en is null)
                         + (select coalesce(sum(f.monto), 0) from public.gastos_fijos f where f.gimnasio_id = p_gimnasio_id and f.anulado_en is null and f.desde <= q.m and (f.hasta is null or f.hasta >= q.m)) salio) e;
  select coalesce(jsonb_agg(jsonb_build_object('anio', a.anio, 'entro', a.entro, 'salio', a.salio, 'quedo', a.entro - a.salio, 'meses', a.meses) order by a.anio), '[]'::jsonb) into v_anios
    from (select extract(year from (x->>'mes')::date)::int anio, sum((x->>'entro')::numeric) entro, sum((x->>'salio')::numeric) salio, count(*) meses
            from jsonb_array_elements(v_meses) x group by 1) a;
  return jsonb_build_object('desde', v_primero, 'meses', v_meses, 'anios', v_anios);
end $$;

revoke all on function public.cambios_gastos_fijos(uuid), public.visto_cambio_gasto_fijo(uuid), public.morosidad_resultado(uuid), public.resultado_todo(uuid) from public, anon, authenticated;
grant execute on function public.cambios_gastos_fijos(uuid), public.visto_cambio_gasto_fijo(uuid), public.morosidad_resultado(uuid), public.resultado_todo(uuid) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.cambios_gastos_fijos(uuid)', 'public.visto_cambio_gasto_fijo(uuid)', 'public.morosidad_resultado(uuid)', 'public.resultado_todo(uuid)', 'privado.anotar_cambio_gasto_fijo()'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not exists (select 1 from pg_trigger where tgname = 'gastos_fijos_aviso') then raise exception 'Verificación: falta el aviso de gastos fijos'; end if;
end $v$;
