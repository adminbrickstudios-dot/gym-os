-- Integridad por gimnasio (19/12, etapa 15) · Lo que pide el chequeo del proyecto (REGLA 2): toda clave foránea entre tablas con gimnasio_id incluye gimnasio_id
-- (así una fila de un club NUNCA puede apuntar a una de otro) y todo unique es por gimnasio. Corrige las tablas nuevas de las etapas 6 a 15:
-- beneficios_referido, cambios_plan_programados, combos_componentes, movimientos_clase, movimientos_stock, objetivos_socio, pagos_adelantados, pantallas_puerta,
-- preferencias_socio, puerta_rojos, socios (sede), transferencias_sede_socio, tv_ajustes, tv_promos; y los tres unique sin gimnasio_id; y inversion_campana.monto a numeric(12,2).
-- Se hace con lo que haya en la base (no con una lista fija): cada FK de una sola columna hacia el id de una tabla con gimnasio_id pasa a (gimnasio_id, columna) → (gimnasio_id, id),
-- con la misma acción al borrar (SET NULL solo anula la columna, no el gimnasio_id). Idempotente: sin nada para corregir, no hace nada. Si alguna fila ya apuntara a otro club, FALLA (y se avisa).
do $g$ begin
  if to_regclass('public.socios') is null or to_regclass('public.sedes') is null then raise exception 'Guarda: faltan socios o sedes'; end if;
end $g$;

do $fk$
declare r record; v_col text; v_pcol text; v_accion text; v_uq boolean; n int := 0;
begin
  for r in
    select con.oid as con_oid, con.conname, c.oid as tabla_oid, c.relname as tabla, rf.oid as ref_oid, rf.relname as ref, con.conkey[1] as col_n, con.confkey[1] as pcol_n, con.confdeltype
      from pg_constraint con
      join pg_class c on c.oid = con.conrelid join pg_namespace cn on cn.oid = c.relnamespace
      join pg_class rf on rf.oid = con.confrelid join pg_namespace rn on rn.oid = rf.relnamespace
     where con.contype = 'f' and cn.nspname = 'public' and rn.nspname = 'public' and rf.relname <> 'gimnasios'
       and cardinality(con.conkey) = 1
       and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'gimnasio_id' and not a.attisdropped)
       and exists (select 1 from pg_attribute a where a.attrelid = rf.oid and a.attname = 'gimnasio_id' and not a.attisdropped)
     order by con.conname
  loop
    select a.attname into v_col from pg_attribute a where a.attrelid = r.tabla_oid and a.attnum = r.col_n;
    select a.attname into v_pcol from pg_attribute a where a.attrelid = r.ref_oid and a.attnum = r.pcol_n;
    continue when v_col = 'gimnasio_id' or v_pcol <> 'id';
    -- La tabla de destino necesita un unique (gimnasio_id, id) para poder apuntarle.
    select exists (select 1 from pg_index x where x.indrelid = r.ref_oid and x.indisunique and x.indpred is null and x.indnatts = 2
                      and (select array_agg(a.attname::text order by a.attname::text) from unnest(x.indkey) k join pg_attribute a on a.attrelid = r.ref_oid and a.attnum = k) = array['gimnasio_id', 'id']) into v_uq;
    if not v_uq then execute format('create unique index if not exists %I on public.%I (gimnasio_id, id)', r.ref || '_gimnasio_id_id_uq', r.ref); end if;
    v_accion := case r.confdeltype when 'c' then 'on delete cascade' when 'n' then format('on delete set null (%I)', v_col) when 'd' then format('on delete set default (%I)', v_col) when 'r' then 'on delete restrict' else '' end;
    execute format('alter table public.%I drop constraint %I', r.tabla, r.conname);
    execute format('alter table public.%I add constraint %I foreign key (gimnasio_id, %I) references public.%I (gimnasio_id, id) %s', r.tabla, r.conname, v_col, r.ref, v_accion);
    n := n + 1;
  end loop;
  raise notice 'Claves foráneas pasadas a compuestas: %', n;
end $fk$;

-- Unique por gimnasio (misma regla, parcial donde ya lo era). Se crean primero los nuevos y después se sacan los viejos.
do $uq$
begin
  if to_regclass('public.cambios_plan_programados') is not null then
    create unique index if not exists cambios_plan_programados_uno_por_socio_g on public.cambios_plan_programados (gimnasio_id, socio_id) where aplicado_en is null and anulado_en is null;
    drop index if exists public.cambios_plan_programados_uno_por_socio;
    alter index public.cambios_plan_programados_uno_por_socio_g rename to cambios_plan_programados_uno_por_socio;
  end if;
  if to_regclass('public.movimientos_clase') is not null then
    create unique index if not exists movimientos_clase_nueva_g on public.movimientos_clase (gimnasio_id, clase_nueva_id);
    drop index if exists public.movimientos_clase_nueva;
    alter index public.movimientos_clase_nueva_g rename to movimientos_clase_nueva;
  end if;
  if to_regclass('public.pagos_adelantados') is not null then
    create unique index if not exists pagos_adelantados_una_venta_g on public.pagos_adelantados (gimnasio_id, venta_id);
    drop index if exists public.pagos_adelantados_una_venta;
    alter index public.pagos_adelantados_una_venta_g rename to pagos_adelantados_una_venta;
  end if;
  if to_regclass('public.inversion_campana') is not null then
    alter table public.inversion_campana alter column monto type numeric(12, 2);
  end if;
end $uq$;

do $v$
declare n int;
begin
  select count(*) into n from pg_constraint con join pg_class c on c.oid = con.conrelid join pg_namespace cn on cn.oid = c.relnamespace join pg_class rf on rf.oid = con.confrelid join pg_namespace rn on rn.oid = rf.relnamespace
   where con.contype = 'f' and cn.nspname = 'public' and rn.nspname = 'public' and rf.relname <> 'gimnasios'
     and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'gimnasio_id') and exists (select 1 from pg_attribute a where a.attrelid = rf.oid and a.attname = 'gimnasio_id')
     and not exists (select 1 from unnest(con.conkey) k join pg_attribute a on a.attrelid = c.oid and a.attnum = k where a.attname = 'gimnasio_id');
  if n > 0 then raise exception 'Verificación: quedan % claves foráneas sin gimnasio_id', n; end if;
end $v$;
