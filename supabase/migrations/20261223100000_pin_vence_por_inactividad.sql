-- Etapa 21 · 1 (Adenda de Mateo, 23/12): el PIN vence por inactividad según la configuración del gimnasio, también en la base.
-- Hasta hoy el cierre por inactividad (Configuración → Entrada, cerrar_por_inactividad_min) lo hacía solo el navegador: soltaba a quien
-- atiende. Con un token válido 12 horas, quien lo copiara seguía pudiendo. Ahora la base lleva la última actividad de cada PIN y,
-- si el gimnasio puso minutos de inactividad (5 a 480), un PIN quieto más que eso deja de servir («volvé a ponerlo»).
-- 0 = apagado (como siempre: solo vale el tope de 12 horas). Aditiva e idempotente; misma firma de privado.operador.
do $g$ begin
  if to_regprocedure('privado.operador(uuid)') is null then raise exception 'Guarda: falta privado.operador'; end if;
  if to_regclass('public.configuracion_entrada') is null then raise exception 'Guarda: falta configuracion_entrada'; end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'configuracion_entrada' and column_name = 'cerrar_por_inactividad_min') then
    raise exception 'Guarda: falta cerrar_por_inactividad_min (20261111120000)';
  end if;
end $g$;

create table if not exists privado.actividad_pin (
  equipo_id uuid primary key references public.equipo (id) on delete cascade,
  gimnasio_id uuid not null references public.gimnasios (id) on delete cascade,
  ultima timestamptz not null default now()
);
alter table privado.actividad_pin enable row level security;
revoke all on privado.actividad_pin from public, anon, authenticated;

create or replace function privado.operador(p_gimnasio_id uuid)
returns public.equipo
language plpgsql stable set search_path = '' as $$
declare token text; partes text[]; e public.equipo; minutos int; ultima timestamptz;
begin
  begin
    token := nullif(current_setting('request.headers', true), '')::json ->> 'x-gymos-operador';
  exception when others then token := null;
  end;
  if token is null or token = '' then return null; end if;
  partes := string_to_array(token, '.');
  if cardinality(partes) <> 3 or partes[1] !~ '^[0-9a-f-]{36}$' or partes[2] !~ '^[0-9]{1,12}$' then
    raise exception 'El PIN de la recepción no es válido: volvé a ponerlo' using errcode = '42501';
  end if;
  select * into e from public.equipo where id = partes[1]::uuid;
  if not found or e.gimnasio_id <> p_gimnasio_id then
    raise exception 'El PIN puesto es de otro gimnasio: volvé a ponerlo' using errcode = '42501';
  end if;
  if privado.firma_operador(p_gimnasio_id, partes[1] || '.' || partes[2]) is distinct from partes[3] then
    raise exception 'El PIN de la recepción no es válido: volvé a ponerlo' using errcode = '42501';
  end if;
  if partes[2]::bigint < extract(epoch from now()) then
    raise exception 'Pasaron 12 horas desde que pusiste el PIN: volvé a ponerlo' using errcode = '42501';
  end if;
  if not e.activo then raise exception '% ya no está en el equipo: que ponga su PIN otra persona', e.nombre using errcode = '42501'; end if;
  -- Vence por inactividad si el gimnasio lo pidió.
  select c.cerrar_por_inactividad_min into minutos from public.configuracion_entrada c where c.gimnasio_id = p_gimnasio_id;
  if coalesce(minutos, 0) > 0 then
    select a.ultima into ultima from privado.actividad_pin a where a.equipo_id = e.id;
    if ultima is null or ultima < now() - make_interval(mins => minutos) then
      raise exception 'El PIN venció por falta de uso (%  min): volvé a ponerlo', minutos using errcode = '42501';
    end if;
  end if;
  return e;
end $$;
revoke all on function privado.operador(uuid) from public, anon;

-- Quien pone su PIN queda activo en ese momento (el resto de la función es la de 20261104007100, sin cambios).
do $t$
declare d text := pg_get_functiondef('public.entrar_con_pin(uuid, text)'::regprocedure); n text;
begin
  if position('actividad_pin' in d) = 0 then
    n := replace(d, E'  vence := extract(epoch from now() + interval ''12 hours'')::bigint;',
                    E'  insert into privado.actividad_pin (equipo_id, gimnasio_id, ultima) values (e.id, p_gimnasio_id, now())\n  on conflict (equipo_id) do update set ultima = now();\n  vence := extract(epoch from now() + interval ''12 hours'')::bigint;');
    if n = d then raise exception 'Guarda: entrar_con_pin no tiene la forma esperada'; end if;
    execute n;
  end if;
end $t$;
revoke all on function public.entrar_con_pin(uuid, text) from public, anon;
grant execute on function public.entrar_con_pin(uuid, text) to authenticated, service_role;

-- Latido: mientras alguien trabaja con su PIN, el navegador avisa (como mucho una vez por minuto) y el PIN sigue vivo.
create or replace function public.pin_actividad(p_gimnasio_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare op public.equipo;
begin
  if not exists (select 1 from public.equipo where gimnasio_id = p_gimnasio_id and usuario_id = auth.uid() and activo) then
    raise exception 'Sin permiso para esta acción en este gimnasio' using errcode = '42501';
  end if;
  op := privado.operador(p_gimnasio_id);   -- con token vencido, de otro gimnasio o de alguien dado de baja, da error
  if op.id is null then return; end if;
  insert into privado.actividad_pin (equipo_id, gimnasio_id, ultima) values (op.id, p_gimnasio_id, now())
  on conflict (equipo_id) do update set ultima = now();
end $$;
revoke all on function public.pin_actividad(uuid) from public, anon;
grant execute on function public.pin_actividad(uuid) to authenticated, service_role;

do $v$ begin
  if position('actividad_pin' in pg_get_functiondef('public.entrar_con_pin(uuid, text)'::regprocedure)) = 0 then raise exception 'Verificación: entrar_con_pin no anota la actividad'; end if;
  if position('cerrar_por_inactividad_min' in pg_get_functiondef('privado.operador(uuid)'::regprocedure)) = 0 then raise exception 'Verificación: operador no mira la inactividad'; end if;
  if has_function_privilege('anon', 'public.pin_actividad(uuid)', 'execute') then raise exception 'Verificación: anon puede ejecutar pin_actividad'; end if;
  if not (select relrowsecurity from pg_class where oid = 'privado.actividad_pin'::regclass) then raise exception 'Verificación: actividad_pin sin RLS'; end if;
end $v$;
