-- Clases 2 (19/12, etapa 15 · C9) · mover una clase arrastrándola con «Deshacer», cancelar un día entero o un feriado aunque ya haya cierres cargados, y que los anotados
-- de lo cancelado o movido aparezcan en «Para hacer hoy» para avisarles (WhatsApp por wa.me). Detrás de la llave "clases_2": prendida en [demo], apagada en reales.
-- Aditiva e idempotente. No toca la grilla ni el cobro: reusa cambiar_clase, privado.cancelar_clase y crear_cierre.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regprocedure('public.cambiar_clase(uuid, timestamptz, integer, integer, uuid)') is null
     or to_regprocedure('privado.cancelar_clase(uuid, text, boolean, uuid)') is null or to_regprocedure('public.crear_cierre(uuid, date, date, text, boolean, uuid)') is null
     or to_regprocedure('privado.equipo_de_clase(public.clases)') is null then
    raise exception 'Guarda: faltan el catálogo, el cambio o la cancelación de clases o los cierres';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''clases_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''clases_2'', ''titulo'', ''Clases: arrastrar, cancelar un día y avisar a los anotados'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Movés una clase arrastrándola y podés deshacerlo; cancelás un día o un feriado entero aunque ya haya cierres; y los anotados de lo que cambió aparecen en Para hacer hoy para avisarles.'',\n'
      || E'      ''novedad'', ''Clases: arrastrar con Deshacer, cancelar un día y avisar a los anotados.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'clases_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create table if not exists public.movimientos_clase (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  clase_original_id uuid not null references public.clases(id),
  clase_nueva_id uuid not null references public.clases(id),
  inicio_original timestamptz not null,
  inicio_nuevo timestamptz not null,
  creado_por uuid,
  creado_en timestamptz not null default now(),
  deshecho_en timestamptz,
  deshecho_por uuid
);
create unique index if not exists movimientos_clase_nueva on public.movimientos_clase (clase_nueva_id);
alter table public.movimientos_clase enable row level security;
revoke all on table public.movimientos_clase from public, anon, authenticated;
grant all on table public.movimientos_clase to service_role;

-- Mover una clase a otro día/hora (misma duración, cupo y profe). Devuelve la clase nueva y el movimiento para poder deshacerlo.
create or replace function public.mover_clase_2(p_clase_id uuid, p_inicio timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.clases; eid uuid; nueva uuid; mid uuid;
begin
  select * into c from public.clases where id = p_clase_id;
  if not found then raise exception 'Sin permiso o clase inexistente' using errcode = '42501'; end if;
  eid := (privado.exigir_equipo(c.gimnasio_id, array['dueno', 'encargado'])).id;
  perform privado.exigir_funcion(c.gimnasio_id, 'clases_2');
  if p_inicio is null then raise exception 'Elegí a qué día y hora la movés' using errcode = '22023'; end if;
  if p_inicio = c.inicio then raise exception 'Ya está en ese horario' using errcode = '22023'; end if;
  nueva := public.cambiar_clase(c.id, p_inicio, (round(extract(epoch from (c.fin - c.inicio)) / 60))::int, c.cupo, c.profe_id);
  insert into public.movimientos_clase (gimnasio_id, clase_original_id, clase_nueva_id, inicio_original, inicio_nuevo, creado_por)
  values (c.gimnasio_id, c.id, nueva, c.inicio, p_inicio, eid) returning id into mid;
  return jsonb_build_object('clase_id', nueva, 'movimiento_id', mid);
end $$;

-- Deshacer: la clase vuelve a su horario con sus anotados; el aviso que no salió se borra y, si ya había salido, se avisa que volvió.
create or replace function public.deshacer_mover_clase_2(p_movimiento_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m public.movimientos_clase; o public.clases; n public.clases; zona text; act text; movidos int;
begin
  select * into m from public.movimientos_clase where id = p_movimiento_id for update;
  if not found then raise exception 'Sin permiso o movimiento inexistente' using errcode = '42501'; end if;
  perform privado.exigir_equipo(m.gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(m.gimnasio_id, 'clases_2');
  if m.deshecho_en is not null then raise exception 'Ese cambio ya se deshizo' using errcode = '22023'; end if;
  select * into o from public.clases where id = m.clase_original_id for update;
  select * into n from public.clases where id = m.clase_nueva_id for update;
  if n.cancelada_en is not null then raise exception 'La clase nueva ya no está: no se puede deshacer' using errcode = '22023'; end if;
  if o.inicio <= now() then raise exception 'El horario de antes ya pasó: no se puede deshacer' using errcode = '22023'; end if;
  if n.inicio <= now() then raise exception 'La clase ya empezó: no se puede deshacer' using errcode = '22023'; end if;
  update public.clases set cancelada_en = null, cancelada_motivo = null where id = o.id;
  update public.reservas set clase_id = o.id where clase_id = n.id and estado <> 'cancelada';
  get diagnostics movidos = row_count;
  update public.pruebas_gratis set clase_id = o.id where clase_id = n.id and anulada_en is null;
  update public.clases set cancelada_en = now(), cancelada_motivo = 'Se deshizo el cambio' where id = n.id;
  select g.zona_horaria into zona from public.gimnasios g where g.id = o.gimnasio_id;
  select a.nombre into act from public.actividades a where a.id = o.actividad_id;
  delete from public.avisos_pendientes where clase_id = n.id and tipo = 'clase_cancelada' and enviado_en is null;
  insert into public.avisos_pendientes (gimnasio_id, socio_id, tipo, clase_id, texto)
  select o.gimnasio_id, r.socio_id, 'clase_cancelada', o.id, act || ' sigue el ' || privado.fecha_corta(o.inicio, zona) || ' a las ' || to_char(o.inicio at time zone zona, 'HH24:MI') || ': no se mueve. Tu lugar sigue reservado.'
    from public.reservas r where r.clase_id = o.id and r.estado <> 'cancelada'
     and exists (select 1 from public.avisos_pendientes x where x.clase_id = n.id and x.socio_id = r.socio_id and x.enviado_en is not null);
  update public.movimientos_clase set deshecho_en = now(), deshecho_por = (select e.id from public.equipo e where e.gimnasio_id = m.gimnasio_id and e.usuario_id = auth.uid() limit 1) where id = m.id;
  return jsonb_build_object('clase_id', o.id, 'anotados', movidos);
end $$;

-- Cancelar un día entero (o un feriado) aunque ya haya cierres cargados: si el feriado no cruza otro cierre se carga como cierre; si cruza, solo se cancelan las clases que queden.
create or replace function public.cancelar_dia_clases(p_gimnasio_id uuid, p_dia date, p_motivo text, p_feriado boolean default false, p_sede_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare zona text; v_ini timestamptz; v_fin timestamptz; hay_cierre boolean; creado boolean := false; cid uuid; r record; n int := 0; anotados int := 0; k int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'clases_2');
  if p_dia is null then raise exception 'Elegí qué día' using errcode = '22023'; end if;
  if length(trim(coalesce(p_motivo, ''))) = 0 then raise exception 'Escribí el motivo: les llega a los anotados' using errcode = '22023'; end if;
  if p_sede_id is not null and not exists (select 1 from public.sedes s where s.id = p_sede_id and s.gimnasio_id = p_gimnasio_id) then raise exception 'Esa sede no es de este gimnasio' using errcode = '42501'; end if;
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  v_ini := privado.medianoche(p_dia, zona); v_fin := privado.medianoche(p_dia + 1, zona);
  if v_fin <= now() then raise exception 'Ese día ya pasó' using errcode = '22023'; end if;
  select exists (select 1 from public.cierres k2 where k2.gimnasio_id = p_gimnasio_id and k2.anulado_en is null and (k2.sede_id is null or p_sede_id is null or k2.sede_id = p_sede_id) and k2.desde < v_fin and k2.hasta > v_ini) into hay_cierre;
  if p_feriado and not hay_cierre then cid := public.crear_cierre(p_gimnasio_id, p_dia, p_dia + 1, trim(p_motivo), null, p_sede_id); creado := true; end if;
  for r in select c.id from public.clases c where c.gimnasio_id = p_gimnasio_id and c.cancelada_en is null and c.inicio >= greatest(v_ini, now()) and c.inicio < v_fin and (p_sede_id is null or c.sede_id = p_sede_id) order by c.inicio loop
    select count(*) into k from public.reservas x where x.clase_id = r.id and x.estado <> 'cancelada';
    perform privado.cancelar_clase(r.id, trim(p_motivo), false, cid);
    n := n + 1; anotados := anotados + k;
  end loop;
  return jsonb_build_object('canceladas', n, 'anotados', anotados, 'cierre_creado', creado, 'cierre_existente', hay_cierre);
end $$;

-- Para hacer hoy: clases canceladas o movidas en los últimos 3 días, con anotados, a las que todavía no se les avisó por WhatsApp.
create or replace function public.clases_por_avisar(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'clases_2');
  return coalesce((select jsonb_agg(x order by x.inicio) from (
    select c.id as clase_id, a.nombre as actividad, c.inicio, c.cancelada_motivo as motivo, (c.cancelada_en is not null) as cancelada,
           (select count(*) from public.reservas r where r.clase_id = c.id and (r.estado <> 'cancelada' or r.cancelada_por = 'clase_cancelada'))::int as anotados
      from public.clases c join public.actividades a on a.id = c.actividad_id
     where c.gimnasio_id = p_gimnasio_id and c.inicio > now() - interval '1 day'
       and ((c.cancelada_en is not null and c.cancelada_en > now() - interval '3 days' and c.cancelada_motivo <> 'Se cambió: mirá la clase nueva' and c.cancelada_motivo <> 'Se deshizo el cambio')
            or (c.reemplaza_a is not null and c.creado_en > now() - interval '3 days' and c.cancelada_en is null))
       and not exists (select 1 from public.avisos_clase v where v.clase_id = c.id)
       and exists (select 1 from public.reservas r where r.clase_id = c.id and (r.estado <> 'cancelada' or r.cancelada_por = 'clase_cancelada'))) x), '[]'::jsonb);
end $$;

-- Avisar a los anotados de una clase cancelada o movida (la lista de siempre no incluye a los de una clase cancelada).
create or replace function public.avisar_anotados_clase(p_clase_id uuid, p_texto text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.clases; eid uuid; zona text; gim text; act text; dia text; t text := trim(coalesce(p_texto, '')); v_id uuid; r jsonb; con_celular int;
begin
  select * into c from public.clases where id = p_clase_id;
  if not found then raise exception 'Sin permiso o clase inexistente' using errcode = '42501'; end if;
  eid := privado.equipo_de_clase(c);
  perform privado.exigir_funcion(c.gimnasio_id, 'clases_2');
  if t = '' then raise exception 'Escribí qué les querés avisar.' using errcode = '22023'; end if;
  if length(t) > 500 then raise exception 'El aviso puede tener hasta 500 letras.' using errcode = '22023'; end if;
  select g.zona_horaria, g.nombre into zona, gim from public.gimnasios g where g.id = c.gimnasio_id;
  select a.nombre into act from public.actividades a where a.id = c.actividad_id;
  dia := to_char(c.inicio at time zone zona, 'DD/MM') || ' a las ' || to_char(c.inicio at time zone zona, 'HH24:MI');
  select coalesce(jsonb_agg(jsonb_build_object('socio_id', s.id, 'nombre', trim(s.nombre || ' ' || s.apellido), 'telefono', s.telefono,
           'mensaje', privado.armar_mensaje(t, jsonb_build_object('nombre', s.nombre, 'clase', coalesce(act, 'la clase'), 'dia', dia, 'gimnasio', gim))) order by s.nombre), '[]')
    into r from public.socios s
   where s.no_escribirle_en is null and s.id in (select x.socio_id from public.reservas x where x.clase_id = c.id and (x.estado <> 'cancelada' or x.cancelada_por = 'clase_cancelada'));
  select count(*) into con_celular from jsonb_array_elements(r) x where nullif(x ->> 'telefono', '') is not null;
  if con_celular > 0 then
    insert into public.avisos_clase (gimnasio_id, clase_id, texto, personas, en_lista, creado_por) values (c.gimnasio_id, c.id, t, con_celular, jsonb_array_length(r), eid) returning id into v_id;
  end if;
  return jsonb_build_object('aviso_id', v_id, 'mensajes', r);
end $$;

revoke all on function public.mover_clase_2(uuid, timestamptz), public.deshacer_mover_clase_2(uuid), public.cancelar_dia_clases(uuid, date, text, boolean, uuid),
  public.clases_por_avisar(uuid), public.avisar_anotados_clase(uuid, text) from public, anon, authenticated;
grant execute on function public.mover_clase_2(uuid, timestamptz), public.deshacer_mover_clase_2(uuid), public.cancelar_dia_clases(uuid, date, text, boolean, uuid),
  public.clases_por_avisar(uuid), public.avisar_anotados_clase(uuid, text) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.mover_clase_2(uuid, timestamptz)', 'public.deshacer_mover_clase_2(uuid)', 'public.cancelar_dia_clases(uuid, date, text, boolean, uuid)', 'public.clases_por_avisar(uuid)', 'public.avisar_anotados_clase(uuid, text)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.movimientos_clase'::regclass) then raise exception 'Verificación: movimientos_clase sin RLS'; end if;
end $v$;
