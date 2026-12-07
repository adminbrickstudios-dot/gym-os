-- Permisos (aprobado por Mateo el 7/12) · R1, R3, R4 y R5.
--   R1  La recepción ve los pagos en la ficha y en el panel lateral (ya los veía en "Su historia").
--   R3  Un aviso de clase a gente sin celular a la vista no queda anotado como mandado; se cuentan solo los que sí.
--   R4  "Descargar mis datos" entregaba la fila entera del socio y de sus membresías, con campos internos: ahora, una lista de lo suyo.
--   R5  La recepción tiene Mensajes: en los gimnasios nuevos y en los demo. En un gimnasio que ya existe lo prende el dueño (Configuración).

do $g$
begin
  if to_regprocedure('public.admin_alta_gimnasio(text, text, text, text, text, text, text, uuid)') is null then raise exception 'Guarda: falta admin_alta_gimnasio'; end if;
end $g$;

do $m$
declare d text; n text;
begin
  -- R1
  d := pg_get_functiondef('public.ficha_socio(uuid)'::regprocedure);
  if position('''pagos'', case when e.rol in (''dueno'', ''encargado'', ''recepcion'')' in d) = 0 then
    n := replace(d, '''pagos'', case when e.rol in (''dueno'', ''encargado'')', '''pagos'', case when e.rol in (''dueno'', ''encargado'', ''recepcion'')');
    if n = d then raise exception 'Guarda: ficha_socio no tiene la condición de pagos que se esperaba'; end if;
    execute n;
  end if;

  -- R3
  d := pg_get_functiondef('public.avisar_clase(uuid, text)'::regprocedure);
  if position('con_celular' in d) = 0 then
    n := replace(d, 'v_id uuid; r jsonb;', 'v_id uuid; r jsonb; con_celular int;');
    n := replace(n, 'insert into public.avisos_clase (gimnasio_id, clase_id, texto, personas, creado_por)
  values (c.gimnasio_id, c.id, t, jsonb_array_length(r), eid) returning id into v_id;',
      'select count(*) into con_celular from jsonb_array_elements(r) x where nullif(x ->> ''telefono'', '''') is not null;
  if con_celular > 0 then
    insert into public.avisos_clase (gimnasio_id, clase_id, texto, personas, creado_por)
    values (c.gimnasio_id, c.id, t, con_celular, eid) returning id into v_id;
  end if;');
    if position('if con_celular > 0 then' in n) = 0 then raise exception 'Guarda: avisar_clase no tiene el insert que se esperaba'; end if;
    execute n;
  end if;

  -- R5: los gimnasios que se den de alta desde ahora.
  d := pg_get_functiondef('public.admin_alta_gimnasio(text, text, text, text, text, text, text, uuid)'::regprocedure);
  if position('config_mensajes' in d) = 0 then
    n := replace(d, 'perform privado.registrar_brik(''alta_gimnasio''', 'insert into public.config_mensajes (gimnasio_id, recepcion_ve) values (gid, true) on conflict (gimnasio_id) do nothing;
  perform privado.registrar_brik(''alta_gimnasio''');
    if n = d then raise exception 'Guarda: admin_alta_gimnasio no tiene lo que se esperaba'; end if;
    execute n;
  end if;
end $m$;

-- R5: los demo, ahora.
insert into public.config_mensajes (gimnasio_id, recepcion_ve)
select g.id, true from public.gimnasios g where g.es_demo
on conflict (gimnasio_id) do update set recepcion_ve = true, actualizado_en = now();

-- R4: solo lo del socio. Nada de anotaciones del equipo, quién cargó qué, ni identificadores internos.
create or replace function public.mis_datos(p_socio_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.socios;
begin
  if p_socio_id is null or p_socio_id not in (select privado.mis_socios()) then raise exception 'Sin permiso' using errcode = '42501'; end if;
  select * into s from public.socios where id = p_socio_id;
  return jsonb_build_object(
    'gimnasio', (select g.nombre from public.gimnasios g where g.id = s.gimnasio_id),
    'descargado_en', now(),
    'socio', jsonb_build_object('numero', s.numero, 'nombre', s.nombre, 'apellido', s.apellido, 'dni', s.dni, 'telefono', s.telefono, 'email', s.email,
      'fecha_nacimiento', s.fecha_nacimiento, 'contacto_emergencia_nombre', s.contacto_emergencia_nombre, 'contacto_emergencia_telefono', s.contacto_emergencia_telefono,
      'responsable_nombre', s.responsable_nombre, 'responsable_telefono', s.responsable_telefono, 'socio_desde', s.creado_en, 'dado_de_baja_en', s.dado_de_baja_en,
      'consentimiento_datos_en', s.consentimiento_datos_en, 'pidio_que_no_le_escriban_en', s.no_escribirle_en, 'meta_visitas_mes', s.meta_visitas_mes,
      'aviso_antes_de_clase', s.aviso_clase_1h),
    'membresias', coalesce((select jsonb_agg(jsonb_build_object('plan', pl.nombre, 'desde', x.inicio, 'baja_en', x.baja_en) order by x.inicio)
                             from public.suscripciones x join public.planes pl on pl.id = x.plan_id where x.socio_id = s.id), '[]'::jsonb),
    'coberturas', coalesce((select jsonb_agg(jsonb_build_object('desde', x.desde, 'hasta', x.hasta, 'anulada_en', x.anulada_en) order by x.desde) from public.coberturas x where x.socio_id = s.id), '[]'::jsonb),
    'pagos', coalesce((select jsonb_agg(jsonb_build_object('fecha', p.creado_en, 'medio', p.medio, 'monto', p.monto, 'estado', p.estado) order by p.creado_en)
                        from public.pagos p join public.ventas v on v.id = p.venta_id where v.socio_id = s.id), '[]'::jsonb),
    'entradas', coalesce((select jsonb_agg(jsonb_build_object('momento', i.momento, 'resultado', i.resultado) order by i.momento)
                           from public.ingresos i where i.socio_id = s.id and i.anulado_en is null), '[]'::jsonb),
    'reservas', coalesce((select jsonb_agg(jsonb_build_object('clase', c.inicio, 'estado', r.estado) order by c.inicio)
                           from public.reservas r join public.clases c on c.id = r.clase_id where r.socio_id = s.id), '[]'::jsonb),
    'registros_ejercicio', coalesce((select jsonb_agg(jsonb_build_object('momento', r.momento, 'ejercicio', e.nombre, 'peso', r.peso, 'repeticiones', r.repeticiones) order by r.momento)
                                      from public.registros_ejercicio r join public.ejercicios e on e.id = r.ejercicio_id where r.socio_id = s.id and r.anulado_en is null), '[]'::jsonb));
end $$;
revoke all on function public.mis_datos(uuid) from public, anon;
grant execute on function public.mis_datos(uuid) to authenticated;

do $v$
begin
  if exists (select 1 from public.gimnasios g where g.es_demo and not coalesce((select c.recepcion_ve from public.config_mensajes c where c.gimnasio_id = g.id), false)) then
    raise exception 'Verificación: quedó un demo sin Mensajes para la recepción'; end if;
  if position('to_jsonb(s)' in pg_get_functiondef('public.mis_datos(uuid)'::regprocedure)) > 0 then raise exception 'Verificación: mis_datos sigue mandando la fila entera'; end if;
end $v$;
