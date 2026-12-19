-- Rutinas (19/12, etapa 10 del plan) · biblioteca de plantillas de Pase (se traen al gimnasio con un clic) y objetivos del socio
-- (de fuerza, de asistencia o propios en texto; los puede poner el profe y se ve quién). Detrás de la llave "rutinas_2": prendida en los
-- [demo], apagada en los reales. Aditiva e idempotente. NO se guarda el peso corporal (datos de salud).
do $g$ begin
  if to_regprocedure('privado.funciones_nuevas_catalogo()') is null or to_regclass('public.rutinas') is null or to_regclass('public.registros_ejercicio') is null
     or to_regprocedure('privado.exigir_socio_o_rutinas(uuid)') is null then
    raise exception 'Guarda: faltan el catálogo de funciones nuevas, las rutinas o el permiso de rutinas';
  end if;
end $g$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''rutinas_2''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''rutinas_2'', ''titulo'', ''Biblioteca de rutinas y objetivos'', ''plata'', false,\n'
      || E'      ''explicacion'', ''Rutinas listas de Pase para traer con un clic, y objetivos de fuerza y de asistencia para cada socio.'',\n'
      || E'      ''novedad'', ''Ahora podés traer rutinas listas de Pase y ponerle objetivos a cada socio.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;

insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'rutinas_2', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

create table if not exists public.objetivos_socio (
  id uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id) on delete cascade,
  socio_id uuid not null references public.socios(id) on delete cascade,
  tipo text not null check (tipo in ('fuerza', 'asistencia', 'texto')),
  texto text check (texto is null or length(trim(texto)) between 1 and 120),
  ejercicio_id uuid references public.ejercicios(id) on delete cascade,
  meta numeric(8,2) check (meta is null or meta > 0),
  puesto_por uuid references public.equipo(id) on delete set null,
  creado_en timestamptz not null default now(),
  quitado_en timestamptz,
  check ((tipo = 'fuerza' and ejercicio_id is not null and meta is not null and meta <= 1000)
      or (tipo = 'asistencia' and meta is not null and meta between 1 and 7)
      or (tipo = 'texto' and texto is not null))
);
create index if not exists objetivos_socio_socio on public.objetivos_socio (socio_id) where quitado_en is null;
alter table public.objetivos_socio enable row level security;
revoke all on table public.objetivos_socio from public, anon, authenticated;
grant all on table public.objetivos_socio to service_role;

-- Poner un objetivo: el socio los suyos; el profe, la encargada o la dueña, los de cualquiera (queda quién lo puso).
create or replace function public.crear_objetivo(p_socio_id uuid, p_tipo text, p_texto text default null, p_ejercicio_id uuid default null, p_meta numeric default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid; eq uuid; nuevo uuid;
begin
  g := privado.exigir_socio_o_rutinas(p_socio_id);
  perform privado.exigir_funcion(g, 'rutinas_2');
  if p_tipo not in ('fuerza', 'asistencia', 'texto') then raise exception 'Elegí qué tipo de objetivo es' using errcode = '22023'; end if;
  if p_tipo = 'fuerza' and (p_ejercicio_id is null or not exists (select 1 from public.ejercicios e where e.id = p_ejercicio_id and e.gimnasio_id = g)) then raise exception 'Elegí un ejercicio de este gimnasio' using errcode = '22023'; end if;
  if p_tipo = 'fuerza' and (p_meta is null or p_meta <= 0 or p_meta > 1000) then raise exception 'La meta va de 1 a 1000 kg' using errcode = '22023'; end if;
  if p_tipo = 'asistencia' and (p_meta is null or p_meta < 1 or p_meta > 7) then raise exception 'Las veces por semana van de 1 a 7' using errcode = '22023'; end if;
  if p_tipo = 'texto' and (p_texto is null or length(trim(p_texto)) = 0) then raise exception 'Escribí tu objetivo' using errcode = '22023'; end if;
  if p_texto is not null and length(trim(p_texto)) > 120 then raise exception 'El objetivo: hasta 120 letras' using errcode = '22023'; end if;
  if (select count(*) from public.objetivos_socio where socio_id = p_socio_id and quitado_en is null) >= 10 then raise exception 'Hay demasiados objetivos: quitá alguno' using errcode = '22023'; end if;
  select e.id into eq from public.equipo e where e.gimnasio_id = g and e.usuario_id = auth.uid() and e.activo and p_socio_id not in (select privado.mis_socios());
  insert into public.objetivos_socio (gimnasio_id, socio_id, tipo, texto, ejercicio_id, meta, puesto_por)
  values (g, p_socio_id, p_tipo, nullif(trim(coalesce(p_texto, '')), ''), case when p_tipo = 'fuerza' then p_ejercicio_id end, case when p_tipo <> 'texto' then p_meta end, eq) returning id into nuevo;
  return nuevo;
end $$;

create or replace function public.quitar_objetivo(p_objetivo_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare o public.objetivos_socio; n int;
begin
  select * into o from public.objetivos_socio where id = p_objetivo_id and quitado_en is null;
  if not found then raise exception 'Ese objetivo no existe o ya se quitó' using errcode = '22023'; end if;
  perform privado.exigir_socio_o_rutinas(o.socio_id);
  perform privado.exigir_funcion(o.gimnasio_id, 'rutinas_2');
  update public.objetivos_socio set quitado_en = now() where id = p_objetivo_id and quitado_en is null;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'No se pudo quitar el objetivo' using errcode = '22023'; end if;
end $$;

-- Los objetivos con su avance: fuerza = el mejor peso anotado en ese ejercicio; asistencia = días con entreno esta semana (rutina o clase).
create or replace function public.objetivos_de_socio(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g uuid; zona text; lunes date;
begin
  g := privado.exigir_socio_o_rutinas(p_socio_id);
  perform privado.exigir_funcion(g, 'rutinas_2');
  select zona_horaria into zona from public.gimnasios where id = g;
  lunes := date_trunc('week', (now() at time zone zona))::date;
  return coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'tipo', o.tipo, 'texto', o.texto, 'ejercicio', e.nombre, 'meta', o.meta,
      'puesto_por', q.nombre,
      'actual', case o.tipo
        when 'fuerza' then (select max(r.peso) from public.registros_ejercicio r where r.socio_id = o.socio_id and r.ejercicio_id = o.ejercicio_id and r.anulado_en is null)
        when 'asistencia' then (select count(distinct d)::numeric from (
            select h.fecha d from public.rutina_dias_hechos h where h.socio_id = o.socio_id and h.fecha >= lunes
            union select (a.creado_en at time zone zona)::date from public.asistencias a where a.socio_id = o.socio_id and a.anulada_en is null and (a.creado_en at time zone zona)::date >= lunes) x)
        end,
      'cumplido', case o.tipo
        when 'fuerza' then coalesce((select max(r.peso) from public.registros_ejercicio r where r.socio_id = o.socio_id and r.ejercicio_id = o.ejercicio_id and r.anulado_en is null), 0) >= o.meta
        else null end)
      order by o.creado_en)
    from public.objetivos_socio o
    left join public.ejercicios e on e.id = o.ejercicio_id
    left join public.equipo q on q.id = o.puesto_por
    where o.socio_id = p_socio_id and o.quitado_en is null), '[]'::jsonb);
end $$;

-- La biblioteca de Pase (solo el catálogo: clave, nombre, descripción, cuántos ejercicios).
create or replace function privado.plantillas_pase() returns jsonb
language sql immutable set search_path = '' as $$
  select '{"principiante":{"nombre":"Principiante · cuerpo completo","descripcion":"Tres días por semana, máquinas y peso del cuerpo, para empezar sin lesionarse.","items":[[1,"Sentadilla en prensa","piernas","maquina",3,"12"],[1,"Press de pecho en máquina","pecho","maquina",3,"12"],[1,"Remo en máquina","espalda","maquina",3,"12"],[1,"Plancha","core","peso_corporal",3,"30 s"],[2,"Peso muerto con mancuernas","piernas","mancuernas",3,"10"],[2,"Press de hombros con mancuernas","hombros","mancuernas",3,"10"],[2,"Jalón al pecho","espalda","polea",3,"12"],[2,"Abdominales","core","peso_corporal",3,"15"],[3,"Zancadas","piernas","peso_corporal",3,"10"],[3,"Flexiones","pecho","peso_corporal",3,"8"],[3,"Remo con mancuerna","espalda","mancuernas",3,"10"],[3,"Puente de glúteos","gluteos","peso_corporal",3,"15"]]},"hipertrofia":{"nombre":"Hipertrofia · empuje, tirón y piernas","descripcion":"Tres días: empuje, tirón y piernas, con series de 8 a 12.","items":[[1,"Press de banca","pecho","barra",4,"8-10"],[1,"Press inclinado con mancuernas","pecho","mancuernas",3,"10"],[1,"Press militar","hombros","barra",3,"10"],[1,"Fondos o tríceps en polea","brazos","polea",3,"12"],[2,"Dominadas o jalón al pecho","espalda","polea",4,"8-10"],[2,"Remo con barra","espalda","barra",4,"10"],[2,"Remo en polea baja","espalda","polea",3,"12"],[2,"Curl de bíceps","brazos","mancuernas",3,"12"],[3,"Sentadilla","piernas","barra",4,"8-10"],[3,"Peso muerto rumano","piernas","barra",3,"10"],[3,"Prensa","piernas","maquina",3,"12"],[3,"Elevación de gemelos","piernas","maquina",4,"15"]]},"gluteos":{"nombre":"Glúteos y piernas","descripcion":"Tres días enfocados en glúteos, cuádriceps y femorales.","items":[[1,"Hip thrust","gluteos","barra",4,"10"],[1,"Sentadilla sumo","piernas","mancuernas",3,"12"],[1,"Patada de glúteo en polea","gluteos","polea",3,"15"],[1,"Abducción en máquina","gluteos","maquina",3,"15"],[2,"Peso muerto rumano","piernas","barra",4,"10"],[2,"Zancada caminando","piernas","mancuernas",3,"12"],[2,"Curl femoral","piernas","maquina",3,"12"],[2,"Puente de glúteos","gluteos","peso_corporal",3,"20"],[3,"Sentadilla búlgara","piernas","mancuernas",3,"10"],[3,"Prensa","piernas","maquina",4,"12"],[3,"Extensión de cuádriceps","piernas","maquina",3,"12"],[3,"Elevación de gemelos","piernas","maquina",3,"15"]]},"fuerza5x5":{"nombre":"Fuerza 5×5","descripcion":"Dos sesiones que se alternan: cinco series de cinco con los básicos.","items":[[1,"Sentadilla","piernas","barra",5,"5"],[1,"Press de banca","pecho","barra",5,"5"],[1,"Remo con barra","espalda","barra",5,"5"],[2,"Sentadilla","piernas","barra",5,"5"],[2,"Press militar","hombros","barra",5,"5"],[2,"Peso muerto","piernas","barra",1,"5"]]},"funcional_casa":{"nombre":"Funcional en casa","descripcion":"Sin máquinas: peso del cuerpo y una banda, tres días.","items":[[1,"Sentadilla libre","piernas","peso_corporal",4,"15"],[1,"Flexiones","pecho","peso_corporal",4,"10"],[1,"Remo con banda","espalda","banda",4,"12"],[1,"Plancha","core","peso_corporal",3,"30 s"],[2,"Zancadas","piernas","peso_corporal",4,"12"],[2,"Puente de glúteos","gluteos","peso_corporal",4,"15"],[2,"Press de hombros con banda","hombros","banda",3,"12"],[2,"Mountain climbers","cardio","peso_corporal",3,"30 s"],[3,"Burpees","completo","peso_corporal",4,"10"],[3,"Sentadilla con salto","piernas","peso_corporal",3,"12"],[3,"Fondos en silla","brazos","peso_corporal",3,"10"],[3,"Abdominales bicicleta","core","peso_corporal",3,"20"]]}}'::jsonb
$$;
revoke all on function privado.plantillas_pase() from public, anon, authenticated;

create or replace function public.biblioteca_pase(p_gimnasio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'profe']);
  perform privado.exigir_funcion(p_gimnasio_id, 'rutinas_2');
  return (select jsonb_agg(jsonb_build_object('clave', k, 'nombre', v->>'nombre', 'descripcion', v->>'descripcion',
            'ejercicios', jsonb_array_length(v->'items'), 'dias', (select count(distinct i->>0) from jsonb_array_elements(v->'items') i),
            'ya_traida', exists (select 1 from public.rutinas r where r.gimnasio_id = p_gimnasio_id and r.nombre = v->>'nombre')) order by k)
          from jsonb_each(privado.plantillas_pase()) t(k, v));
end $$;

-- Traer una plantilla: crea la rutina y los ejercicios que falten (por nombre). Si ya la trajiste, avisa y no duplica.
create or replace function public.traer_plantilla_pase(p_gimnasio_id uuid, p_clave text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare e public.equipo; p jsonb; rid uuid; it jsonb; eid uuid; n int := 0; ult_dia int := 0;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  perform privado.exigir_funcion(p_gimnasio_id, 'rutinas_2');
  p := privado.plantillas_pase() -> p_clave;
  if p is null then raise exception 'Esa rutina no está en la biblioteca' using errcode = '22023'; end if;
  if exists (select 1 from public.rutinas r where r.gimnasio_id = p_gimnasio_id and r.nombre = p->>'nombre') then raise exception 'Ya trajiste esta rutina' using errcode = '22023'; end if;
  insert into public.rutinas (gimnasio_id, nombre, descripcion, creado_por) values (p_gimnasio_id, p->>'nombre', p->>'descripcion', e.usuario_id) returning id into rid;
  for it in select * from jsonb_array_elements(p->'items') loop
    select x.id into eid from public.ejercicios x where x.gimnasio_id = p_gimnasio_id and lower(x.nombre) = lower(it->>1) order by x.activo desc limit 1;
    if eid is null then
      insert into public.ejercicios (gimnasio_id, nombre, grupo, equipo) values (p_gimnasio_id, it->>1, it->>2, it->>3) returning id into eid;
    end if;
    if (it->>0)::int <> ult_dia then n := 0; ult_dia := (it->>0)::int; end if;
    n := n + 1;
    insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones) values (p_gimnasio_id, rid, (it->>0)::int, n, eid, (it->>4)::int, it->>5);
  end loop;
  return rid;
end $$;

do $perm$
declare f text;
begin
  foreach f in array array['public.crear_objetivo(uuid,text,text,uuid,numeric)', 'public.quitar_objetivo(uuid)', 'public.objetivos_de_socio(uuid)', 'public.biblioteca_pase(uuid)', 'public.traer_plantilla_pase(uuid,text)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $perm$;

do $v$
begin
  if position('''rutinas_2''' in pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure)) = 0 then raise exception 'Verificación: rutinas_2 no quedó en el catálogo'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio f join public.gimnasios g on g.id = f.gimnasio_id where f.clave = 'rutinas_2' and not g.es_demo) then raise exception 'Verificación: rutinas_2 no puede estar prendida en un gimnasio real'; end if;
  if not (select relrowsecurity from pg_class where oid = 'public.objetivos_socio'::regclass) then raise exception 'Verificación: objetivos_socio necesita RLS'; end if;
end $v$;
