-- TV del gimnasio (19/12, etapa 13 del plan) · la TV de la sala rota bloques (clase de ahora, los más constantes del mes, cumpleaños, novedades),
-- tiene modo noche y el gimnasio elige qué bloques se muestran. El socio puede salir del ranking desde su app (solo nombre e inicial, nunca plata).
-- Detrás de la llave "tv_2": prendida en los [demo], apagada en los reales. Aditiva e idempotente.
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.pantallas_tv') is null or to_regclass('public.preferencias_socio') is null
     or to_regclass('public.novedades_gimnasio') is null then
    raise exception 'Guarda: faltan el catálogo, las TVs, las preferencias del socio o las novedades';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''tv_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''tv_2'', ''titulo'', ''TV de la sala con bloques'', ''plata'', false,\n'
      || E'      ''explicacion'', ''La TV rota la clase de ahora, los más constantes del mes, los cumpleaños y las novedades, con modo noche.'',\n'
      || E'      ''novedad'', ''La TV de la sala ahora rota bloques y se apaga de noche.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'tv_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

alter table public.preferencias_socio add column if not exists sale_ranking boolean not null default false;

create table if not exists public.tv_ajustes (
  tv_id uuid primary key references public.pantallas_tv(id) on delete cascade,
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  bloques text[] not null default array['clase', 'constantes', 'cumples', 'novedades'] check (bloques <@ array['clase', 'constantes', 'cumples', 'novedades'] and cardinality(bloques) >= 1),
  noche_desde time,
  noche_hasta time,
  rotar_segundos int not null default 12 check (rotar_segundos between 5 and 60),
  actualizado_en timestamptz not null default now(),
  check ((noche_desde is null) = (noche_hasta is null))
);
alter table public.tv_ajustes enable row level security;
revoke all on table public.tv_ajustes from public, anon, authenticated;
grant all on table public.tv_ajustes to service_role;

-- El socio elige salir (o volver) al ranking de los más constantes. Solo él.
create or replace function public.guardar_salir_ranking(p_socio_id uuid, p_sale boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare g uuid; n int;
begin
  g := privado.exigir_mi_socio(p_socio_id);
  if p_sale is null then raise exception 'Elegí si salís o no' using errcode = '22023'; end if;
  insert into public.preferencias_socio (socio_id, gimnasio_id, sale_ranking, actualizado_en) values (p_socio_id, g, p_sale, now())
  on conflict (socio_id) do update set sale_ranking = excluded.sale_ranking, actualizado_en = now();
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar tu elección' using errcode = '22023'; end if;
end $$;

create or replace function public.mi_ranking_tv(p_socio_id uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_mi_socio(p_socio_id);
  return coalesce((select p.sale_ranking from public.preferencias_socio p where p.socio_id = p_socio_id), false);
end $$;

-- El gimnasio elige qué bloques muestra cada TV y el horario de noche (la pantalla se apaga y queda la hora).
create or replace function public.configurar_tv_bloques(p_gimnasio_id uuid, p_tv_id uuid, p_bloques text[], p_noche_desde time default null, p_noche_hasta time default null, p_rotar_segundos int default 12) returns void
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'tv_2');
  if not exists (select 1 from public.pantallas_tv t where t.id = p_tv_id and t.gimnasio_id = p_gimnasio_id and t.revocada_en is null) then raise exception 'Esa TV no existe' using errcode = '22023'; end if;
  if p_bloques is null or cardinality(p_bloques) < 1 or not (p_bloques <@ array['clase', 'constantes', 'cumples', 'novedades']) then raise exception 'Elegí al menos un bloque válido' using errcode = '22023'; end if;
  if (p_noche_desde is null) <> (p_noche_hasta is null) then raise exception 'El modo noche necesita desde y hasta' using errcode = '22023'; end if;
  insert into public.tv_ajustes (tv_id, gimnasio_id, bloques, noche_desde, noche_hasta, rotar_segundos) values (p_tv_id, p_gimnasio_id, p_bloques, p_noche_desde, p_noche_hasta, p_rotar_segundos)
  on conflict (tv_id) do update set bloques = excluded.bloques, noche_desde = excluded.noche_desde, noche_hasta = excluded.noche_hasta, rotar_segundos = excluded.rotar_segundos, actualizado_en = now();
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo guardar' using errcode = '22023'; end if;
end $$;

create or replace function public.ajustes_tv_gimnasio(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion', 'profe']);
  perform privado.exigir_funcion(p_gimnasio_id, 'tv_2');
  return coalesce((select jsonb_agg(jsonb_build_object('tv_id', t.id, 'nombre', t.nombre, 'bloques', coalesce(a.bloques, array['clase', 'constantes', 'cumples', 'novedades']),
      'noche_desde', a.noche_desde, 'noche_hasta', a.noche_hasta, 'rotar_segundos', coalesce(a.rotar_segundos, 12)) order by t.creado_en)
    from public.pantallas_tv t left join public.tv_ajustes a on a.tv_id = t.id where t.gimnasio_id = p_gimnasio_id and t.revocada_en is null), '[]'::jsonb);
end $$;

-- Lo que rota en la TV. Solo nombre de pila e inicial; nunca plan, deuda ni color. Sin llave prendida, la base no manda nada.
create or replace function public.tv_bloques(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare t public.pantallas_tv; a public.tv_ajustes; zona text; hoy date; hora time; noche boolean := false; bl text[];
begin
  select * into t from public.pantallas_tv where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if t.id is null or t.revocada_en is not null then raise exception 'Esta TV no está autorizada.' using errcode = '42501'; end if;
  if not exists (select 1 from public.funciones_nuevas_gimnasio f where f.gimnasio_id = t.gimnasio_id and f.clave = 'tv_2' and f.activa) then return jsonb_build_object('activa', false); end if;
  select * into a from public.tv_ajustes x where x.tv_id = t.id;
  bl := coalesce(a.bloques, array['clase', 'constantes', 'cumples', 'novedades']);
  select g.zona_horaria into zona from public.gimnasios g where g.id = t.gimnasio_id;
  hoy := (now() at time zone zona)::date; hora := (now() at time zone zona)::time;
  if a.noche_desde is not null then noche := case when a.noche_desde <= a.noche_hasta then hora >= a.noche_desde and hora < a.noche_hasta else hora >= a.noche_desde or hora < a.noche_hasta end; end if;
  return jsonb_build_object('activa', true, 'noche', noche, 'rotar_segundos', coalesce(a.rotar_segundos, 12), 'bloques', to_jsonb(bl),
    'constantes', case when 'constantes' = any (bl) then coalesce((
      select jsonb_agg(jsonb_build_object('nombre', c.nom, 'veces', c.veces) order by c.veces desc, c.nom)
        from (select trim(s.nombre || ' ' || coalesce(left(nullif(s.apellido, ''), 1) || '.', '')) nom, count(distinct (i.momento at time zone zona)::date) veces
                from public.ingresos i join public.socios s on s.id = i.socio_id
                left join public.preferencias_socio p on p.socio_id = s.id
               where i.gimnasio_id = t.gimnasio_id and i.anulado_en is null and i.resultado in ('entro', 'entro_modo_aviso', 'forzado')
                 and (i.momento at time zone zona)::date >= date_trunc('month', hoy)::date and s.dado_de_baja_en is null and coalesce(p.sale_ranking, false) = false
               group by s.id, s.nombre, s.apellido order by 2 desc, 1 limit 5) c), '[]'::jsonb) else '[]'::jsonb end,
    'cumples', case when 'cumples' = any (bl) then coalesce((
      select jsonb_agg(trim(s.nombre || ' ' || coalesce(left(nullif(s.apellido, ''), 1) || '.', '')) order by s.nombre)
        from public.socios s where s.gimnasio_id = t.gimnasio_id and s.dado_de_baja_en is null and s.fecha_nacimiento is not null
         and to_char(s.fecha_nacimiento, 'MM-DD') = to_char(hoy, 'MM-DD')), '[]'::jsonb) else '[]'::jsonb end,
    'novedades', case when 'novedades' = any (bl) then coalesce((
      select jsonb_agg(n.texto order by n.creado_en desc) from public.novedades_gimnasio n
       where n.gimnasio_id = t.gimnasio_id and n.quitado_en is null and (n.desde is null or n.desde <= now()) and (n.hasta is null or n.hasta >= now())), '[]'::jsonb) else '[]'::jsonb end);
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.guardar_salir_ranking(uuid,boolean)', 'public.mi_ranking_tv(uuid)', 'public.configurar_tv_bloques(uuid,uuid,text[],time,time,int)', 'public.ajustes_tv_gimnasio(uuid)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
  revoke all on function public.tv_bloques(text) from public;
  grant execute on function public.tv_bloques(text) to anon, authenticated, service_role;
end $perm$;

do $v$
begin
  if position('''tv_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: tv_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'tv_2' and not g.es_demo) then raise exception 'Verificación: tv_2 no puede estar prendida en un gimnasio real'; end if;
  if not (select relrowsecurity from pg_class where oid = 'public.tv_ajustes'::regclass) then raise exception 'Verificación: tv_ajustes necesita RLS'; end if;
end $v$;
