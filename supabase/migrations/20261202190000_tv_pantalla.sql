-- Vuelta grande · ítem 24 · La pantalla del gimnasio (/tv, y /pantalla lleva ahí). Ya estaba: la TV autorizada con su token, la clase de
-- ahora, la que sigue y las entradas en vivo (nombre e inicial). Se suma, detrás de la llave pantalla_gimnasio (apagada en los reales,
-- prendida en los demo): las clases de hoy con su cupo, cuántos entraron en la última hora y los logros del día (50 o 100 visitas, cumple),
-- siempre con el primer nombre y la inicial del apellido. Nunca el color, el plan ni lo que debe.

do $g$
begin
  if to_regprocedure('public.tv_estado(text)') is null then raise exception 'Guarda: falta tv_estado'; end if;
  if to_regprocedure('privado.logros_del_dia(uuid, timestamptz)') is null then raise exception 'Guarda: falta 20261202140000 (logros_del_dia)'; end if;
end $g$;

create or replace function privado.tv_extra(p_gimnasio_id uuid, p_sede_id uuid) returns jsonb
language plpgsql stable set search_path = '' as $$
declare zona text; hoy date;
begin
  if not privado.funcion_activa(p_gimnasio_id, 'pantalla_gimnasio') then return '{}'::jsonb; end if;
  select g.zona_horaria into zona from public.gimnasios g where g.id = p_gimnasio_id;
  hoy := privado.dia_local(now(), zona);
  return jsonb_build_object(
    'clases_hoy', coalesce((select jsonb_agg(jsonb_build_object('clase_id', c.id, 'actividad', coalesce(a.nombre, 'Clase'), 'inicio', c.inicio, 'fin', c.fin, 'cupo', c.cupo,
                              'anotados', (select count(*)::int from public.reservas r where r.clase_id = c.id and r.estado = 'confirmada'),
                              'termino', c.fin <= now()) order by c.inicio)
                             from public.clases c left join public.actividades a on a.id = c.actividad_id
                            where c.sede_id = p_sede_id and c.cancelada_en is null
                              and c.inicio >= privado.medianoche(hoy, zona) and c.inicio < privado.medianoche(hoy + 1, zona)), '[]'::jsonb),
    'entradas_hora', (select count(distinct i.socio_id)::int from public.ingresos i
                       where i.gimnasio_id = p_gimnasio_id and i.sede_id = p_sede_id and i.anulado_en is null
                         and i.resultado in ('entro', 'entro_modo_aviso', 'forzado') and i.momento > now() - interval '1 hour'),
    'logros', coalesce((select jsonb_agg(l - 'socio_id') from jsonb_array_elements(privado.logros_del_dia(p_gimnasio_id, now())) l), '[]'::jsonb));
end $$;
revoke all on function privado.tv_extra(uuid, uuid) from public, anon, authenticated;

do $t$
declare def text := pg_get_functiondef('public.tv_estado(text)'::regprocedure);
        ancla text := 'return jsonb_build_object(''tv'', t.nombre, ''modo'', t.modo,';
begin
  if position('tv_extra' in def) = 0 then
    if (length(def) - length(replace(def, ancla, ''))) / length(ancla) <> 1 then raise exception 'Guarda: tv_estado cambió'; end if;
    def := replace(def, ancla, 'return privado.tv_extra(t.gimnasio_id, t.sede_id) || jsonb_build_object(''tv'', t.nombre, ''modo'', t.modo,');
    execute def;
  end if;
end $t$;

do $cat$
declare def text := pg_get_functiondef('privado.funciones_nuevas_catalogo()'::regprocedure);
begin
  if position('''pantalla_gimnasio''' in def) = 0 then
    if def !~ '\)\s*\)\s*\$function\$\s*$' then raise exception 'Guarda: el catálogo de funciones nuevas no termina como se esperaba'; end if;
    def := regexp_replace(def, '\)\s*\)\s*\$function\$\s*$',
      E'),\n    jsonb_build_object(''clave'', ''pantalla_gimnasio'', ''titulo'', ''Pantalla del gimnasio'', ''plata'', false,\n'
      || E'      ''explicacion'', ''La TV de la sala suma las clases de hoy con su cupo, cuántos entraron en la última hora y los logros del día (nombre e inicial).'',\n'
      || E'      ''novedad'', ''La TV del gimnasio ahora muestra las clases del día, el movimiento de la última hora y quién festeja algo hoy.'')\n  )\n$function$\n');
    execute def;
  end if;
end $cat$;
insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en)
select g.id, 'pantalla_gimnasio', true, now(), now() from public.gimnasios g where g.es_demo
on conflict (gimnasio_id, clave) do nothing;

do $v$
begin
  if position('tv_extra' in pg_get_functiondef('public.tv_estado(text)'::regprocedure)) = 0 then raise exception 'Verificación: tv_estado sin lo nuevo'; end if;
  if not exists (select 1 from jsonb_array_elements(privado.funciones_nuevas_catalogo()) c where c ->> 'clave' = 'pantalla_gimnasio') then raise exception 'Verificación: falta la llave'; end if;
end $v$;
