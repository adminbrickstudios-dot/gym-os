-- Plata (aprobado el 7/12) · P6 y P12.
--   P6  La app del socio mostraba solo el precio por transferencia junto a "Pagá en la recepción": ahora la base manda también el de efectivo
--       (el mismo cálculo, privado.precio_para), en mi_socio y en las opciones de compra.
--   P12 Un gasto de 99.999.999.999.999 contestaba "tiene que ser mayor a cero".
-- Solo suma un campo y cambia un mensaje: se parchan las definiciones vigentes.

do $m$
declare d text; n text; f record;
begin
  d := pg_get_functiondef('public.mi_socio(uuid, uuid)'::regprocedure);
  if position('precio_efectivo' in d) = 0 then
    n := replace(d, '''precio_transferencia'', privado.precio_para(pl.id, now(), ''transferencia'', null, true)',
                    '''precio_transferencia'', privado.precio_para(pl.id, now(), ''transferencia'', null, true),
              ''precio_efectivo'', privado.precio_para(pl.id, now(), ''efectivo'', null, true)');
    if n = d then raise exception 'Guarda: mi_socio no tiene el precio que se esperaba'; end if;
    execute n;
  end if;

  d := pg_get_functiondef('public.opciones_compra_app(uuid)'::regprocedure);
  if position('precio_efectivo' in d) = 0 then
    n := replace(d, '''precio_transferencia'', privado.precio_para(p.id, now(), ''transferencia'', sede, true),',
                    '''precio_efectivo'', privado.precio_para(p.id, now(), ''efectivo'', sede, true),
               ''precio_transferencia'', privado.precio_para(p.id, now(), ''transferencia'', sede, true),');
    if n = d then raise exception 'Guarda: opciones_compra_app no tiene el precio que se esperaba'; end if;
    execute n;
  end if;

  for f in select p.oid::regprocedure as fn, pg_get_functiondef(p.oid) as d from pg_proc p
            where p.pronamespace = 'public'::regnamespace and p.proname in ('cargar_gasto', 'guardar_gasto_fijo', 'guardar_presupuesto_gasto') loop
    if position('El monto es demasiado grande' in f.d) > 0 then continue; end if;
    n := replace(f.d, 'if p_monto is null or p_monto <= 0 or p_monto > 9999999999 then',
                      'if p_monto > 9999999999 then raise exception ''El monto es demasiado grande'' using errcode = ''22023''; end if;
  if p_monto is null or p_monto <= 0 then');
    n := replace(n, 'if p_monto is not null and (p_monto < 0 or p_monto > 9999999999) then',
                    'if p_monto > 9999999999 then raise exception ''El monto es demasiado grande'' using errcode = ''22023''; end if;
  if p_monto is not null and p_monto < 0 then');
    if n = f.d then raise exception 'Guarda: % no tiene el tope que se esperaba', f.fn; end if;
    execute n;
  end loop;
end $m$;

do $v$
begin
  if position('precio_efectivo' in pg_get_functiondef('public.mi_socio(uuid, uuid)'::regprocedure)) = 0 then raise exception 'Verificación: mi_socio sin precio en efectivo'; end if;
  if (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('cargar_gasto', 'guardar_gasto_fijo', 'guardar_presupuesto_gasto')
        and position('El monto es demasiado grande' in pg_get_functiondef(p.oid)) > 0) <> 3 then raise exception 'Verificación: falta el mensaje en alguna de las tres'; end if;
end $v$;
