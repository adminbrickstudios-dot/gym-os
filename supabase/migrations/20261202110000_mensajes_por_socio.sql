-- Vuelta grande · ítem 10 · Mensajes: una conversación por socio (la más nueva arriba, con su estado), y la bandeja y la conversación
-- abierta en un solo viaje (lote_lecturas). Aditiva: bandeja_mensajes y hilo_mensajes siguen como estaban (expandir y contraer).

do $g$
begin
  if to_regclass('public.hilos_socio') is null or to_regprocedure('privado.exigir_mensajes(uuid)') is null then
    raise exception 'Guarda: faltan los mensajes de socios (20261106005300)';
  end if;
  if to_regprocedure('public.lote_lecturas(jsonb)') is null then raise exception 'Guarda: falta lote_lecturas'; end if;
end $g$;

-- Una fila por socio. El estado es el de su hilo más nuevo; "sin responder" si alguno de sus hilos abiertos espera respuesta.
-- Filtro: abiertos = socios con algún hilo sin resolver; nuevo/en_curso/resuelto = socios con algún hilo en ese estado; null = todos.
create or replace function public.bandeja_por_socio(p_gimnasio_id uuid, p_estado text default 'abiertos', p_limite int default 100, p_desde int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare lim int := coalesce(p_limite, 100); des int := coalesce(p_desde, 0); filas jsonb; cuentas jsonb; total int;
begin
  perform privado.exigir_mensajes(p_gimnasio_id);
  if p_estado is not null and p_estado not in ('nuevo', 'en_curso', 'resuelto', 'abiertos') then raise exception 'Ese estado no existe' using errcode = '22023'; end if;
  if lim < 1 or lim > 200 then raise exception 'Se piden de 1 a 200 por vez.' using errcode = '22023'; end if;
  if des < 0 then raise exception 'El desde no puede ser negativo.' using errcode = '22023'; end if;

  with porsocio as (
    select h.socio_id,
           max(h.ultimo_en) as ultimo_en,
           count(*) as hilos,
           bool_or(h.ultimo_autor = 'socio' and h.estado <> 'resuelto') as sin_responder,
           bool_or(h.estado <> 'resuelto') as abierto,
           bool_or(h.estado = 'nuevo') as hay_nuevo,
           bool_or(h.estado = 'en_curso') as hay_en_curso,
           bool_or(h.estado = 'resuelto') as hay_resuelto
      from public.hilos_socio h where h.gimnasio_id = p_gimnasio_id group by h.socio_id
  ), elegidos as (
    select * from porsocio p
     where p_estado is null or (p_estado = 'abiertos' and p.abierto) or (p_estado = 'nuevo' and p.hay_nuevo)
        or (p_estado = 'en_curso' and p.hay_en_curso) or (p_estado = 'resuelto' and p.hay_resuelto)
  )
  select (select count(*) from elegidos),
         coalesce((select jsonb_agg(z.fila order by z.orden) from (
           select row_number() over (order by e.sin_responder desc, e.ultimo_en desc, e.socio_id) as orden,
                  jsonb_build_object('socio_id', e.socio_id, 'socio', trim(s.nombre || ' ' || s.apellido), 'hilos', e.hilos,
                    'hilo_id', u.id, 'motivo', u.motivo, 'estado', u.estado, 'ultimo_en', e.ultimo_en, 'ultimo_autor', u.ultimo_autor,
                    'sin_responder', e.sin_responder,
                    'con_foto', exists (select 1 from public.mensajes_socio f join public.hilos_socio fh on fh.id = f.hilo_id
                                         where fh.gimnasio_id = p_gimnasio_id and fh.socio_id = e.socio_id and f.foto_path is not null),
                    'extracto', left((select x.texto from public.mensajes_socio x where x.hilo_id = u.id order by x.creado_en desc, x.id desc limit 1), 140)) as fila
             from elegidos e
             join public.socios s on s.gimnasio_id = p_gimnasio_id and s.id = e.socio_id
             cross join lateral (select h.* from public.hilos_socio h where h.gimnasio_id = p_gimnasio_id and h.socio_id = e.socio_id
                                  order by h.ultimo_en desc, h.id limit 1) u
            order by e.sin_responder desc, e.ultimo_en desc, e.socio_id
            offset des limit lim) z), '[]'::jsonb)
    into total, filas;

  select jsonb_build_object('nuevo', count(*) filter (where hay_nuevo), 'en_curso', count(*) filter (where hay_en_curso),
                            'resuelto', count(*) filter (where hay_resuelto), 'abiertos', count(*) filter (where abierto),
                            'sin_responder', count(*) filter (where sin_responder))
    into cuentas
    from (select bool_or(estado = 'nuevo') hay_nuevo, bool_or(estado = 'en_curso') hay_en_curso, bool_or(estado = 'resuelto') hay_resuelto,
                 bool_or(estado <> 'resuelto') abierto, bool_or(ultimo_autor = 'socio' and estado <> 'resuelto') sin_responder
            from public.hilos_socio where gimnasio_id = p_gimnasio_id group by socio_id) c;
  return jsonb_build_object('items', filas, 'conteos', cuentas, 'total', total);
end $$;
revoke all on function public.bandeja_por_socio(uuid, text, int, int) from public, anon, authenticated;
grant execute on function public.bandeja_por_socio(uuid, text, int, int) to authenticated, service_role;

-- La conversación entera de un socio: todos sus hilos en orden, con el teléfono (para WhatsApp, wa.me) y el hilo donde se contesta
-- (el más nuevo sin resolver; si no hay, el más nuevo). Socio de otro gimnasio o sin mensajes = error, nunca una conversación vacía.
create or replace function public.conversacion_socio(p_gimnasio_id uuid, p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.socios; actual public.hilos_socio;
begin
  perform privado.exigir_mensajes(p_gimnasio_id);
  select * into s from public.socios where gimnasio_id = p_gimnasio_id and id = p_socio_id;
  if not found then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  select * into actual from public.hilos_socio h where h.gimnasio_id = p_gimnasio_id and h.socio_id = p_socio_id
   order by (h.estado <> 'resuelto') desc, h.ultimo_en desc, h.id limit 1;
  if not found then raise exception 'Este socio no escribió nunca' using errcode = 'P0002'; end if;
  return jsonb_build_object('socio_id', s.id, 'socio', trim(s.nombre || ' ' || s.apellido), 'telefono', s.telefono,
    'hilo_id', actual.id, 'motivo', actual.motivo, 'estado', actual.estado,
    'hilos', (select jsonb_agg(jsonb_build_object('hilo_id', h.id, 'motivo', h.motivo, 'estado', h.estado, 'creado_en', h.creado_en) order by h.creado_en, h.id)
                from public.hilos_socio h where h.gimnasio_id = p_gimnasio_id and h.socio_id = p_socio_id),
    'mensajes', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'hilo_id', x.hilo_id, 'autor', x.autor, 'texto', x.texto,
                                                              'con_foto', x.foto_path is not null, 'creado_en', x.creado_en, 'quien', q.nombre)
                                           order by x.creado_en, x.id)
                            from public.mensajes_socio x join public.hilos_socio h on h.id = x.hilo_id
                            left join public.equipo q on q.id = x.equipo_id
                           where h.gimnasio_id = p_gimnasio_id and h.socio_id = p_socio_id), '[]'::jsonb));
end $$;
revoke all on function public.conversacion_socio(uuid, uuid) from public, anon, authenticated;
grant execute on function public.conversacion_socio(uuid, uuid) to authenticated, service_role;

-- La bandeja, las respuestas rápidas, los permisos y la conversación abierta: un viaje.
do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''bandeja_por_socio''' in def) = 0 then
    if position('''registro_caja'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261202100000)'; end if;
    def := replace(def, '''registro_caja'']', '''registro_caja'',''bandeja_por_socio'',''conversacion_socio'',''respuestas_rapidas'',''permisos_mensajes'']');
    execute def;
  end if;
end $lote$;

do $v$
declare def text := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
begin
  if position('''bandeja_por_socio''' in def) = 0 or position('''conversacion_socio''' in def) = 0 then raise exception 'Verificación: faltan las lecturas de mensajes en lote_lecturas'; end if;
  if (select prosecdef from pg_proc where oid = 'public.lote_lecturas(jsonb)'::regprocedure) then raise exception 'Verificación: lote_lecturas quedó security definer'; end if;
  if not exists (select 1 from pg_proc where oid = 'public.bandeja_por_socio(uuid, text, int, int)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: bandeja_por_socio sin search_path'; end if;
  if not exists (select 1 from pg_proc where oid = 'public.conversacion_socio(uuid, uuid)'::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: conversacion_socio sin search_path'; end if;
  if has_function_privilege('anon', 'public.bandeja_por_socio(uuid, text, int, int)', 'execute') or has_function_privilege('anon', 'public.conversacion_socio(uuid, uuid)', 'execute') then
    raise exception 'Verificación: anon puede leer los mensajes';
  end if;
end $v$;
