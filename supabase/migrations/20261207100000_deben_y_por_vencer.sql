-- Plata (aprobado por Mateo el 7/12) · P1, P2 y P11.
--   P1  "Vence hoy" de Plata en juego y Para hacer hoy era quien venció AYER (cubierto_hasta es el fin semiabierto: hoy 00:00 ya está vencido).
--   P2  Una sola definición de "deben", "vence hoy" y "por vencer" (la de Retención), también en Socios, Inicio y la plata en juego.
--   P11 Quien está al día pero fuera del horario de su plan no se cuenta ni se pinta como vencido en Socios.
-- No cambia quién entra: calcular_acceso no se toca.

do $g$
begin
  if to_regprocedure('privado.cobros_pendientes(uuid, timestamptz, timestamptz, timestamptz)') is null then raise exception 'Guarda: falta cobros_pendientes'; end if;
  if to_regprocedure('privado.retencion_nucleo(uuid, timestamptz, jsonb, boolean, text[])') is null then raise exception 'Guarda: falta retencion_nucleo'; end if;
end $g$;

-- La misma clasificación que retencion_nucleo para quienes deben, vencen hoy o están por vencer, sin lo caro (visitas, mensajes).
-- La prueba plata-deben.test.mjs compara las dos socio por socio: si una cambia, la otra tiene que cambiar.
create or replace function privado.cuota_estado(p_gimnasio_id uuid, p_momento timestamptz)
returns table (socio_id uuid, grupo text)
language sql stable set search_path = '' as $$
with
g as materialized (
  select gi.zona_horaria as zona, c.dias_aviso, c.retencion_dias_vencido, c.retencion_dias_se_fue, coalesce(c.plan_familiar_activo, false) as familiar,
         (p_momento at time zone gi.zona_horaria)::date as hoy
    from public.gimnasios gi join public.configuracion_gimnasio c on c.gimnasio_id = gi.id where gi.id = p_gimnasio_id),
sus as (
  select distinct on (s.socio_id) s.socio_id, s.id, s.baja_en
    from public.suscripciones s, g
   where s.gimnasio_id = p_gimnasio_id and s.inicio <= p_momento and (s.baja_en is null or s.baja_en > p_momento - make_interval(days => g.retencion_dias_se_fue))
   order by s.socio_id, (s.baja_en is null) desc, s.inicio desc),
base as (
  select so.id, so.cubierto_hasta,
         (select min(s2.inicio) from public.suscripciones s2 where s2.gimnasio_id = p_gimnasio_id and s2.socio_id = so.id) as primer_inicio
    from public.socios so
    join sus su on su.socio_id = so.id
    cross join g
    left join public.grupos_familiares gf on gf.id = so.grupo_familiar_id
   where so.gimnasio_id = p_gimnasio_id
     and (so.dado_de_baja_en is null or so.dado_de_baja_en > p_momento)
     and (su.baja_en is null or su.baja_en > p_momento)
     and not (g.familiar and gf.titular_id is not null and gf.titular_id <> so.id)
     and not exists (select 1 from public.congelamientos z where z.suscripcion_id = su.id and z.anulado_en is null
                       and z.desde <= p_momento and coalesce(z.hasta_real, z.hasta_prevista) > p_momento)
     and not exists (select 1 from public.suspensiones x where x.socio_id = so.id and x.desde <= p_momento
                       and (x.hasta is null or x.hasta > p_momento) and (x.levantada_en is null or x.levantada_en > p_momento))),
estado as (
  select b.id, b.cubierto_hasta, b.primer_inicio,
         case when b.cubierto_hasta > p_momento and exists (select 1 from public.coberturas c where c.gimnasio_id = p_gimnasio_id and c.socio_id = b.id
                     and c.anulada_en is null and c.desde <= p_momento and c.hasta > p_momento)
              -- El fin del tramo corrido en el que está hoy.
              then (select min(c.hasta) from public.coberturas c where c.gimnasio_id = p_gimnasio_id and c.socio_id = b.id and c.anulada_en is null and c.hasta > p_momento
                       and not exists (select 1 from public.coberturas d where d.gimnasio_id = p_gimnasio_id and d.socio_id = b.id and d.anulada_en is null
                                         and d.desde <= c.hasta and d.hasta > c.hasta)) end as fin_actual,
         coalesce(b.cubierto_hasta > p_momento, false) and exists (select 1 from public.coberturas c where c.gimnasio_id = p_gimnasio_id and c.socio_id = b.id
                     and c.anulada_en is null and c.desde > p_momento) as tiene_futuro
    from base b)
select e.id,
       case when e.fin_actual is null then 'deben'
            when ((e.fin_actual - interval '1 microsecond') at time zone g.zona)::date = g.hoy then 'vence_hoy'
            else 'por_vencer' end
  from estado e cross join g
 where (e.fin_actual is null and not e.tiene_futuro
        and g.hoy - (coalesce(e.cubierto_hasta, e.primer_inicio) at time zone g.zona)::date <= g.retencion_dias_vencido)
    or (e.fin_actual is not null and ((e.fin_actual - interval '1 microsecond') at time zone g.zona)::date - g.hoy <= g.dias_aviso)
$$;
revoke all on function privado.cuota_estado(uuid, timestamptz) from public, anon, authenticated;

-- El grupo de Socios: la cuota manda; lo demás lo dice la puerta (un "por vencer" que no es de cuota, como un pack, está al día).
create or replace function privado.grupo_socio(p_cuota text, p_puerta text) returns text
language sql immutable set search_path = '' as $$
  select coalesce(p_cuota, case when p_puerta = 'por_vencer' then 'al_dia' else p_puerta end)
$$;
revoke all on function privado.grupo_socio(text, text) from public, anon, authenticated;

-- P11: fuera del horario de su plan no es "vencido" (si además debe, la cuota lo pone en "deben").
create or replace function privado.grupo_estado(p_color text, p_motivo text) returns text
language sql immutable set search_path = '' as $$
  select case when p_motivo = 'congelada' then 'en_pausa'
              when p_motivo = 'fuera_de_franja' then 'al_dia'
              when p_color = 'verde' then 'al_dia'
              when p_color in ('amarillo', 'naranja') then 'por_vencer'
              when p_color = 'rojo' then 'vencidos'
              else 'sin_plan' end
$$;
revoke all on function privado.grupo_estado(text, text) from public, anon, authenticated;

-- Plata en juego, "Para hacer hoy" y "Si cobrás lo que falta".
create or replace function privado.cobros_pendientes(p_gimnasio_id uuid, p_momento timestamptz, p_desde timestamptz, p_hasta timestamptz)
returns table (socio_id uuid, nombre text, telefono text, que text, vence timestamptz, monto numeric, plan text)
language sql stable set search_path = '' as $$
  with q as materialized (select * from privado.cuota_estado(p_gimnasio_id, p_momento)),
  elegidos as (
    select q.socio_id, case q.grupo when 'deben' then 'debe' else 'vence' end as que from q where q.grupo in ('deben', 'vence_hoy')
    union
    -- Con una ventana de más de un día ("hasta fin de mes"), también los que vencen después de hoy y antes de p_hasta.
    select s.id, 'vence' from public.socios s
     where p_hasta > p_desde + interval '25 hours' and s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null
       and s.cubierto_hasta > p_desde and s.cubierto_hasta <= p_hasta
       and not exists (select 1 from q where q.socio_id = s.id and q.grupo in ('deben', 'vence_hoy')))
  select s.id, trim(s.nombre || ' ' || s.apellido), s.telefono, x.que, s.cubierto_hasta, m.monto, m.plan
    from elegidos x
    join public.socios s on s.id = x.socio_id and s.gimnasio_id = p_gimnasio_id
    cross join lateral privado.monto_socio(s.id, p_momento) m
$$;
revoke all on function privado.cobros_pendientes(uuid, timestamptz, timestamptz, timestamptz) from public, anon, authenticated;

do $m$
declare d text; n text;
begin
  -- Inicio: "Por vencer" cuenta lo mismo que la pestaña Por vencer y que Socios (todo lo que viene después de hoy dentro del aviso).
  d := pg_get_functiondef('public.numeros_inicio(uuid, uuid)'::regprocedure);
  if position('r.dias >= 1)' in d) = 0 then
    n := replace(d, 'r.dias between 1 and 7)', 'r.dias >= 1)');
    n := replace(n, '🟡|Vencen esta semana', '🟡|Por vencer');
    if n = d then raise exception 'Guarda: numeros_inicio no tiene lo que se esperaba'; end if;
    execute n;
  end if;

  d := pg_get_functiondef('privado.filtros_socios_calc(uuid, timestamptz, uuid)'::regprocedure);
  if position('privado.cuota_estado' in d) = 0 then
    n := replace(d, 'with activos as (select a.socio_id as id, a.creado_en, a.grupo from privado.filtros_socios_grupos(p_gimnasio_id, p_momento, p_sede_id) a)',
      'with cuota as materialized (select * from privado.cuota_estado(p_gimnasio_id, p_momento)),
  activos as (select a.socio_id as id, a.creado_en, privado.grupo_socio(q.grupo, a.grupo) as grupo
                from privado.filtros_socios_grupos(p_gimnasio_id, p_momento, p_sede_id) a left join cuota q on q.socio_id = a.socio_id)');
    n := replace(n, '''vencidos'', count(*) filter (where grupo = ''vencidos''),', '''vencidos'', count(*) filter (where grupo = ''vencidos''), ''deben'', count(*) filter (where grupo = ''deben''), ''vence_hoy'', count(*) filter (where grupo = ''vence_hoy''),');
    if position('privado.cuota_estado' in n) = 0 or position('''deben''' in n) = 0 then raise exception 'Guarda: filtros_socios_calc no tiene lo que se esperaba'; end if;
    execute n;
  end if;

  -- La puerta rápida de los filtros: la franja horaria sola no pone a un socio cubierto en rojo.
  d := pg_get_functiondef('privado.filtros_socios_grupos(uuid, timestamptz, uuid)'::regprocedure);
  if position('franja_sola' in d) = 0 then
    n := replace(d, 'as rojo_plan,', 'as rojo_plan,
         (s.franja_no and not s.sede_no and not (s.max_semana is not null and coalesce(w.n, 0) >= s.max_semana)) as franja_sola,');
    -- Rama cubierta y rama de tolerancia: igual que grupo_estado con 'fuera_de_franja'.
    n := replace(n, 'case when b.rojo_plan then ''vencidos''
                  when ((h.hasta', 'case when b.franja_sola then ''al_dia'' when b.rojo_plan then ''vencidos''
                  when ((h.hasta');
    n := replace(n, 'then case when b.rojo_plan then ''vencidos'' else ''por_vencer'' end', 'then case when b.franja_sola then ''al_dia'' when b.rojo_plan then ''vencidos'' else ''por_vencer'' end');
    if (length(n) - length(replace(n, 'when b.franja_sola then', ''))) / length('when b.franja_sola then') <> 2 then raise exception 'Guarda: filtros_socios_grupos no tiene las dos ramas que se esperaban'; end if;
    execute n;
  end if;

  d := pg_get_functiondef('public.buscar_socios(uuid, text, integer, uuid, text, uuid, text)'::regprocedure);
  if position('privado.cuota_estado' in d) = 0 then
    n := replace(d, 'p_estado in (''al_dia'', ''por_vencer'', ''vencidos'', ''en_pausa'', ''sin_plan'')', 'p_estado in (''al_dia'', ''vence_hoy'', ''por_vencer'', ''deben'', ''vencidos'', ''en_pausa'', ''sin_plan'')');
    n := replace(n, 'v.color, v.texto, v.puede
      from', 'v.color, v.texto, v.puede, v.motivo
      from');
    n := replace(n, 'where not por_estado or privado.grupo_estado(v.color, v.motivo) = p_estado',
      'where not por_estado or case when p_estado in (''deben'', ''vence_hoy'', ''por_vencer'')
            then s.id in (select q.socio_id from privado.cuota_estado(p_gimnasio_id, now()) q where q.grupo = p_estado)
            else s.id not in (select q.socio_id from privado.cuota_estado(p_gimnasio_id, now()) q)
                 and privado.grupo_socio(null, privado.grupo_estado(v.color, v.motivo)) = p_estado end');
    n := replace(n, 's.color, s.texto, s.puede, s.baja,',
      -- P11: cubierto y fuera de su franja: se dice, sin rojo (la puerta no cambia: ahí sigue sin poder entrar a esta hora).
      'case when s.motivo = ''fuera_de_franja'' and s.cubierto_hasta > now() then ''gris'' else s.color end,
         case when s.motivo = ''fuera_de_franja'' and s.cubierto_hasta > now() then ''Fuera de su horario'' else s.texto end, s.puede, s.baja,');
    if position('privado.cuota_estado' in n) = 0 or position('Fuera de su horario' in n) = 0 or position('v.puede, v.motivo' in n) = 0 then raise exception 'Guarda: buscar_socios no tiene lo que se esperaba'; end if;
    execute n;
  end if;

  d := pg_get_functiondef('privado.exportar_socios_calc(uuid, timestamptz, uuid, text, uuid, text, uuid, text, integer, integer)'::regprocedure);
  if position('privado.cuota_estado' in d) = 0 then
    n := replace(d, 'p_estado in (''al_dia'', ''por_vencer'', ''vencidos'', ''en_pausa'', ''sin_plan'')', 'p_estado in (''al_dia'', ''vence_hoy'', ''por_vencer'', ''deben'', ''vencidos'', ''en_pausa'', ''sin_plan'')');
    n := replace(n, 'and (not por_estado or (select privado.grupo_estado(x.color, x.motivo) from privado.calcular_acceso(s.id, p_momento, p_sede_id) x) = p_estado)',
      'and (not por_estado or case when p_estado in (''deben'', ''vence_hoy'', ''por_vencer'')
            then s.id in (select q.socio_id from privado.cuota_estado(p_gimnasio_id, p_momento) q where q.grupo = p_estado)
            else s.id not in (select q.socio_id from privado.cuota_estado(p_gimnasio_id, p_momento) q)
                 and (select privado.grupo_socio(null, privado.grupo_estado(x.color, x.motivo)) from privado.calcular_acceso(s.id, p_momento, p_sede_id) x) = p_estado end)');
    if position('privado.cuota_estado' in n) = 0 then raise exception 'Guarda: exportar_socios_calc no tiene lo que se esperaba'; end if;
    execute n;
  end if;
end $m$;

do $v$
begin
  if position('privado.cuota_estado' in pg_get_functiondef('privado.cobros_pendientes(uuid, timestamptz, timestamptz, timestamptz)'::regprocedure)) = 0 then
    raise exception 'Verificación: cobros_pendientes no usa la definición única'; end if;
  if has_function_privilege('authenticated', 'privado.cuota_estado(uuid, timestamptz)', 'execute') then raise exception 'Verificación: cuota_estado quedó expuesta'; end if;
end $v$;
