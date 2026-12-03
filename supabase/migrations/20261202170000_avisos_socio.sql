-- Vuelta grande · ítem 21 · Avisos que controla el socio: clases, vencimiento y novedades. Por defecto, todos prendidos (como hasta hoy).
-- Si apaga uno, no le llega nada de eso:
--   clases       · no recibe push de clases (lugar liberado, clase cancelada): se le saca 'clases' de sus dispositivos y no se puede volver
--                  a elegir mientras esté apagado; la bandeja de avisos no le sugiere al equipo escribirle por una clase cancelada.
--   vencimiento  · la bandeja de avisos no sugiere escribirle "por vencer" ni "vencido" (al que debe se le sigue cobrando en persona:
--                  Vencen para cobrar no cambia, igual que con "No escribirle").
--   novedades    · la app no le muestra las novedades del gimnasio.
-- Un hecho por socio (cuándo cambió). Nada de esto toca "¿puede entrar?" ni la plata.

do $g$
begin
  if to_regprocedure('privado.tipos_push(uuid)') is null then raise exception 'Guarda: falta tipos_push'; end if;
  if to_regprocedure('public.bandeja_avisos(uuid)') is null then raise exception 'Guarda: falta bandeja_avisos'; end if;
  if to_regprocedure('public.novedades_socio(uuid)') is null then raise exception 'Guarda: falta novedades_socio'; end if;
end $g$;

create table if not exists public.preferencias_avisos_socio (
  id           uuid primary key default gen_random_uuid(),
  gimnasio_id  uuid not null references public.gimnasios(id),
  socio_id     uuid not null,
  clases       boolean not null default true,
  vencimiento  boolean not null default true,
  novedades    boolean not null default true,
  cambiado_en  timestamptz not null default now(),
  unique (gimnasio_id, id),
  unique (gimnasio_id, socio_id),
  foreign key (gimnasio_id, socio_id) references public.socios (gimnasio_id, id)
);
create index if not exists preferencias_avisos_socio_socio on public.preferencias_avisos_socio (socio_id);
select privado.politicas_estandar('public.preferencias_avisos_socio', array['dueno', 'encargado', 'recepcion'], null);
revoke all on table public.preferencias_avisos_socio from anon;

create or replace function privado.socio_acepta(p_socio_id uuid, p_tipo text) returns boolean
language sql stable set search_path = '' as $$
  select coalesce((select case p_tipo when 'clases' then p.clases when 'vencimiento' then p.vencimiento when 'novedades' then p.novedades end
                     from public.preferencias_avisos_socio p where p.socio_id = p_socio_id), true)
$$;
revoke all on function privado.socio_acepta(uuid, text) from public, anon, authenticated;

create or replace function public.mis_avisos_preferencias(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_socio_id is null or p_socio_id not in (select privado.mis_socios()) then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  return jsonb_build_object('clases', privado.socio_acepta(p_socio_id, 'clases'), 'vencimiento', privado.socio_acepta(p_socio_id, 'vencimiento'),
                            'novedades', privado.socio_acepta(p_socio_id, 'novedades'));
end $$;
revoke all on function public.mis_avisos_preferencias(uuid) from public, anon, authenticated;
grant execute on function public.mis_avisos_preferencias(uuid) to authenticated, service_role;

-- Solo el socio (es su decisión). Apagar "clases" lo saca de sus dispositivos en el mismo momento; prenderlo lo vuelve a sumar.
create or replace function public.guardar_avisos_preferencias(p_socio_id uuid, p_clases boolean, p_vencimiento boolean, p_novedades boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; u uuid; n int;
begin
  if p_socio_id is null or p_socio_id not in (select privado.mis_socios()) then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  if p_clases is null or p_vencimiento is null or p_novedades is null then raise exception 'Falta elegir cada aviso.' using errcode = '22023'; end if;
  select s.gimnasio_id, s.usuario_id into g, u from public.socios s where s.id = p_socio_id;
  insert into public.preferencias_avisos_socio (gimnasio_id, socio_id, clases, vencimiento, novedades, cambiado_en)
  values (g, p_socio_id, p_clases, p_vencimiento, p_novedades, now())
  on conflict (gimnasio_id, socio_id) do update set clases = excluded.clases, vencimiento = excluded.vencimiento, novedades = excluded.novedades, cambiado_en = now();
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar'; end if;
  if u is not null then
    update public.suscripciones_push sp
       set tipos = case when p_clases then (select array_agg(distinct t) from unnest(sp.tipos || array['clases']) t)
                        else array_remove(sp.tipos, 'clases') end
     where sp.gimnasio_id = g and sp.usuario_id = u;
  end if;
  return public.mis_avisos_preferencias(p_socio_id);
end $$;
revoke all on function public.guardar_avisos_preferencias(uuid, boolean, boolean, boolean) from public, anon, authenticated;
grant execute on function public.guardar_avisos_preferencias(uuid, boolean, boolean, boolean) to authenticated, service_role;

-- Push: con "clases" apagado, el socio no puede elegir ese tipo en ningún dispositivo.
do $p$
declare def text := pg_get_functiondef('privado.tipos_push(uuid)'::regprocedure);
        viejo text := 'select unnest(array[''pagos'', ''clases'']) from public.socios s';
begin
  if position('socio_acepta' in def) = 0 then
    if position(viejo in def) = 0 then raise exception 'Guarda: tipos_push cambió'; end if;
    def := replace(def, viejo, 'select unnest(case when privado.socio_acepta(s.id, ''clases'') then array[''pagos'', ''clases''] else array[''pagos''] end) from public.socios s');
    execute def;
  end if;
end $p$;

-- La bandeja de avisos (lo que el equipo manda por WhatsApp a mano) respeta vencimiento y clases.
do $b$
declare def text := pg_get_functiondef('public.bandeja_avisos(uuid)'::regprocedure);
        ancla text := 'join public.socios sx on sx.id = c.socio_id and sx.no_escribirle_en is null';
begin
  if position('socio_acepta' in def) = 0 then
    if (length(def) - length(replace(def, ancla, ''))) / length(ancla) <> 1 then raise exception 'Guarda: bandeja_avisos cambió'; end if;
    def := replace(def, ancla, ancla || chr(10) || '       and (c.clave not in (''por_vencer'', ''vencido'') or privado.socio_acepta(c.socio_id, ''vencimiento''))'
                                  || chr(10) || '       and (c.clave <> ''clase_cancelada'' or privado.socio_acepta(c.socio_id, ''clases''))   -- ítem 21');
    execute def;
  end if;
end $b$;

-- Novedades del gimnasio en la app: con "novedades" apagado, ninguna (el permiso se sigue chequeando primero).
do $n$
declare def text := pg_get_functiondef('public.novedades_socio(uuid)'::regprocedure);
        ancla text := '  select gimnasio_id into g from public.socios where id = p_socio_id;';
begin
  if position('socio_acepta' in def) = 0 then
    if position(ancla in def) = 0 then raise exception 'Guarda: novedades_socio cambió'; end if;
    def := replace(def, ancla, ancla || chr(10) || '  if not privado.socio_acepta(p_socio_id, ''novedades'') then return ''[]''::jsonb; end if;   -- ítem 21');
    execute def;
  end if;
end $n$;

do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''mis_avisos_preferencias''' in def) = 0 then
    if position('''clase_para_opinar'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261202160000)'; end if;
    def := replace(def, '''clase_para_opinar'']', '''clase_para_opinar'',''mis_avisos_preferencias'']');
    execute def;
  end if;
end $lote$;

do $v$
declare f text;
begin
  foreach f in array array['public.mis_avisos_preferencias(uuid)', 'public.guardar_avisos_preferencias(uuid, boolean, boolean, boolean)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.preferencias_avisos_socio'::regclass) then raise exception 'Verificación: RLS apagada'; end if;
  if position('socio_acepta' in pg_get_functiondef('public.bandeja_avisos(uuid)'::regprocedure)) = 0 then raise exception 'Verificación: la bandeja no respeta'; end if;
end $v$;
