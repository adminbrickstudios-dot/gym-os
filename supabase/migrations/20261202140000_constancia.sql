-- Vuelta grande · ítem 18 · Constancia. Ya estaban: la racha (racha_socio), la meta del mes del gimnasio (meta_visitas_mes) y las insignias
-- de "Mi año" (primera visita, 10, 50 y 100 visitas, 4 semanas seguidas…). Se suma:
--   · socios.meta_visitas_mes: la meta propia del socio (la pone él desde la app o el equipo); sin ella, la del gimnasio.
--   · Dos insignias: "Primera semana" (2 entradas en los 7 días desde la primera) y "Cumpleaños en el gimnasio" (entró el día de su cumple).
--   · ranking_constancia(gimnasio): las entradas del mes, nombre y la inicial del apellido; detrás de la llave ranking_constancia (APAGADA
--     para todos, también en los demo: es opcional y se prende a mano).
--   · logros_hoy(gimnasio): quién llegó hoy a 50 o 100 visitas o vino en su cumpleaños, para la recepción y la pantalla del gimnasio.
-- Todo se calcula de los ingresos: nada se guarda salvo la meta que eligió el socio. Aditiva.

do $g$
begin
  if to_regprocedure('public.progreso_inicio(uuid)') is null then raise exception 'Guarda: falta progreso_inicio'; end if;
  if to_regprocedure('public.resumen_app_socio(uuid, timestamptz)') is null then raise exception 'Guarda: falta resumen_app_socio'; end if;
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null then raise exception 'Guarda: falta el catálogo de funciones nuevas'; end if;
end $g$;

alter table public.socios add column if not exists meta_visitas_mes int;
do $c$ begin
  if not exists (select 1 from pg_constraint where conname = 'socios_meta_visitas_valida') then
    alter table public.socios add constraint socios_meta_visitas_valida check (meta_visitas_mes is null or meta_visitas_mes between 1 and 31);
  end if;
end $c$;

-- La meta del socio manda sobre la del gimnasio.
do $p$
declare def text := pg_get_functiondef('public.progreso_inicio(uuid)'::regprocedure);
        viejo text := '  select meta_visitas_mes into meta from public.configuracion_gimnasio where gimnasio_id = g;';
begin
  if position('s.meta_visitas_mes' in def) = 0 then
    if position(viejo in def) = 0 then raise exception 'Guarda: progreso_inicio cambió'; end if;
    def := replace(def, viejo, viejo || chr(10) || '  select coalesce(s.meta_visitas_mes, meta) into meta from public.socios s where s.id = p_socio_id;');
    execute def;
  end if;
end $p$;

create or replace function public.guardar_meta_socio(p_socio_id uuid, p_meta int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; n int;
begin
  select s.gimnasio_id into g from public.socios s where s.id = p_socio_id;
  if g is null then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  if p_socio_id not in (select privado.mis_socios()) then perform privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion']); end if;
  if p_meta is not null and (p_meta < 1 or p_meta > 31) then raise exception 'La meta es de 1 a 31 visitas en el mes.' using errcode = '22023'; end if;
  update public.socios set meta_visitas_mes = p_meta where id = p_socio_id;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar la meta'; end if;
  return jsonb_build_object('meta', coalesce(p_meta, (select c.meta_visitas_mes from public.configuracion_gimnasio c where c.gimnasio_id = g)), 'propia', p_meta is not null);
end $$;
revoke all on function public.guardar_meta_socio(uuid, int) from public, anon, authenticated;
grant execute on function public.guardar_meta_socio(uuid, int) to authenticated, service_role;

-- Dos insignias más en "Mi año".
do $r$
declare def text := pg_get_functiondef('public.resumen_app_socio(uuid, timestamptz)'::regprocedure);
        ancla text := '''lograda'', v_rutina_total >= 10)';
begin
  if position('primera_semana' in def) = 0 then
    if (length(def) - length(replace(def, ancla, ''))) / length(ancla) <> 1 then raise exception 'Guarda: resumen_app_socio cambió'; end if;
    def := replace(def, ancla, ancla || ',' || chr(10) ||
      '      jsonb_build_object(''clave'', ''primera_semana'', ''titulo'', ''Primera semana'', ''emoji'', ''🌱'', ''meta'', 2, ' ||
      '''avance'', least((select count(*) from unnest(vd) u(d) where d < (select min(x) from unnest(vd) x) + 7)::int, 2), ' ||
      '''lograda'', (select count(*) from unnest(vd) u(d) where d < (select min(x) from unnest(vd) x) + 7) >= 2),' || chr(10) ||
      '      jsonb_build_object(''clave'', ''cumple_en_el_gym'', ''titulo'', ''Cumpleaños en el gimnasio'', ''emoji'', ''🎂'', ''meta'', 1, ' ||
      '''avance'', case when exists (select 1 from unnest(vd) u(d) join public.socios sx on sx.id = p_socio_id where to_char(d, ''MM-DD'') = to_char(sx.fecha_nacimiento, ''MM-DD'')) then 1 else 0 end, ' ||
      '''lograda'', exists (select 1 from unnest(vd) u(d) join public.socios sx on sx.id = p_socio_id where to_char(d, ''MM-DD'') = to_char(sx.fecha_nacimiento, ''MM-DD'')))');
    execute def;
  end if;
end $r$;

-- Las entradas que cuentan, una por día local (como las insignias).
create or replace function privado.dias_con_entrada(p_socio_id uuid, p_zona text, p_hasta timestamptz)
returns table (dia date)
language sql stable set search_path = '' as $$
  select distinct privado.dia_local(i.momento, p_zona) from public.ingresos i
   where i.socio_id = p_socio_id and i.anulado_en is null and i.resultado in ('entro', 'entro_modo_aviso', 'forzado') and i.momento <= p_hasta;
$$;
revoke all on function privado.dias_con_entrada(uuid, text, timestamptz) from public, anon, authenticated;

-- Quién logró algo hoy: 50 o 100 días con entrada (hoy fue el número redondo) o vino en su cumpleaños. Equipo del gimnasio (no profe ni
-- socios: es para la recepción y la pantalla). Nombre y la inicial del apellido.
create or replace function privado.logros_del_dia(p_gimnasio_id uuid, p_momento timestamptz default now()) returns jsonb
language plpgsql stable set search_path = '' as $$
declare zona text; hoy date;
begin
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  hoy := privado.dia_local(p_momento, zona);
  return coalesce((select jsonb_agg(jsonb_build_object('socio_id', x.id, 'nombre', x.nombre, 'logro', x.logro) order by x.nombre) from (
    select s.id, trim(s.nombre || ' ' || coalesce(left(s.apellido, 1) || '.', '')) nombre,
           case when s.fecha_nacimiento is not null and to_char(s.fecha_nacimiento, 'MM-DD') = to_char(hoy, 'MM-DD') then 'cumple'
                when t.n = 100 then 'cien_visitas' when t.n = 50 then 'cincuenta_visitas' end logro
      from public.socios s
      cross join lateral (select count(*)::int n from privado.dias_con_entrada(s.id, zona, p_momento)) t
     where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null
       and exists (select 1 from public.ingresos i where i.socio_id = s.id and i.anulado_en is null and i.resultado in ('entro', 'entro_modo_aviso', 'forzado')
                     and privado.dia_local(i.momento, zona) = hoy and i.momento <= p_momento)
  ) x where x.logro is not null), '[]'::jsonb);
end $$;
revoke all on function privado.logros_del_dia(uuid, timestamptz) from public, anon, authenticated;

create or replace function public.logros_hoy(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  return privado.logros_del_dia(p_gimnasio_id, now());
end $$;
revoke all on function public.logros_hoy(uuid) from public, anon, authenticated;
grant execute on function public.logros_hoy(uuid) to authenticated, service_role;

-- El ranking del mes (opcional, apagado). Lo ve el equipo y los socios del gimnasio; nombre y la inicial del apellido.
create or replace function public.ranking_constancia(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare zona text; desde timestamptz;
begin
  if not exists (select 1 from public.socios s where s.gimnasio_id = p_gimnasio_id and s.id in (select privado.mis_socios())) then
    perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe']);
  end if;
  perform privado.exigir_funcion(p_gimnasio_id, 'ranking_constancia');
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  desde := privado.medianoche(date_trunc('month', privado.dia_local(now(), zona))::date, zona);
  return coalesce((select jsonb_agg(jsonb_build_object('puesto', x.puesto, 'nombre', x.nombre, 'visitas', x.n) order by x.puesto, x.nombre) from (
    select rank() over (order by count(distinct privado.dia_local(i.momento, zona)) desc)::int puesto,
           trim(s.nombre || ' ' || coalesce(left(s.apellido, 1) || '.', '')) nombre, count(distinct privado.dia_local(i.momento, zona))::int n
      from public.ingresos i join public.socios s on s.id = i.socio_id
     where i.gimnasio_id = p_gimnasio_id and i.anulado_en is null and i.resultado in ('entro', 'entro_modo_aviso', 'forzado') and i.momento >= desde
       and s.dado_de_baja_en is null
     group by s.id, s.nombre, s.apellido
     order by n desc limit 10) x), '[]'::jsonb);
end $$;
revoke all on function public.ranking_constancia(uuid) from public, anon, authenticated;
grant execute on function public.ranking_constancia(uuid) to authenticated, service_role;

-- La llave (apagada en todos).
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''ranking_constancia''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''ranking_constancia'', ''titulo'', ''Ranking de constancia'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Los 10 que más vinieron en el mes, con el nombre y la inicial del apellido, en la app y en la pantalla del gimnasio. Opcional.'',\n'
      || E'      ''novedad'', ''Podés mostrar el ranking de los que más vienen en el mes.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''logros_hoy''' in def) = 0 then
    if position('''sueldo_persona'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261202130000)'; end if;
    def := replace(def, '''sueldo_persona'']', '''sueldo_persona'',''logros_hoy'',''ranking_constancia'']');
    execute def;
  end if;
end $lote$;

do $v$
declare f text;
begin
  foreach f in array array['public.guardar_meta_socio(uuid, integer)', 'public.logros_hoy(uuid)', 'public.ranking_constancia(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if position('primera_semana' in pg_get_functiondef('public.resumen_app_socio(uuid, timestamptz)'::regprocedure)) = 0 then raise exception 'Verificación: faltan las insignias nuevas'; end if;
  if not exists (select 1 from jsonb_array_elements(privado.funciones_nuevas_catalogo()) c where c ->> 'clave' = 'ranking_constancia') then raise exception 'Verificación: falta la llave'; end if;
end $v$;
