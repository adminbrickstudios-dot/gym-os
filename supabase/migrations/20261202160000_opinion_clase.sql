-- Vuelta grande · ítem 20 · Opinión después de la clase. Detrás de la llave opinion_clase (apagada en los gimnasios reales, prendida en
-- los demo). La app pregunta, una vez por clase a la que vino (presente, ya terminada, de las últimas 24 h), "¿cómo estuvo?" del 1 al 5;
-- es opcional ("Ahora no" la deja omitida y no vuelve a preguntar por esa clase). Con 5 se le ofrece el link de reseña de Google del
-- gimnasio (configuracion_gimnasio.link_resena, ya existía). De 1 a 3 aparece en Para hacer hoy para que alguien hable con el socio,
-- hasta que se marca "Ya hablé". Un hecho por socio y clase; nunca se borra.

do $g$
begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null then raise exception 'Guarda: falta el catálogo de funciones nuevas'; end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'configuracion_gimnasio' and column_name = 'link_resena') then
    raise exception 'Guarda: falta link_resena (COM-10)';
  end if;
end $g$;

create table if not exists public.opiniones_clase (
  id           uuid primary key default gen_random_uuid(),
  gimnasio_id  uuid not null references public.gimnasios(id),
  socio_id     uuid not null,
  clase_id     uuid not null,
  puntaje      int check (puntaje between 1 and 5),   -- null = "Ahora no"
  creado_en    timestamptz not null default now(),
  hablado_en   timestamptz,
  hablado_por  uuid,
  unique (gimnasio_id, id),
  unique (gimnasio_id, clase_id, socio_id),
  foreign key (gimnasio_id, socio_id) references public.socios (gimnasio_id, id),
  foreign key (gimnasio_id, clase_id) references public.clases (gimnasio_id, id),
  foreign key (gimnasio_id, hablado_por) references public.equipo (gimnasio_id, id),
  check ((hablado_en is null) = (hablado_por is null))
);
create index if not exists opiniones_clase_bajas on public.opiniones_clase (gimnasio_id, creado_en) where puntaje <= 3 and hablado_en is null;
select privado.politicas_estandar('public.opiniones_clase', array['dueno', 'encargado', 'recepcion'], null);
revoke all on table public.opiniones_clase from anon;

-- La clase por la que se le pregunta al socio (o null).
create or replace function public.clase_para_opinar(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; r jsonb;
begin
  if p_socio_id is null or p_socio_id not in (select privado.mis_socios()) then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  select s.gimnasio_id into g from public.socios s where s.id = p_socio_id;
  if not privado.funcion_activa(g, 'opinion_clase') then return null; end if;
  select jsonb_build_object('clase_id', c.id, 'actividad', coalesce(a.nombre, 'la clase'), 'inicio', c.inicio) into r
    from public.asistencias x join public.clases c on c.id = x.clase_id left join public.actividades a on a.id = c.actividad_id
   where x.socio_id = p_socio_id and x.anulada_en is null and c.cancelada_en is null and c.fin <= now() and c.fin > now() - interval '24 hours'
     and not exists (select 1 from public.opiniones_clase o where o.clase_id = c.id and o.socio_id = p_socio_id)
   order by c.fin desc limit 1;
  return r;
end $$;
revoke all on function public.clase_para_opinar(uuid) from public, anon, authenticated;
grant execute on function public.clase_para_opinar(uuid) to authenticated, service_role;

-- El socio contesta (1 a 5) o la deja pasar (null). Una vez por clase: la segunda vez, error.
create or replace function public.opinar_clase(p_socio_id uuid, p_clase_id uuid, p_puntaje int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g uuid; link text; nuevo uuid;
begin
  if p_socio_id is null or p_socio_id not in (select privado.mis_socios()) then raise exception 'Sin permiso o socio inexistente' using errcode = '42501'; end if;
  select s.gimnasio_id into g from public.socios s where s.id = p_socio_id;
  perform privado.exigir_funcion(g, 'opinion_clase');
  if p_puntaje is not null and (p_puntaje < 1 or p_puntaje > 5) then raise exception 'Elegí del 1 al 5.' using errcode = '22023'; end if;
  if not exists (select 1 from public.asistencias x join public.clases c on c.id = x.clase_id
                  where x.clase_id = p_clase_id and x.socio_id = p_socio_id and x.anulada_en is null and c.gimnasio_id = g) then
    raise exception 'Solo se opina de una clase a la que viniste.' using errcode = '22023';
  end if;
  insert into public.opiniones_clase (gimnasio_id, socio_id, clase_id, puntaje) values (g, p_socio_id, p_clase_id, p_puntaje)
  on conflict (gimnasio_id, clase_id, socio_id) do nothing returning id into nuevo;
  if nuevo is null then raise exception 'Ya contaste cómo estuvo esta clase.' using errcode = '23505'; end if;
  if p_puntaje = 5 then select c.link_resena into link from public.configuracion_gimnasio c where c.gimnasio_id = g; end if;
  return jsonb_build_object('puntaje', p_puntaje, 'link_resena', link);
end $$;
revoke all on function public.opinar_clase(uuid, uuid, int) from public, anon, authenticated;
grant execute on function public.opinar_clase(uuid, uuid, int) to authenticated, service_role;

-- Para hacer hoy: las de 1 a 3 sin hablar, de los últimos 7 días.
create or replace function public.opiniones_bajas(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  if not privado.funcion_activa(p_gimnasio_id, 'opinion_clase') then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'socio_id', s.id, 'socio', trim(s.nombre || ' ' || coalesce(s.apellido, '')), 'telefono', s.telefono,
                                                       'puntaje', o.puntaje, 'clase', coalesce(a.nombre, 'Clase'), 'inicio', c.inicio, 'creado_en', o.creado_en) order by o.creado_en desc)
    from public.opiniones_clase o join public.socios s on s.id = o.socio_id join public.clases c on c.id = o.clase_id left join public.actividades a on a.id = c.actividad_id
   where o.gimnasio_id = p_gimnasio_id and o.puntaje <= 3 and o.hablado_en is null and o.creado_en > now() - interval '7 days'), '[]'::jsonb);
end $$;
revoke all on function public.opiniones_bajas(uuid) from public, anon, authenticated;
grant execute on function public.opiniones_bajas(uuid) to authenticated, service_role;

create or replace function public.hablado_opinion(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid; e public.equipo; n int;
begin
  select o.gimnasio_id into g from public.opiniones_clase o where o.id = p_id;
  if g is null then raise exception 'Sin permiso o opinión inexistente' using errcode = '42501'; end if;
  e := privado.exigir_equipo(g, array['dueno', 'encargado', 'recepcion']);
  update public.opiniones_clase set hablado_en = now(), hablado_por = e.id where id = p_id and hablado_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'Ya estaba marcada.' using errcode = '22023'; end if;
end $$;
revoke all on function public.hablado_opinion(uuid) from public, anon, authenticated;
grant execute on function public.hablado_opinion(uuid) to authenticated, service_role;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''opinion_clase''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''opinion_clase'', ''titulo'', ''Opinión después de la clase'', ''plata'', false,\n'
      || E'      ''explicacion'', ''La app pregunta del 1 al 5 cómo estuvo la clase. Con 5 ofrece dejar una reseña en Google; de 1 a 3 aparece en Para hacer hoy para que alguien hable con el socio.'',\n'
      || E'      ''novedad'', ''Ahora sabés cómo salió cada clase: la app le pregunta al socio y los que no quedaron contentos te aparecen para hablar.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;
insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'opinion_clase', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

do $lote$
declare def text;
begin
  def := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''opiniones_bajas''' in def) = 0 then
    if position('''antes_de_clase'']' in def) = 0 then raise exception 'Guarda: la lista de lote_lecturas no termina como se esperaba (falta 20261202150000)'; end if;
    def := replace(def, '''antes_de_clase'']', '''antes_de_clase'',''opiniones_bajas'',''clase_para_opinar'']');
    execute def;
  end if;
end $lote$;

do $v$
declare f text;
begin
  foreach f in array array['public.clase_para_opinar(uuid)', 'public.opinar_clase(uuid, uuid, integer)', 'public.opiniones_bajas(uuid)', 'public.hablado_opinion(uuid)'] loop
    if not exists (select 1 from pg_proc where oid = f::regprocedure and 'search_path=""' = any (proconfig)) then raise exception 'Verificación: % sin search_path', f; end if;
    if has_function_privilege('anon', f, 'execute') then raise exception 'Verificación: anon puede ejecutar %', f; end if;
  end loop;
  if not (select relrowsecurity from pg_class where oid = 'public.opiniones_clase'::regclass) then raise exception 'Verificación: RLS apagada'; end if;
end $v$;
