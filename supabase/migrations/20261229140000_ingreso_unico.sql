-- Etapa 23 · 2 — Un solo ingreso y alta sin trabas.
--  1. estado_para_ingresar: con mail, DNI o celular, qué hay en ESTE gimnasio (solo el servidor, con los topes de BASE-8 ya aplicados).
--  2. Tope de formularios: en el alta y el reclamo, 60 por hora por conexión (todos usan el wifi del gimnasio); el resto sigue en 10.
--  3. anular_envio_publico_persona: un error de tipeo no le gasta a la persona los 3 intentos por hora (la conexión sí lo sigue contando).
-- Aditiva e idempotente: mail_para_ingresar queda como estaba.

do $g$ begin
  if to_regprocedure('privado.es_servicio()') is null then raise exception 'E23: falta privado.es_servicio'; end if;
  if to_regprocedure('privado.telefono_normalizado(text, text)') is null then raise exception 'E23: falta telefono_normalizado'; end if;
  if to_regclass('public.envios_publicos') is null then raise exception 'E23: falta envios_publicos'; end if;
end $g$;

-- estado: 'cuenta' (ya entra acá), 'ficha_sin_cuenta' (la cargó el gimnasio), 'otra_cuenta' (cuenta de otro gimnasio), 'nada', 'varios' (un celular de varias personas).
create or replace function public.estado_para_ingresar(p_gimnasio_id uuid, p_texto text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_texto text := lower(trim(coalesce(p_texto, '')));
  v_digitos text := regexp_replace(coalesce(p_texto, ''), '\D', '', 'g');
  v_nombre text; v_tel text; v_mail text; v_estado text := 'nada'; v_cuentas int; v_fichas int;
begin
  if not privado.es_servicio() then raise exception 'Solo el servidor' using errcode = '42501'; end if;
  select g.nombre into v_nombre from public.gimnasios g where g.id = p_gimnasio_id;
  if v_nombre is null then return jsonb_build_object('gimnasio', null, 'estado', null, 'email', null); end if;

  if position('@' in v_texto) > 0 then
    v_mail := v_texto;
    if exists (select 1 from public.socios s join auth.users u on u.id = s.usuario_id
                where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null and lower(u.email) = v_mail)
       or exists (select 1 from public.equipo e join auth.users u on u.id = e.usuario_id
                   where e.gimnasio_id = p_gimnasio_id and e.activo and lower(u.email) = v_mail) then
      v_estado := 'cuenta';
    elsif exists (select 1 from public.socios s where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null and s.usuario_id is null and lower(s.email) = v_mail) then
      v_estado := 'ficha_sin_cuenta';
    elsif exists (select 1 from auth.users u where lower(u.email) = v_mail) then
      v_estado := 'otra_cuenta';
    end if;
  elsif v_texto ~ '^[0-9+() .-]+$' and length(v_digitos) >= 7 then
    begin v_tel := privado.telefono_normalizado(v_texto, 'Celular'); exception when others then v_tel := null; end;
    select count(distinct s.usuario_id), count(*), min(u.email) into v_cuentas, v_fichas, v_mail
      from public.socios s left join auth.users u on u.id = s.usuario_id
     where s.gimnasio_id = p_gimnasio_id and s.dado_de_baja_en is null
       and (s.dni = v_digitos or (v_tel is not null and s.telefono = v_tel));
    if v_cuentas > 1 then v_estado := 'varios'; v_mail := null;
    elsif v_cuentas = 1 and v_mail is not null then v_estado := 'cuenta';
    elsif v_fichas > 0 then v_estado := 'ficha_sin_cuenta'; v_mail := null;
    else v_mail := null;
    end if;
  end if;
  return jsonb_build_object('gimnasio', v_nombre, 'estado', v_estado, 'email', v_mail);
end $$;
revoke all on function public.estado_para_ingresar(uuid, text) from public, anon, authenticated;
grant execute on function public.estado_para_ingresar(uuid, text) to service_role;

create or replace function public.registrar_envio_publico(p_formulario text, p_ip text, p_clave text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_ip text := nullif(left(trim(coalesce(p_ip, '')), 64), ''); h text; v_tope int;
begin
  if not privado.es_servicio() then raise exception 'Solo el servidor' using errcode = '42501'; end if;
  if p_formulario is null or p_formulario not in ('alta_online', 'consulta', 'prueba', 'otro') then
    raise exception 'Formulario desconocido' using errcode = '22023';
  end if;
  if nullif(trim(coalesce(p_clave, '')), '') is not null then
    h := encode(extensions.digest(lower(trim(p_clave)), 'sha256'), 'hex');
  end if;
  v_tope := case when p_formulario in ('alta_online', 'otro') then 60 else 10 end;
  delete from public.envios_publicos where creado_en < now() - interval '24 hours';
  if v_ip is not null and (select count(*) from public.envios_publicos where formulario = p_formulario and ip = v_ip and creado_en > now() - interval '1 hour') >= v_tope then
    raise exception 'Mandaste muchos formularios desde esta conexión: esperá un rato y probá de nuevo.' using errcode = 'P0001';
  end if;
  if h is not null and (select count(*) from public.envios_publicos where formulario = p_formulario and clave_hash = h and creado_en > now() - interval '1 hour') >= 3 then
    raise exception 'Ya mandaste este formulario varias veces: esperá una hora y probá de nuevo.' using errcode = 'P0001';
  end if;
  insert into public.envios_publicos (formulario, clave_hash, ip) values (p_formulario, h, v_ip);
end $$;
revoke all on function public.registrar_envio_publico(text, text, text) from public, anon, authenticated;
grant execute on function public.registrar_envio_publico(text, text, text) to service_role;

create or replace function public.anular_envio_publico_persona(p_formulario text, p_clave text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not privado.es_servicio() then raise exception 'Solo el servidor' using errcode = '42501'; end if;
  if nullif(trim(coalesce(p_clave, '')), '') is null then return; end if;
  update public.envios_publicos set clave_hash = null
   where id = (select e.id from public.envios_publicos e
                where e.formulario = p_formulario and e.clave_hash = encode(extensions.digest(lower(trim(p_clave)), 'sha256'), 'hex')
                order by e.creado_en desc limit 1);
end $$;
revoke all on function public.anular_envio_publico_persona(text, text) from public, anon, authenticated;
grant execute on function public.anular_envio_publico_persona(text, text) to service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.estado_para_ingresar(uuid, text)', 'public.registrar_envio_publico(text, text, text)', 'public.anular_envio_publico_persona(text, text)'] loop
    if has_function_privilege('anon', f, 'execute') or has_function_privilege('authenticated', f, 'execute') then
      raise exception 'E23: % quedó ejecutable desde el navegador', f;
    end if;
    if not has_function_privilege('service_role', f, 'execute') then raise exception 'E23: % no es ejecutable por el servidor', f; end if;
  end loop;
end $v$;
