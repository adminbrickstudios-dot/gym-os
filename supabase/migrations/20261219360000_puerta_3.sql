-- Puerta 3 (19/12, etapa 15 · C15) · la pantalla de la puerta con chips verdes que NUNCA son plata ni plan (la racha y la clase de hoy), el reposo y el sonido
-- que se cambian desde el panel, respuesta en menos de 1 s (la pantalla ESPERA el cambio en la base en vez de preguntar cada tanto) y el rojo también cuando la
-- recepción busca a alguien que no puede pasar. Detrás de la llave que ya existe, "puerta_2". Aditiva e idempotente: no toca privado.vender ni privado.confirmar_venta.
do $g$ begin
  if to_regclass('public.pantallas_puerta') is null or to_regprocedure('public.puerta_pantalla_estado(text)') is null or to_regprocedure('public.estado_acceso(uuid, uuid)') is null then
    raise exception 'Guarda: faltan la pantalla de la puerta o el estado de acceso';
  end if;
end $g$;

-- Cuando la recepción busca a alguien y NO puede pasar, la pantalla de esa sede muestra «un momento».
create table if not exists public.puerta_rojos (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  sede_id uuid not null references public.sedes(id) on delete cascade,
  socio_id uuid not null references public.socios(id) on delete cascade,
  momento timestamptz not null default now()
);
create index if not exists puerta_rojos_reciente on public.puerta_rojos (gimnasio_id, sede_id, momento desc);
alter table public.puerta_rojos enable row level security;
revoke all on table public.puerta_rojos from public, anon, authenticated;
grant all on table public.puerta_rojos to service_role;

create or replace function public.avisar_puerta_rojo(p_gimnasio_id uuid, p_sede_id uuid, p_socio_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_puede boolean;
begin
  perform privado.exigir_rol(p_gimnasio_id, array['dueno', 'encargado', 'recepcion'], p_sede_id);
  perform privado.exigir_funcion(p_gimnasio_id, 'puerta_2');
  if not exists (select 1 from public.socios s where s.id = p_socio_id and s.gimnasio_id = p_gimnasio_id) then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  -- Solo si de verdad no puede pasar (la base decide, no quien pregunta).
  v_puede := coalesce((public.estado_acceso(p_socio_id, p_sede_id) ->> 'puede')::boolean, false);
  if v_puede then return; end if;
  if exists (select 1 from public.puerta_rojos r where r.gimnasio_id = p_gimnasio_id and r.sede_id = p_sede_id and r.socio_id = p_socio_id and r.momento > now() - interval '8 seconds') then return; end if;
  insert into public.puerta_rojos (gimnasio_id, sede_id, socio_id) values (p_gimnasio_id, p_sede_id, p_socio_id);
end $$;

-- Reposo y sonido de una pantalla, desde el panel.
create or replace function public.ajustar_pantalla_puerta(p_gimnasio_id uuid, p_id uuid, p_reposo_segundos int, p_sonido boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'puerta_2');
  if p_reposo_segundos is null or p_reposo_segundos < 3 or p_reposo_segundos > 60 then raise exception 'El reposo va de 3 a 60 segundos.' using errcode = '22023'; end if;
  if p_sonido is null then raise exception 'Elegí si suena o no.' using errcode = '22023'; end if;
  update public.pantallas_puerta set reposo_segundos = p_reposo_segundos, sonido = p_sonido where id = p_id and gimnasio_id = p_gimnasio_id and vinculada_en is not null and revocada_en is null;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'Esa pantalla no existe o ya estaba desvinculada' using errcode = '22023'; end if;
end $$;

create or replace function public.pantallas_puerta_gimnasio_2(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'puerta_2');
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nombre', coalesce(p.nombre, 'Pantalla'), 'sede', s.nombre, 'vinculada_en', p.vinculada_en,
                      'reposo_segundos', p.reposo_segundos, 'sonido', p.sonido) order by p.vinculada_en desc)
                     from public.pantallas_puerta p join public.sedes s on s.id = p.sede_id where p.gimnasio_id = p_gimnasio_id and p.vinculada_en is not null and p.revocada_en is null), '[]'::jsonb);
end $$;

-- Lo que muestra la pantalla. Igual que puerta_pantalla_estado, pero: sin fecha de cuota (nada de plan ni plata), con chips verdes (racha, clase de hoy),
-- con el rojo de la recepción y con la ventana de reposo que eligió el gimnasio.
create or replace function public.puerta_pantalla_estado_2(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare p public.pantallas_puerta; i public.ingresos; r public.puerta_rojos; v_zona text; v_gim text; v_sede text; v_estado text; v_entrenando int; v_clase text;
        v_racha int := 0; v_semana date; v_semanas date[]; v_inicio date; v_clase_hoy jsonb; v_ult jsonb; v_hoy date;
begin
  select * into p from public.pantallas_puerta where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'utf8')), 'hex');
  if not found or p.revocada_en is not null then raise exception 'Esta pantalla ya no está vinculada.' using errcode = '42501'; end if;
  if not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = p.gimnasio_id and f.clave = 'puerta_2' and f.activa) then raise exception 'Esta pantalla no está disponible.' using errcode = '42501'; end if;
  if p.vinculada_en is null then return jsonb_build_object('vinculada', false); end if;
  select g.nombre, g.zona_horaria into v_gim, v_zona from public.gimnasios g where g.id = p.gimnasio_id;
  select s.nombre into v_sede from public.sedes s where s.id = p.sede_id;
  select * into i from public.ingresos x where x.gimnasio_id = p.gimnasio_id and x.sede_id = p.sede_id and x.anulado_en is null and x.momento > now() - make_interval(secs => p.reposo_segundos) order by x.momento desc limit 1;
  select * into r from public.puerta_rojos x where x.gimnasio_id = p.gimnasio_id and x.sede_id = p.sede_id and x.momento > now() - make_interval(secs => p.reposo_segundos) order by x.momento desc limit 1;
  select count(distinct x.socio_id)::int into v_entrenando from public.ingresos x
   where x.gimnasio_id = p.gimnasio_id and x.sede_id = p.sede_id and x.anulado_en is null and x.resultado <> 'rechazado' and x.momento > now() - interval '90 minutes';
  select a.nombre into v_clase from public.clases c join public.actividades a on a.id = c.actividad_id
   where c.gimnasio_id = p.gimnasio_id and c.sede_id = p.sede_id and c.cancelada_en is null and c.inicio <= now() and c.fin > now() order by c.inicio limit 1;
  -- El rojo de la recepción gana si es más nuevo que lo último que pasó por la puerta.
  if r.id is not null and (i.id is null or r.momento > i.momento) then
    v_ult := jsonb_build_object('id', r.id, 'estado', 'no_pasa', 'en', r.momento, 'nombre', null, 'chips', '[]'::jsonb);
  elsif i.id is not null then
    v_estado := case when i.resultado = 'rechazado' or i.color in ('rojo', 'naranja') then 'no_pasa' when i.color = 'gris' then 'congelado' when i.color = 'amarillo' then 'pasa_aviso' else 'pasa' end;
    if v_estado in ('pasa', 'pasa_aviso') then
      v_hoy := privado.dia_local(now(), v_zona);
      v_semana := date_trunc('week', v_hoy)::date;
      select array_agg(distinct date_trunc('week', privado.dia_local(x.momento, v_zona))::date) into v_semanas
        from public.ingresos x where x.socio_id = i.socio_id and x.anulado_en is null and x.resultado <> 'rechazado' and x.momento > now() - interval '2 years';
      v_inicio := case when v_semana = any (coalesce(v_semanas, '{}')) then v_semana when v_semana - 7 = any (coalesce(v_semanas, '{}')) then v_semana - 7 end;
      if v_inicio is not null then while (v_inicio - 7 * v_racha) = any (v_semanas) loop v_racha := v_racha + 1; end loop; end if;
      select jsonb_build_object('actividad', a.nombre, 'hora', to_char(c.inicio at time zone v_zona, 'HH24:MI')) into v_clase_hoy
        from public.reservas rv join public.clases c on c.id = rv.clase_id join public.actividades a on a.id = c.actividad_id
       where rv.socio_id = i.socio_id and rv.estado = 'confirmada' and c.cancelada_en is null and c.fin > now() and privado.dia_local(c.inicio, v_zona) = v_hoy
       order by c.inicio limit 1;
    end if;
    v_ult := jsonb_build_object('id', i.id, 'estado', v_estado, 'en', i.momento,
      'nombre', case when v_estado in ('pasa', 'pasa_aviso') then (select split_part(trim(s.nombre), ' ', 1) from public.socios s where s.id = i.socio_id) end,
      'chips', case when v_estado in ('pasa', 'pasa_aviso') then
         (case when v_racha >= 2 then jsonb_build_array(jsonb_build_object('tipo', 'racha', 'texto', v_racha || ' semanas seguidas')) else '[]'::jsonb end)
         || (case when v_clase_hoy is not null then jsonb_build_array(jsonb_build_object('tipo', 'clase', 'texto', (v_clase_hoy ->> 'actividad') || ' · ' || (v_clase_hoy ->> 'hora'))) else '[]'::jsonb end)
         else '[]'::jsonb end);
  end if;
  return jsonb_build_object('vinculada', true, 'gimnasio', v_gim, 'sede', v_sede, 'sonido', p.sonido, 'reposo_segundos', p.reposo_segundos,
    'ahora', now(), 'zona', v_zona, 'entrenando', v_entrenando, 'clase_ahora', v_clase, 'ultimo', v_ult);
end $$;

-- Espera hasta que cambie lo último que pasó por la puerta (o hasta p_max_ms) y contesta al instante: la pantalla se entera en décimas de segundo.
create or replace function public.puerta_pantalla_esperar(p_token text, p_visto text, p_max_ms int default 8000) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_fin timestamptz := clock_timestamp() + make_interval(secs => least(greatest(coalesce(p_max_ms, 8000), 200), 10000) / 1000.0); v_e jsonb;
begin
  loop
    v_e := public.puerta_pantalla_estado_2(p_token);
    exit when coalesce(v_e -> 'ultimo' ->> 'id', '') is distinct from coalesce(p_visto, '') or clock_timestamp() >= v_fin or coalesce((v_e ->> 'vinculada')::boolean, false) = false;
    perform pg_sleep(0.12);
  end loop;
  return v_e;
end $$;

revoke all on function public.avisar_puerta_rojo(uuid, uuid, uuid), public.ajustar_pantalla_puerta(uuid, uuid, int, boolean), public.pantallas_puerta_gimnasio_2(uuid) from public, anon, authenticated;
grant execute on function public.avisar_puerta_rojo(uuid, uuid, uuid), public.ajustar_pantalla_puerta(uuid, uuid, int, boolean), public.pantallas_puerta_gimnasio_2(uuid) to authenticated, service_role;
revoke all on function public.puerta_pantalla_estado_2(text), public.puerta_pantalla_esperar(text, text, int) from public;
grant execute on function public.puerta_pantalla_estado_2(text), public.puerta_pantalla_esperar(text, text, int) to anon, authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.avisar_puerta_rojo(uuid, uuid, uuid)', 'public.ajustar_pantalla_puerta(uuid, uuid, int, boolean)', 'public.pantallas_puerta_gimnasio_2(uuid)', 'public.puerta_pantalla_estado_2(text)', 'public.puerta_pantalla_esperar(text, text, int)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
  end loop;
  foreach f in array array['public.avisar_puerta_rojo(uuid, uuid, uuid)', 'public.ajustar_pantalla_puerta(uuid, uuid, int, boolean)', 'public.pantallas_puerta_gimnasio_2(uuid)'] loop
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.puerta_rojos'::regclass) then raise exception 'Verificación: puerta_rojos necesita RLS'; end if;
end $v$;
