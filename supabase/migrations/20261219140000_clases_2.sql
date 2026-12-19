-- Clases (19/12, etapa 8 del plan) · estadísticas (ocupación por clase y horario, las que se llenan y las que no, faltas, presentes por profe)
-- y copiar una semana de clases únicas a otra. Detrás de la llave "clases_2": prendida en los [demo], apagada en los reales. Aditiva.
-- Ya existían: lista de espera automática, reemplazo de profe, cancelar clase con aviso, bloqueo por faltas, clase de prueba, ocupación por horario.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.clases') is null or to_regclass('public.reservas') is null or to_regclass('public.asistencias') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, las clases, las reservas o las asistencias';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''clases_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''clases_2'', ''titulo'', ''Estadísticas de clases'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Qué clases se llenan y cuáles no, las faltas y los presentes por profe; y copiar una semana de clases a otra.'',\n'
      || E'      ''novedad'', ''Ahora Clases tiene estadísticas: ocupación por clase y horario, faltas y presentes por profe, y podés copiar una semana a otra.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'clases_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

-- Estadísticas del período (clases ya dadas, no canceladas). Ocupación = anotados confirmados / cupo. Falta = anotado confirmado sin presente.
create or replace function public.estadisticas_clases(p_gimnasio_id uuid, p_desde date, p_hasta date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare zona text; slots jsonb; profes jsonb;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'clases_2');
  if p_desde is null or p_hasta is null or p_hasta < p_desde or p_hasta - p_desde > 400 then raise exception 'El período no es válido' using errcode = '22023'; end if;
  select zona_horaria into zona from public.gimnasios where id = p_gimnasio_id;
  create temp table if not exists _est_clases (clase_id uuid, actividad text, dow int, hora text, cupo int, anotados int, presentes int, faltas int, profe_id uuid) on commit drop;
  truncate _est_clases;
  insert into _est_clases
  select c.id, a.nombre, extract(isodow from c.inicio at time zone zona)::int, to_char(c.inicio at time zone zona, 'HH24:MI'), c.cupo,
         (select count(*)::int from public.reservas r where r.clase_id = c.id and r.gimnasio_id = c.gimnasio_id and r.estado = 'confirmada'),
         (select count(*)::int from public.asistencias x where x.clase_id = c.id and x.gimnasio_id = c.gimnasio_id and x.anulada_en is null),
         (select count(*)::int from public.reservas r where r.clase_id = c.id and r.gimnasio_id = c.gimnasio_id and r.estado = 'confirmada'
            and not exists (select 1 from public.asistencias x where x.clase_id = c.id and x.socio_id = r.socio_id and x.anulada_en is null)
            and not exists (select 1 from public.faltas_perdonadas fp where fp.reserva_id = r.id)),
         c.profe_id
  from public.clases c join public.actividades a on a.id = c.actividad_id and a.gimnasio_id = c.gimnasio_id
  where c.gimnasio_id = p_gimnasio_id and c.cancelada_en is null and c.fin <= now() and (c.inicio at time zone zona)::date between p_desde and p_hasta;
  select coalesce(jsonb_agg(s order by (s->>'ocupacion')::numeric desc nulls last, s->>'actividad'), '[]'::jsonb) into slots from (
    select jsonb_build_object('actividad', actividad, 'dow', dow, 'hora', hora, 'clases', count(*), 'cupo', sum(cupo), 'anotados', sum(anotados), 'presentes', sum(presentes), 'faltas', sum(faltas),
      'ocupacion', case when sum(cupo) > 0 then round(sum(anotados)::numeric / sum(cupo) * 100, 1) end,
      'sugerencia', case when count(*) >= 3 and sum(cupo) > 0 and sum(anotados)::numeric / sum(cupo) < 0.3 then 'mover'
                         when count(*) >= 3 and sum(cupo) > 0 and sum(anotados)::numeric / sum(cupo) >= 0.9 then 'llena' end) as s
    from _est_clases group by actividad, dow, hora) t;
  select coalesce(jsonb_agg(pf order by (pf->>'presentes')::int desc), '[]'::jsonb) into profes from (
    select jsonb_build_object('profe_id', e.profe_id, 'profe', coalesce(q.nombre, 'Sin profe'), 'clases', count(*), 'presentes', sum(e.presentes)) as pf
    from _est_clases e left join public.equipo q on q.id = e.profe_id and q.gimnasio_id = p_gimnasio_id group by e.profe_id, q.nombre) t;
  return jsonb_build_object('horarios', slots, 'profes', profes);
end $$;

-- Copiar la semana: las clases ÚNICAS (sin horario fijo y no canceladas) de la semana que arranca el lunes p_desde pasan a la que arranca p_hacia.
-- Lo que ya está en destino (misma actividad, sede y hora) no se duplica. Las clases fijas ya se repiten solas.
create or replace function public.copiar_semana_clases(p_gimnasio_id uuid, p_sede_id uuid, p_desde date, p_hacia date) returns int
language plpgsql security definer set search_path = '' as $$
declare zona text; dif int; n int;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'clases_2');
  if p_desde is null or p_hacia is null or extract(isodow from p_desde) <> 1 or extract(isodow from p_hacia) <> 1 then raise exception 'Las semanas arrancan un lunes' using errcode = '22023'; end if;
  if p_desde = p_hacia then raise exception 'Elegí dos semanas distintas' using errcode = '22023'; end if;
  if not exists (select 1 from public.sedes where id = p_sede_id and gimnasio_id = p_gimnasio_id) then raise exception 'Sin permiso o sede inexistente' using errcode = '42501'; end if;
  if p_hacia < (now() at time zone 'utc')::date - 1 then raise exception 'No se copia hacia una semana que ya pasó' using errcode = '22023'; end if;
  select zona_horaria into zona from public.gimnasios where id = p_gimnasio_id;
  dif := p_hacia - p_desde;
  insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo, profe_id)
  select c.gimnasio_id, c.sede_id, c.actividad_id, ((c.inicio at time zone zona) + make_interval(days => dif)) at time zone zona, ((c.fin at time zone zona) + make_interval(days => dif)) at time zone zona, c.cupo, c.profe_id
  from public.clases c
  where c.gimnasio_id = p_gimnasio_id and c.sede_id = p_sede_id and c.horario_id is null and c.cancelada_en is null
    and (c.inicio at time zone zona)::date >= p_desde and (c.inicio at time zone zona)::date < p_desde + 7
    and not exists (select 1 from public.clases d where d.gimnasio_id = c.gimnasio_id and d.sede_id = c.sede_id and d.actividad_id = c.actividad_id and d.cancelada_en is null
                      and d.inicio = ((c.inicio at time zone zona) + make_interval(days => dif)) at time zone zona);
  get diagnostics n = row_count;
  return n;
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.estadisticas_clases(uuid,date,date)', 'public.copiar_semana_clases(uuid,uuid,date,date)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $perm$;

do $v$
begin
  if position('''clases_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: clases_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'clases_2' and not g.es_demo) then
    raise exception 'Verificación: clases_2 no puede estar prendida en un gimnasio real';
  end if;
end $v$;
