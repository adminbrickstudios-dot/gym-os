-- Vuelta 1 (6/12) · A4. La Entrada decía "Es su primer día: dale la bienvenida" a un socio con meses de historia (testigo Juan Pérez, rojo,
-- después de cobrarle): el chip miraba solo que no tuviera entradas anotadas. Ahora, además, no tiene que traer historia de coberturas:
-- ninguna terminada antes de hoy, ninguna que arrancó hace más de 31 días y ninguna importada de un Excel. No cambia quién entra ni el color.
-- Se parcha la definición vigente (no se copia entera): así no se pisa nada de lo que sumaron las anteriores.

do $m$
declare d text := pg_get_functiondef('privado.guia_entrada(uuid, timestamptz, uuid)'::regprocedure);
  vieja constant text := 'if v.puede and previas = 0 then';
  nueva constant text := 'if v.puede and previas = 0 and not exists (select 1 from public.coberturas c
      where c.gimnasio_id = so.gimnasio_id and c.socio_id = p_socio_id and c.anulada_en is null
        and (c.origen = ''importacion'' or c.hasta <= privado.medianoche(hoy, zona) or c.desde < privado.medianoche(hoy - 31, zona))) then';
begin
  if position(nueva in d) > 0 then return; end if;
  if position(vieja in d) = 0 then raise exception 'Guarda: guia_entrada no tiene la condición del primer día que se esperaba'; end if;
  execute replace(d, vieja, nueva);
end $m$;

revoke all on function privado.guia_entrada(uuid, timestamptz, uuid) from public, anon, authenticated;

do $v$
begin
  if position('c.origen = ''importacion''' in pg_get_functiondef('privado.guia_entrada(uuid, timestamptz, uuid)'::regprocedure)) = 0 then
    raise exception 'Verificación: guia_entrada sigue dando la bienvenida mirando solo las entradas';
  end if;
end $v$;
