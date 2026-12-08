-- Vuelta 3 · 2 (8/12) · El primer mes del socio nuevo: días 1, 7, 14 y 30, con el WhatsApp escrito, en Para hacer hoy. Llave primer_mes.
-- Todo calculado de las suscripciones; "hecho" es el aviso anotado (avisos_enviados), con la misma referencia que Avisos de hoy.
do $g$ begin
  if to_regprocedure('public.marcar_avisado(uuid, text, text)') is null or to_regprocedure('privado.para_hacer_hoy_con(uuid, jsonb)') is null
     or to_regprocedure('privado.funcion_activa(uuid, text)') is null then raise exception 'Guarda: faltan avisos, Para hacer hoy o las llaves'; end if;
end $g$;

-- ── La llave: prendida en los [demo], apagada en los gimnasios reales ──
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''primer_mes''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''primer_mes'', ''titulo'', ''Primer mes del socio nuevo'', ''plata'', false,\n'
      || E'      ''explicacion'', ''En Para hacer hoy: a los nuevos, la bienvenida (día 1), ¿cómo te fue? (día 7), la invitación a una clase (día 14) y la renovación (día 30), con el mensaje ya escrito.'',\n'
      || E'      ''novedad'', ''Para hacer hoy dice qué hacer con cada socio nuevo en su primer mes, con el WhatsApp ya escrito.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;
insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'primer_mes', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

alter table public.avisos_enviados drop constraint if exists avisos_enviados_clave_check;
alter table public.avisos_enviados add constraint avisos_enviados_clave_check
  check (clave in ('por_vencer', 'vencido', 'no_viene', 'cumpleanos', 'comprobante_rechazado', 'clase_cancelada', 'bienvenida', 'primera_semana', 'primer_mes', 'resena', 'invitacion_clase'));

create or replace function privado.primer_mes_de(p_gimnasio_id uuid, p_momento timestamptz) returns jsonb
language sql stable security definer set search_path = '' as $$
  with g as (select g.zona_horaria as zona, g.nombre, privado.dia_local(p_momento, g.zona_horaria) as hoy from public.gimnasios g where g.id = p_gimnasio_id),
  nuevos as (
    select s.id, s.nombre, s.apellido, s.telefono, s.responsable_telefono, s.fecha_nacimiento, min((su.inicio at time zone g.zona)::date) as primero
      from g join public.socios s on s.gimnasio_id = p_gimnasio_id join public.suscripciones su on su.socio_id = s.id
     where s.dado_de_baja_en is null and s.importacion_id is null and s.no_escribirle_en is null
     group by s.id),
  pasos as (
    select n.*, g.zona, g.nombre as gimnasio, p.dia, p.clave, p.titulo, p.texto
      from nuevos n cross join g
      join (values
        (1, 0, 5, 'bienvenida', 'Darle la bienvenida', 'Hola {nombre}! Bienvenido a {gimnasio}. Cualquier duda con los horarios o las clases, escribinos.'),
        (7, 6, 12, 'primera_semana', 'Preguntarle cómo le fue', 'Hola {nombre}! ¿Cómo te fue en tu primera semana en {gimnasio}?'),
        (14, 13, 28, 'invitacion_clase', 'Invitarlo a una clase', 'Hola {nombre}! ¿Querés venir a una clase en {gimnasio} esta semana? Decime qué día te queda bien.'),
        (30, 29, 36, 'primer_mes', 'Hablarle de la renovación', 'Hola {nombre}! Ya cumplís tu primer mes en {gimnasio}. ¿Seguimos? Si querés te paso cómo renovar.')
      ) p(dia, desde, hasta, clave, titulo, texto) on g.hoy - n.primero between p.desde and p.hasta)
  select coalesce(jsonb_agg(jsonb_build_object(
           'socio_id', x.id, 'nombre', trim(x.nombre || ' ' || x.apellido), 'dia', x.dia, 'clave', x.clave, 'titulo', x.titulo, 'referencia', x.primero::text,
           'telefono', privado.celular_aviso(x.telefono, x.responsable_telefono, x.fecha_nacimiento, privado.dia_local(p_momento, x.zona)),
           'mensaje', privado.armar_mensaje(x.texto, jsonb_build_object('nombre', x.nombre, 'gimnasio', x.gimnasio)),
           'cobrar', x.dia = 30)
         order by x.dia, x.nombre), '[]'::jsonb)
    from pasos x
   where not exists (select 1 from public.avisos_enviados a where a.gimnasio_id = p_gimnasio_id and a.socio_id = x.id and a.clave = x.clave and a.referencia = x.primero::text)
$$;
revoke all on function privado.primer_mes_de(uuid, timestamptz) from public, anon, authenticated;

create or replace function public.primer_mes_pendientes(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'primer_mes');
  return privado.primer_mes_de(p_gimnasio_id, now());
end $$;
revoke all on function public.primer_mes_pendientes(uuid) from public, anon, authenticated;
grant execute on function public.primer_mes_pendientes(uuid) to authenticated, service_role;

do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('public.marcar_avisado(uuid, text, text)'::regprocedure);
  if position('invitacion_clase' in d) = 0 then
    n := replace(d, '''primer_mes'', ''resena''', '''primer_mes'', ''resena'', ''invitacion_clase''');
    if n = d then raise exception 'Guarda: marcar_avisado no tiene lo que se esperaba'; end if;
    execute n;
  end if;
  d := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''primer_mes_pendientes''' in d) = 0 then
    n := replace(d, '''prospectos_panel'',', '''prospectos_panel'',''primer_mes_pendientes'',');
    if n = d then raise exception 'Guarda: lote_lecturas no tiene prospectos_panel'; end if;
    execute n;
  end if;
  d := pg_get_functiondef('privado.para_hacer_hoy_con(uuid, jsonb)'::regprocedure);
  if position('primer_mes_de' in d) = 0 then
    n := replace(d, '  return salida;', '  if privado.funcion_activa(p_gimnasio_id, ''primer_mes'') then
    cant := jsonb_array_length(privado.primer_mes_de(p_gimnasio_id, now()));
    if cant > 0 then
      salida := salida || jsonb_build_array(jsonb_build_object(''clave'', ''primer_mes'', ''emoji'', ''🌱'', ''titulo'', ''Primer mes de los nuevos'',
        ''texto'', cant || case when cant = 1 then '' socio nuevo para acompañar hoy'' else '' socios nuevos para acompañar hoy'' end,
        ''cantidad'', cant, ''href'', ''/tareas'', ''cobrar'', false));
    end if;
  end if;
  return salida;');
    if n = d then raise exception 'Guarda: para_hacer_hoy_con no termina como se esperaba'; end if;
    execute n;
  end if;
end $m$;

do $v$
begin
  if has_function_privilege('anon', 'public.primer_mes_pendientes(uuid)', 'execute') then raise exception 'Verificación: quedó para anon'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio x join public.gimnasios g on g.id = x.gimnasio_id
              where not g.es_demo and x.clave = 'primer_mes' and x.activa) then
    raise exception 'Verificación: primer_mes quedó prendida en un gimnasio real'; end if;
end $v$;
