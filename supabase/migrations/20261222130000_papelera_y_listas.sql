-- Etapa 19 · 1b.4 y 1b.5 — Papelera de 30 días, selección en lote, exportar e importar con vista previa,
-- UNA sola familia de funciones para Planes, Cantina (productos), Rutinas, Clases (actividades) e Interesados.
-- Decisión: nada se borra de verdad (los pagos, ventas y reservas apuntan a estas filas). «Archivar» apaga la fila
-- como siempre (activo/activa/estado) y anota cuándo; la papelera muestra lo archivado en los últimos 30 días y lo
-- restaura. Pasados los 30 días la fila sigue archivada, pero ya no se ofrece para restaurar. Sin cron: el límite se calcula al leer.
-- Socios no entra en la papelera: la baja de un socio es un hecho con plata y constancia (dar_de_baja), no se deshace con un botón.
-- Aditiva: columnas nuevas nullable y funciones nuevas; el código anterior no las usa.

do $guarda$
begin
  if to_regprocedure('privado.exigir_equipo(uuid, text[])') is null then
    raise exception 'Falta privado.exigir_equipo';
  end if;
  if to_regprocedure('privado.telefono_normalizado(text, text)') is null then
    raise exception 'Falta privado.telefono_normalizado';
  end if;
end
$guarda$;

alter table public.planes add column if not exists archivado_en timestamptz;
alter table public.productos add column if not exists archivado_en timestamptz;
alter table public.rutinas add column if not exists archivado_en timestamptz;
alter table public.actividades add column if not exists archivado_en timestamptz;
alter table public.prospectos add column if not exists archivado_en timestamptz;

-- Anota cuándo se archivó una fila (y lo borra al restaurarla). tg_argv: columna y valor que significa «archivado».
create or replace function privado.marcar_archivado() returns trigger
language plpgsql set search_path = '' as $f$
declare v_ahora boolean; v_antes boolean;
begin
  v_ahora := (to_jsonb(new) ->> tg_argv[0]) = tg_argv[1];
  v_antes := tg_op = 'UPDATE' and (to_jsonb(old) ->> tg_argv[0]) = tg_argv[1];
  if v_ahora and not v_antes then new.archivado_en := now();
  elsif not v_ahora then new.archivado_en := null;
  end if;
  return new;
end $f$;
revoke execute on function privado.marcar_archivado() from public;

drop trigger if exists marcar_archivado on public.planes;
create trigger marcar_archivado before insert or update on public.planes for each row execute function privado.marcar_archivado('activo', 'false');
drop trigger if exists marcar_archivado on public.productos;
create trigger marcar_archivado before insert or update on public.productos for each row execute function privado.marcar_archivado('activo', 'false');
drop trigger if exists marcar_archivado on public.rutinas;
create trigger marcar_archivado before insert or update on public.rutinas for each row execute function privado.marcar_archivado('activa', 'false');
drop trigger if exists marcar_archivado on public.actividades;
create trigger marcar_archivado before insert or update on public.actividades for each row execute function privado.marcar_archivado('activa', 'false');
drop trigger if exists marcar_archivado on public.prospectos;
create trigger marcar_archivado before insert or update on public.prospectos for each row execute function privado.marcar_archivado('estado', 'no');

-- La lista de un tipo, lista para elegir y exportar: títulos y filas {id, celdas}. p_papelera = lo archivado en los últimos 30 días.
create or replace function public.lista_gimnasio(p_gimnasio_id uuid, p_tipo text, p_papelera boolean default false) returns jsonb
language plpgsql stable security definer set search_path = '' as $f$
declare
  v_zona text;
  v_res jsonb;
  v_corte timestamptz := now() - interval '30 days';
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  select coalesce(g.zona_horaria, 'UTC') into v_zona from public.gimnasios g where g.id = p_gimnasio_id;
  if p_tipo = 'planes' then
    select jsonb_build_object('titulos', jsonb_build_array('Nombre', 'Tipo', 'Duración (meses)', 'Clases', 'Matrícula', 'Archivado el'),
      'filas', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'celdas', jsonb_build_array(x.nombre, x.tipo, x.duracion_meses, x.cantidad_clases, x.matricula, to_char(x.archivado_en at time zone v_zona, 'DD/MM/YYYY'))) order by x.orden, x.nombre), '[]'::jsonb))
    into v_res from (select * from public.planes p where p.gimnasio_id = p_gimnasio_id and case when p_papelera then not p.activo and p.archivado_en > v_corte else p.activo end limit 2000) x;
  elsif p_tipo = 'productos' then
    select jsonb_build_object('titulos', jsonb_build_array('Nombre', 'Categoría', 'Precio', 'Costo', 'Stock mínimo', 'Archivado el'),
      'filas', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'celdas', jsonb_build_array(x.nombre, x.categoria, x.precio, x.costo, x.stock_minimo, to_char(x.archivado_en at time zone v_zona, 'DD/MM/YYYY'))) order by x.orden, x.nombre), '[]'::jsonb))
    into v_res from (select * from public.productos p where p.gimnasio_id = p_gimnasio_id and case when p_papelera then not p.activo and p.archivado_en > v_corte else p.activo end limit 2000) x;
  elsif p_tipo = 'rutinas' then
    select jsonb_build_object('titulos', jsonb_build_array('Nombre', 'Descripción', 'Semanas', 'Plantilla', 'Archivada el'),
      'filas', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'celdas', jsonb_build_array(x.nombre, x.descripcion, x.semanas, case when x.plantilla then 'Sí' else 'No' end, to_char(x.archivado_en at time zone v_zona, 'DD/MM/YYYY'))) order by x.nombre), '[]'::jsonb))
    into v_res from (select * from public.rutinas p where p.gimnasio_id = p_gimnasio_id and case when p_papelera then not p.activa and p.archivado_en > v_corte else p.activa end limit 2000) x;
  elsif p_tipo = 'clases' then
    select jsonb_build_object('titulos', jsonb_build_array('Nombre', 'Descripción', 'Archivada el'),
      'filas', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'celdas', jsonb_build_array(x.nombre, x.descripcion, to_char(x.archivado_en at time zone v_zona, 'DD/MM/YYYY'))) order by x.nombre), '[]'::jsonb))
    into v_res from (select * from public.actividades p where p.gimnasio_id = p_gimnasio_id and case when p_papelera then not p.activa and p.archivado_en > v_corte else p.activa end limit 2000) x;
  elsif p_tipo = 'interesados' then
    select jsonb_build_object('titulos', jsonb_build_array('Nombre', 'Teléfono', 'Interés', 'Origen', 'Estado', 'Nota', 'Archivado el'),
      'filas', coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'celdas', jsonb_build_array(x.nombre, x.telefono, x.interes, x.origen, x.estado, x.nota, to_char(x.archivado_en at time zone v_zona, 'DD/MM/YYYY'))) order by x.creado_en desc), '[]'::jsonb))
    into v_res from (select * from public.prospectos p where p.gimnasio_id = p_gimnasio_id and case when p_papelera then p.estado = 'no' and p.archivado_en > v_corte else p.estado <> 'no' end limit 2000) x;
  else
    raise exception 'Esa lista no existe' using errcode = '22023';
  end if;
  return v_res;
end $f$;

-- Archivar en lote (va a la papelera). Todo o nada: si alguno no existe, es de otro gimnasio o ya estaba archivado, error y no cambia nada.
create or replace function public.archivar_lote(p_gimnasio_id uuid, p_tipo text, p_ids uuid[]) returns integer
language plpgsql security definer set search_path = '' as $f$
declare v_ids uuid[]; v_n integer;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  select array_agg(distinct i) into v_ids from unnest(p_ids) i;
  if v_ids is null or cardinality(v_ids) = 0 then raise exception 'Elegí al menos uno' using errcode = '22023'; end if;
  if cardinality(v_ids) > 500 then raise exception 'Son demasiados de una vez (máximo 500)' using errcode = '22023'; end if;
  if p_tipo = 'planes' then update public.planes set activo = false where gimnasio_id = p_gimnasio_id and id = any (v_ids) and activo;
  elsif p_tipo = 'productos' then update public.productos set activo = false where gimnasio_id = p_gimnasio_id and id = any (v_ids) and activo;
  elsif p_tipo = 'rutinas' then update public.rutinas set activa = false where gimnasio_id = p_gimnasio_id and id = any (v_ids) and activa;
  elsif p_tipo = 'clases' then update public.actividades set activa = false where gimnasio_id = p_gimnasio_id and id = any (v_ids) and activa;
  elsif p_tipo = 'interesados' then update public.prospectos set estado = 'no', actualizado_en = now() where gimnasio_id = p_gimnasio_id and id = any (v_ids) and estado <> 'no';
  else raise exception 'Esa lista no existe' using errcode = '22023';
  end if;
  get diagnostics v_n = row_count;
  if v_n <> cardinality(v_ids) then
    raise exception 'Alguno no existe o ya estaba en la papelera: no se archivó nada' using errcode = '22023';
  end if;
  return v_n;
end $f$;

-- Restaurar de la papelera (solo lo archivado en los últimos 30 días). Todo o nada.
create or replace function public.restaurar_lote(p_gimnasio_id uuid, p_tipo text, p_ids uuid[]) returns integer
language plpgsql security definer set search_path = '' as $f$
declare v_ids uuid[]; v_n integer; v_corte timestamptz := now() - interval '30 days';
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  select array_agg(distinct i) into v_ids from unnest(p_ids) i;
  if v_ids is null or cardinality(v_ids) = 0 then raise exception 'Elegí al menos uno' using errcode = '22023'; end if;
  if cardinality(v_ids) > 500 then raise exception 'Son demasiados de una vez (máximo 500)' using errcode = '22023'; end if;
  if p_tipo = 'planes' then update public.planes set activo = true where gimnasio_id = p_gimnasio_id and id = any (v_ids) and not activo and archivado_en > v_corte;
  elsif p_tipo = 'productos' then update public.productos set activo = true where gimnasio_id = p_gimnasio_id and id = any (v_ids) and not activo and archivado_en > v_corte;
  elsif p_tipo = 'rutinas' then update public.rutinas set activa = true where gimnasio_id = p_gimnasio_id and id = any (v_ids) and not activa and archivado_en > v_corte;
  elsif p_tipo = 'clases' then update public.actividades set activa = true where gimnasio_id = p_gimnasio_id and id = any (v_ids) and not activa and archivado_en > v_corte;
  elsif p_tipo = 'interesados' then update public.prospectos set estado = 'nuevo', actualizado_en = now() where gimnasio_id = p_gimnasio_id and id = any (v_ids) and estado = 'no' and archivado_en > v_corte;
  else raise exception 'Esa lista no existe' using errcode = '22023';
  end if;
  get diagnostics v_n = row_count;
  if v_n <> cardinality(v_ids) then
    raise exception 'Alguno no está en la papelera o ya pasaron los 30 días: no se restauró nada' using errcode = '22023';
  end if;
  return v_n;
end $f$;

-- Qué dice cada fila a importar: devuelve el motivo si está mal o null si está bien (la normaliza en p_valores).
create or replace function privado.revisar_fila_importacion(p_gimnasio_id uuid, p_tipo text, p_fila jsonb, out motivo text, out valores jsonb)
language plpgsql stable set search_path = '' as $f$
declare v_nombre text; v_tel text; v_precio numeric; v_costo numeric;
begin
  v_nombre := nullif(btrim(coalesce(p_fila ->> 'nombre', '')), '');
  if v_nombre is null then motivo := 'Falta el nombre'; return; end if;
  if length(v_nombre) > 80 then motivo := 'El nombre tiene más de 80 letras'; return; end if;
  if p_tipo = 'interesados' then
    v_tel := privado.telefono_normalizado(p_fila ->> 'telefono', 'teléfono');
    if v_tel is null then motivo := 'Falta el teléfono o no se entiende'; return; end if;
    if exists (select 1 from public.prospectos p where p.gimnasio_id = p_gimnasio_id and p.telefono = v_tel) then motivo := 'Ese teléfono ya está en Interesados'; return; end if;
    if length(coalesce(p_fila ->> 'interes', '')) > 200 then motivo := 'El interés tiene más de 200 letras'; return; end if;
    if length(coalesce(p_fila ->> 'nota', '')) > 500 then motivo := 'La nota tiene más de 500 letras'; return; end if;
    valores := jsonb_build_object('nombre', v_nombre, 'telefono', v_tel, 'interes', nullif(btrim(coalesce(p_fila ->> 'interes', '')), ''), 'nota', nullif(btrim(coalesce(p_fila ->> 'nota', '')), ''));
  elsif p_tipo = 'productos' then
    begin
      v_precio := (case when p_fila ->> 'precio' like '%,%' then replace(replace(btrim(p_fila ->> 'precio'), '.', ''), ',', '.') else btrim(coalesce(p_fila ->> 'precio', '')) end)::numeric;
    exception when others then motivo := 'El precio no es un número'; return;
    end;
    if v_precio is null or v_precio < 0 or v_precio > 99999999 then motivo := 'El precio no es válido'; return; end if;
    if coalesce(btrim(p_fila ->> 'costo'), '') <> '' then
      begin
        v_costo := (case when p_fila ->> 'costo' like '%,%' then replace(replace(btrim(p_fila ->> 'costo'), '.', ''), ',', '.') else btrim(p_fila ->> 'costo') end)::numeric;
      exception when others then motivo := 'El costo no es un número'; return;
      end;
      if v_costo < 0 then motivo := 'El costo no es válido'; return; end if;
    end if;
    if exists (select 1 from public.productos p where p.gimnasio_id = p_gimnasio_id and lower(p.nombre) = lower(v_nombre)) then motivo := 'Ya hay un producto con ese nombre'; return; end if;
    valores := jsonb_build_object('nombre', v_nombre, 'precio', v_precio, 'costo', v_costo, 'categoria', nullif(btrim(coalesce(p_fila ->> 'categoria', '')), ''));
  else
    motivo := 'Esa lista no se importa';
  end if;
end $f$;
revoke execute on function privado.revisar_fila_importacion(uuid, text, jsonb) from public;

-- Vista previa: cada fila con su veredicto. No guarda nada.
create or replace function public.importar_vista_previa(p_gimnasio_id uuid, p_tipo text, p_filas jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $f$
declare v_res jsonb := '[]'::jsonb; v_f jsonb; v_r record; v_n integer := 0; v_vistos text[] := '{}'; v_clave text; v_motivo text;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  if p_tipo not in ('interesados', 'productos') then raise exception 'Esa lista no se importa' using errcode = '22023'; end if;
  if jsonb_typeof(p_filas) <> 'array' then raise exception 'Faltan las filas' using errcode = '22023'; end if;
  if jsonb_array_length(p_filas) = 0 then raise exception 'El archivo no tiene filas' using errcode = '22023'; end if;
  if jsonb_array_length(p_filas) > 2000 then raise exception 'Son más de 2000 filas: partí el archivo' using errcode = '22023'; end if;
  for v_f in select * from jsonb_array_elements(p_filas) loop
    v_n := v_n + 1;
    select * into v_r from privado.revisar_fila_importacion(p_gimnasio_id, p_tipo, v_f);
    v_motivo := v_r.motivo;
    v_clave := case p_tipo when 'interesados' then v_r.valores ->> 'telefono' else lower(v_r.valores ->> 'nombre') end;
    if v_motivo is null and v_clave = any (v_vistos) then v_motivo := 'Está repetida en el archivo'; end if;
    if v_motivo is null then v_vistos := v_vistos || v_clave; end if;
    v_res := v_res || jsonb_build_array(jsonb_build_object('fila', v_n, 'ok', v_motivo is null, 'motivo', v_motivo, 'valores', v_r.valores));
  end loop;
  return v_res;
end $f$;

-- Confirmar: guarda las filas buenas (las malas se saltean) y devuelve los ids para poder deshacer.
create or replace function public.importar_confirmar(p_gimnasio_id uuid, p_tipo text, p_filas jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $f$
declare v_prev jsonb; v_x jsonb; v_ids uuid[] := '{}'; v_id uuid; v_ok integer := 0; v_mal integer := 0;
begin
  perform privado.exigir_equipo(p_gimnasio_id, array['dueno', 'encargado']);
  v_prev := public.importar_vista_previa(p_gimnasio_id, p_tipo, p_filas);
  for v_x in select * from jsonb_array_elements(v_prev) loop
    if (v_x ->> 'ok')::boolean then
      if p_tipo = 'interesados' then
        insert into public.prospectos (gimnasio_id, nombre, telefono, interes, nota, origen)
        values (p_gimnasio_id, v_x -> 'valores' ->> 'nombre', v_x -> 'valores' ->> 'telefono', v_x -> 'valores' ->> 'interes', v_x -> 'valores' ->> 'nota', 'recepcion')
        returning id into v_id;
      else
        insert into public.productos (gimnasio_id, nombre, precio, costo, categoria)
        values (p_gimnasio_id, v_x -> 'valores' ->> 'nombre', (v_x -> 'valores' ->> 'precio')::numeric, (v_x -> 'valores' ->> 'costo')::numeric, v_x -> 'valores' ->> 'categoria')
        returning id into v_id;
      end if;
      v_ids := v_ids || v_id; v_ok := v_ok + 1;
    else
      v_mal := v_mal + 1;
    end if;
  end loop;
  if v_ok = 0 then raise exception 'Ninguna fila se puede importar: no se guardó nada' using errcode = '22023'; end if;
  return jsonb_build_object('importadas', v_ok, 'omitidas', v_mal, 'ids', to_jsonb(v_ids));
end $f$;

revoke all on function public.lista_gimnasio(uuid, text, boolean), public.archivar_lote(uuid, text, uuid[]), public.restaurar_lote(uuid, text, uuid[]),
  public.importar_vista_previa(uuid, text, jsonb), public.importar_confirmar(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.lista_gimnasio(uuid, text, boolean), public.archivar_lote(uuid, text, uuid[]), public.restaurar_lote(uuid, text, uuid[]),
  public.importar_vista_previa(uuid, text, jsonb), public.importar_confirmar(uuid, text, jsonb) to authenticated, service_role;

-- Verificación
do $verificar$
begin
  if (select count(*) from pg_trigger where tgname = 'marcar_archivado' and not tgisinternal) <> 5 then
    raise exception 'Faltan triggers de archivado';
  end if;
  if (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('lista_gimnasio', 'archivar_lote', 'restaurar_lote', 'importar_vista_previa', 'importar_confirmar')) <> 5 then
    raise exception 'Faltan funciones de papelera e importación';
  end if;
end
$verificar$;
