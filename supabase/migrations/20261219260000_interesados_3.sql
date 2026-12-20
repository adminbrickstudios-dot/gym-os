-- Interesados 3 (19/12, etapa 15 · C10) · en el alta de mostrador, al pegar el mensaje que mandó la persona se detecta el código de campaña ("[A12]"); y los que no vinieron
-- o no volvieron a los 3 días entran a «Para hacer hoy». Reusa la llave "interesados_2" (prendida en [demo], apagada en reales). Aditiva e idempotente: solo lee.
do $g$ begin
  if to_regclass('public.campanas_interesados') is null or to_regclass('public.prospectos_eventos') is null or to_regprocedure('privado.exigir_funcion(uuid, text)') is null then
    raise exception 'Guarda: faltan las campañas de interesados, sus eventos o la llave por gimnasio';
  end if;
end $g$;

-- Qué campaña es la del mensaje pegado: el primer "[CÓDIGO]" que sea de una campaña de este gimnasio.
create or replace function public.campana_de_mensaje(p_gimnasio_id uuid, p_texto text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_cod text; v_c public.campanas_interesados;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'interesados_2');
  for v_cod in select upper(m[1]) from regexp_matches(coalesce(p_texto, ''), '\[\s*([A-Za-z][A-Za-z0-9]{1,11})\s*\]', 'g') as m loop
    select * into v_c from public.campanas_interesados c where c.gimnasio_id = p_gimnasio_id and c.codigo = v_cod;
    if found then
      return jsonb_build_object('codigo', v_c.codigo, 'nombre', v_c.nombre, 'canal', v_c.canal, 'activa', v_c.activa,
        'origen', case v_c.canal when 'instagram' then 'instagram' when 'whatsapp' then 'whatsapp' when 'anuncio' then 'anuncio' when 'facebook' then 'facebook' else 'otro' end);
    end if;
  end loop;
  return null;
end $$;

-- Los que hay que volver a escribir: contactados que no vinieron en 3 días y los que vinieron y no volvieron en 3 días (sin ningún contacto posterior).
create or replace function public.interesados_sin_seguimiento(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_zona text;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'interesados_2');
  select g.zona_horaria into v_zona from public.gimnasios g where g.id = p_gimnasio_id;
  return coalesce((select jsonb_agg(jsonb_build_object('prospecto_id', x.id, 'nombre', x.nombre, 'motivo', x.motivo, 'desde', x.desde) order by x.desde)
    from (
      select p.id, p.nombre, 'no_vino'::text as motivo, e.momento as desde
        from public.prospectos p
        join lateral (select max(v.momento) as momento from public.prospectos_eventos v where v.prospecto_id = p.id and v.tipo = 'contactado') e on e.momento is not null
       where p.gimnasio_id = p_gimnasio_id and p.estado = 'contactado' and privado.dia_local(e.momento, v_zona) <= privado.dia_local(now(), v_zona) - 3
         and not exists (select 1 from public.prospectos_eventos w where w.prospecto_id = p.id and w.tipo in ('vino', 'respondio') and w.momento > e.momento)
      union all
      select p.id, p.nombre, 'no_volvio', e.momento
        from public.prospectos p
        join lateral (select max(v.momento) as momento from public.prospectos_eventos v where v.prospecto_id = p.id and v.tipo = 'vino') e on e.momento is not null
       where p.gimnasio_id = p_gimnasio_id and p.estado = 'vino' and privado.dia_local(e.momento, v_zona) <= privado.dia_local(now(), v_zona) - 3
         and not exists (select 1 from public.prospectos_eventos w where w.prospecto_id = p.id and w.tipo in ('contactado', 'respondio', 'socio') and w.momento > e.momento)
    ) x), '[]'::jsonb);
end $$;

revoke all on function public.campana_de_mensaje(uuid, text), public.interesados_sin_seguimiento(uuid) from public, anon, authenticated;
grant execute on function public.campana_de_mensaje(uuid, text), public.interesados_sin_seguimiento(uuid) to authenticated, service_role;

do $v$
declare f text;
begin
  foreach f in array array['public.campana_de_mensaje(uuid, text)', 'public.interesados_sin_seguimiento(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path vacío', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
end $v$;
