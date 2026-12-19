-- App del socio 3 (19/12, etapa 15 · C14) · los avisos del Inicio con los tiempos que elige el gimnasio: «te quedan N días» (de 1 a 15), «tu clase empieza en N minutos» (de 10 a 240)
-- y la racha (se puede apagar). Se calculan al abrir la app, sin cron; solo avisan (no tocan acceso ni plata). Detrás de la llave que ya existe, "app_2".
-- «Pedir pausa» ya es congelar: pedir_pausa_socio + resolver_pedido_pausa → privado.congelar; no se agrega ningún botón. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('public.avisos_app_socio(uuid, timestamptz)') is null or to_regprocedure('public.progreso_inicio(uuid)') is null
     or to_regprocedure('privado.exigir_funcion(uuid, text)') is null then
    raise exception 'Guarda: faltan los avisos de la app, el progreso del socio o las llaves';
  end if;
end $g$;

create table if not exists public.avisos_app_config (
  gimnasio_id uuid primary key references public.gimnasios(id) on delete cascade,
  vence_dias int not null default 3 check (vence_dias between 1 and 15),
  clase_minutos int not null default 60 check (clase_minutos between 10 and 240),
  racha_activa boolean not null default true,
  cambiado_en timestamptz not null default now()
);
alter table public.avisos_app_config enable row level security;
revoke all on table public.avisos_app_config from public, anon, authenticated;
grant all on table public.avisos_app_config to service_role;

create or replace function public.avisos_app_config(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_c public.avisos_app_config;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'app_2');
  select * into v_c from public.avisos_app_config where gimnasio_id = p_gimnasio_id;
  return jsonb_build_object('vence_dias', coalesce(v_c.vence_dias, 3), 'clase_minutos', coalesce(v_c.clase_minutos, 60), 'racha_activa', coalesce(v_c.racha_activa, true));
end $$;

create or replace function public.guardar_avisos_app_config(p_gimnasio_id uuid, p_vence_dias int, p_clase_minutos int, p_racha_activa boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno']);
  perform privado.exigir_funcion(p_gimnasio_id, 'app_2');
  if p_vence_dias is null or p_vence_dias < 1 or p_vence_dias > 15 then raise exception 'Los días del aviso de vencimiento van de 1 a 15.' using errcode = '22023'; end if;
  if p_clase_minutos is null or p_clase_minutos < 10 or p_clase_minutos > 240 then raise exception 'Los minutos del aviso de clase van de 10 a 240.' using errcode = '22023'; end if;
  if p_racha_activa is null then raise exception 'Elegí si se avisa la racha.' using errcode = '22023'; end if;
  insert into public.avisos_app_config as c (gimnasio_id, vence_dias, clase_minutos, racha_activa, cambiado_en)
  values (p_gimnasio_id, p_vence_dias, p_clase_minutos, p_racha_activa, now())
  on conflict (gimnasio_id) do update set vence_dias = excluded.vence_dias, clase_minutos = excluded.clase_minutos, racha_activa = excluded.racha_activa, cambiado_en = now();
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'No se pudo guardar.'; end if;
end $$;

-- Los avisos del Inicio con los tiempos del gimnasio. Reusa los de siempre (eventos de mañana) y reemplaza clase y vencimiento por los configurables.
create or replace function public.avisos_app_socio_2(p_socio_id uuid, p_momento timestamptz default now()) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.socios; v_zona text; v_cfg public.avisos_app_config; v_res jsonb; v_vence int; v_min int; v_dias int; v_semanas int;
begin
  select * into s from public.socios x where x.id = p_socio_id and x.id in (select privado.mis_socios());
  if not found then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  perform privado.exigir_funcion(s.gimnasio_id, 'app_2');
  select gi.zona_horaria into v_zona from public.gimnasios gi where gi.id = s.gimnasio_id;
  select * into v_cfg from public.avisos_app_config c where c.gimnasio_id = s.gimnasio_id;
  v_vence := coalesce(v_cfg.vence_dias, 3); v_min := coalesce(v_cfg.clase_minutos, 60);
  select coalesce(jsonb_agg(x), '[]'::jsonb) into v_res from jsonb_array_elements(public.avisos_app_socio(p_socio_id, p_momento)) x where x ->> 'tipo' not in ('clase_pronto', 'vence_pronto');
  if s.aviso_clase_1h then
    v_res := v_res || coalesce((
      select jsonb_agg(jsonb_build_object('tipo', 'clase_pronto', 'clase_id', c.id, 'inicio', c.inicio,
               'texto', 'Tu clase de ' || a.nombre || ' empieza a las ' || to_char(c.inicio at time zone v_zona, 'HH24:MI') || '.') order by c.inicio)
        from public.reservas r join public.clases c on c.id = r.clase_id join public.actividades a on a.id = c.actividad_id
       where r.socio_id = s.id and r.estado = 'confirmada' and c.cancelada_en is null
         and c.inicio > p_momento and c.inicio <= p_momento + make_interval(mins => v_min)), '[]'::jsonb);
  end if;
  if s.cubierto_hasta is not null and s.cubierto_hasta > p_momento and s.dado_de_baja_en is null then
    v_dias := ((s.cubierto_hasta at time zone v_zona)::date - (p_momento at time zone v_zona)::date);
    if v_dias <= v_vence then
      v_res := v_res || jsonb_build_array(jsonb_build_object('tipo', 'vence_pronto', 'dias', v_dias, 'hasta', s.cubierto_hasta,
        'texto', case when v_dias <= 0 then 'Tu cuota vence hoy.' when v_dias = 1 then 'Te queda 1 día de cuota.' else 'Te quedan ' || v_dias || ' días de cuota.' end));
    end if;
  end if;
  if coalesce(v_cfg.racha_activa, true) then
    v_semanas := coalesce((public.progreso_inicio(p_socio_id) ->> 'semanas_seguidas')::int, 0);
    if v_semanas >= 2 then
      v_res := v_res || jsonb_build_array(jsonb_build_object('tipo', 'racha', 'semanas', v_semanas, 'texto', 'Llevás ' || v_semanas || ' semanas seguidas entrenando. ¡Seguila!'));
    end if;
  end if;
  return v_res;
end $$;

revoke all on function public.avisos_app_config(uuid), public.guardar_avisos_app_config(uuid, int, int, boolean), public.avisos_app_socio_2(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.avisos_app_config(uuid), public.guardar_avisos_app_config(uuid, int, int, boolean), public.avisos_app_socio_2(uuid, timestamptz) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.avisos_app_config(uuid)', 'public.guardar_avisos_app_config(uuid, int, int, boolean)', 'public.avisos_app_socio_2(uuid, timestamptz)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
end $v$;
