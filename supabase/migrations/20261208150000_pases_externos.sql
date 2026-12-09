-- Vuelta 3 · 3 (8/12) · Wellhub y TotalPass en la Entrada: el código de cada socio y su visita. No toca cobros, caja, coberturas ni la regla
-- de la puerta (calcular_acceso): quien autoriza es la app externa y el equipo la anota. Llave pases_externos.
do $g$ begin
  if to_regclass('public.ingresos') is null or to_regprocedure('privado.exigir_funcion(uuid, text)') is null then raise exception 'Guarda: faltan ingresos o las llaves'; end if;
end $g$;

-- ── La llave: prendida en los [demo], apagada en los gimnasios reales ──
do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''pases_externos''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''pases_externos'', ''titulo'', ''Entradas por Wellhub y TotalPass'', ''plata'', false,\n'
      || E'      ''explicacion'', ''En la Entrada: el socio que viene por Wellhub o TotalPass se registra con su código y cuenta como visita. No toca cobros ni caja.'',\n'
      || E'      ''novedad'', ''La Entrada registra a los que vienen por Wellhub o TotalPass, con su código.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;
insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'pases_externos', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;


create table if not exists public.pases_externos (
  id          uuid primary key default gen_random_uuid(),
  gimnasio_id uuid not null references public.gimnasios(id),
  socio_id    uuid not null,
  proveedor   text not null check (proveedor in ('wellhub', 'totalpass')),
  codigo      text not null check (length(codigo) between 3 and 60),
  creado_en   timestamptz not null default now(),
  creado_por  uuid,
  quitado_en  timestamptz,
  unique (gimnasio_id, id),
  foreign key (gimnasio_id, socio_id) references public.socios (gimnasio_id, id) on delete cascade,
  foreign key (gimnasio_id, creado_por) references public.equipo (gimnasio_id, id)
);
create unique index if not exists pases_externos_codigo on public.pases_externos (gimnasio_id, proveedor, codigo) where quitado_en is null;
select privado.politicas_estandar('public.pases_externos', array['dueno', 'encargado', 'recepcion'], null, false);
revoke all on table public.pases_externos from anon;
revoke insert, update, delete, truncate, references, trigger on public.pases_externos from authenticated;

-- Al borrar los datos de un socio, su código tampoco queda.
create or replace function privado.pases_externos_olvidar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.pases_externos p set codigo = 'borrado-' || p.id, quitado_en = coalesce(p.quitado_en, now()) where p.socio_id = new.id;
  return null;
end $$;
revoke all on function privado.pases_externos_olvidar() from public, anon, authenticated;
drop trigger if exists pases_externos_olvidar on public.socios;
create trigger pases_externos_olvidar after update of anonimizado_en on public.socios
  for each row when (new.anonimizado_en is not null) execute function privado.pases_externos_olvidar();

-- Registra la visita. Con un código nuevo hay que decir de quién es. La misma persona dos veces en el día cuenta una.
create or replace function public.registrar_pase_externo(p_gimnasio_id uuid, p_proveedor text, p_codigo text, p_socio_id uuid default null, p_sede_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  e public.equipo; s public.socios; v_codigo text := upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g'));
  v_sede uuid; zona text; marca text; ya boolean;
begin
  e := privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'pases_externos');
  if p_proveedor is null or p_proveedor not in ('wellhub', 'totalpass') then raise exception 'Elegí Wellhub o TotalPass.' using errcode = '22023'; end if;
  if length(v_codigo) not between 3 and 60 then raise exception 'Escribí el código de la app (de 3 a 60 letras o números).' using errcode = '22023'; end if;
  marca := case p_proveedor when 'wellhub' then 'Wellhub' else 'TotalPass' end;
  -- Dos toques a la vez con el mismo código: uno por vez.
  perform pg_advisory_xact_lock(hashtextextended('pase:' || p_gimnasio_id::text || p_proveedor || v_codigo, 0));
  select so.* into s from public.pases_externos x join public.socios so on so.id = x.socio_id
   where x.gimnasio_id = p_gimnasio_id and x.proveedor = p_proveedor and x.codigo = v_codigo and x.quitado_en is null;
  if s.id is null then
    if p_socio_id is null then raise exception 'Ese código todavía no está asignado: decí de qué socio es.' using errcode = 'P0002'; end if;
    select * into s from public.socios so where so.gimnasio_id = p_gimnasio_id and so.id = p_socio_id and so.anonimizado_en is null;
    if s.id is null then raise exception 'Ese socio no es de este gimnasio.'; end if;
    insert into public.pases_externos (gimnasio_id, socio_id, proveedor, codigo, creado_por) values (p_gimnasio_id, s.id, p_proveedor, v_codigo, e.id);
  elsif p_socio_id is not null and p_socio_id <> s.id then
    raise exception 'Ese código ya es de %.', trim(s.nombre || ' ' || s.apellido);
  end if;
  v_sede := coalesce(e.sede_id, p_sede_id, (select x.id from public.sedes x where x.gimnasio_id = p_gimnasio_id order by x.creado_en limit 1));
  if not exists (select 1 from public.sedes x where x.gimnasio_id = p_gimnasio_id and x.id = v_sede) then raise exception 'Sede inválida'; end if;
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  ya := exists (select 1 from public.ingresos i where i.socio_id = s.id and i.motivo = 'pase_externo' and i.anulado_en is null
                  and privado.dia_local(i.momento, zona) = privado.dia_local(now(), zona));
  if not ya then
    insert into public.ingresos (gimnasio_id, sede_id, socio_id, via_acceso, resultado, color, motivo, texto, registrado_por)
    values (p_gimnasio_id, v_sede, s.id, 'recepcion', 'entro', 'verde', 'pase_externo', 'Entra por ' || marca, e.id);
  end if;
  return jsonb_build_object('socio_id', s.id, 'nombre', trim(s.nombre || ' ' || s.apellido), 'texto', 'Entra por ' || marca, 'ya', ya);
end $$;
revoke all on function public.registrar_pase_externo(uuid, text, text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.registrar_pase_externo(uuid, text, text, uuid, uuid) to authenticated, service_role;

-- La Entrada pregunta si tiene que mostrar el formulario (apagada = error).
create or replace function public.pases_externos_prendido(p_gimnasio_id uuid) returns boolean
language plpgsql stable security definer set search_path = '' as $$
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado', 'recepcion']);
  perform privado.exigir_funcion(p_gimnasio_id, 'pases_externos');
  return true;
end $$;
revoke all on function public.pases_externos_prendido(uuid) from public, anon, authenticated;
grant execute on function public.pases_externos_prendido(uuid) to authenticated, service_role;

do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure);
  if position('''pases_externos_prendido''' in d) = 0 then
    n := replace(d, '''prospectos_panel'',', '''prospectos_panel'',''pases_externos_prendido'',');
    if n = d then raise exception 'Guarda: lote_lecturas no tiene prospectos_panel'; end if;
    execute n;
  end if;
end $m$;

do $v$
begin
  if has_function_privilege('anon', 'public.registrar_pase_externo(uuid, text, text, uuid, uuid)', 'execute') then raise exception 'Verificación: quedó para anon'; end if;
  if exists (select 1 from public.funciones_nuevas_gimnasio x join public.gimnasios g on g.id = x.gimnasio_id
              where not g.es_demo and x.clave = 'pases_externos' and x.activa) then raise exception 'Verificación: pases_externos prendida en un gimnasio real'; end if;
end $v$;
