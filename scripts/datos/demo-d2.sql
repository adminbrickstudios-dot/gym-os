-- Datos de prueba para que las pantallas del diseño 2 muestren algo real: Cantina (stock, costo, ventas), gastos fijos, sueldos del equipo,
-- anotados en clases, interesados en cada columna y rutinas con entrenos. SOLO gimnasios [demo]; nunca toca uno real. Idempotente.
-- Lo corre scripts/local/levantar.sh. Teléfonos con característica 000 y mails .invalid (reglas de datos de prueba).
do $$
declare g record; dueno uuid; sede uuid; n int;
begin
  for g in select id from public.gimnasios where es_demo loop
    select id into dueno from public.equipo where gimnasio_id = g.id and rol = 'dueno' order by creado_en limit 1;
    select id into sede from public.sedes where gimnasio_id = g.id order by id limit 1;
    continue when dueno is null or sede is null;

    -- Cantina: costo y stock a lo que ya hay, y productos de cantina nuevos.
    update public.productos set costo = round(precio * 0.55, 2), controla_stock = true, stock_minimo = 10, categoria = coalesce(categoria, 'Bebidas')
     where gimnasio_id = g.id and costo is null and nombre in ('Agua 500 ml', 'Bebida isotónica');
    update public.productos set costo = round(precio * 0.6, 2), controla_stock = true, stock_minimo = 6, categoria = coalesce(categoria, 'Snacks')
     where gimnasio_id = g.id and costo is null and nombre = 'Barrita proteica';
    insert into public.productos (gimnasio_id, nombre, precio, costo, controla_stock, stock_minimo, categoria)
    select g.id, v.nombre, v.precio, v.costo, true, v.minimo, v.cat
      from (values ('Proteína 1 kg', 28000, 17000, 3, 'Suplementos'), ('Café con leche', 2200, 900, 10, 'Bebidas'), ('Gatorade 500 ml', 3000, 1700, 12, 'Bebidas'), ('Banana', 800, 350, 8, 'Snacks')) v(nombre, precio, costo, minimo, cat)
     where not exists (select 1 from public.productos p where p.gimnasio_id = g.id and p.nombre = v.nombre);
    if not exists (select 1 from public.movimientos_stock where gimnasio_id = g.id and motivo = 'demo_d2') then
      insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, motivo, creado_por, costo_unitario)
      select g.id, p.id, case when p.nombre in ('Proteína 1 kg') then 5 when p.nombre = 'Barrita proteica' then 4 else 60 end, 'llegada', 'demo_d2', dueno, p.costo
        from public.productos p where p.gimnasio_id = g.id and p.controla_stock;
    end if;
    -- Ventas de cantina de las últimas 4 semanas (confirmadas, de mostrador).
    if not exists (select 1 from public.ventas where gimnasio_id = g.id and otro_dia_motivo = 'demo_d2') then
      for n in 1..48 loop
        with v as (
          insert into public.ventas (gimnasio_id, sede_id, estado, origen, confirmada_en, creado_en, creado_por)
          values (g.id, sede, 'confirmada', 'recepcion', now() - make_interval(days => n % 27, hours => n % 9), now() - make_interval(days => n % 27, hours => n % 9), dueno) returning id)
        insert into public.venta_items (gimnasio_id, venta_id, tipo, producto_id, descripcion, cantidad, precio_unitario)
        select g.id, v.id, 'producto', p.id, p.nombre, 1 + n % 2, p.precio
          from v, (select * from public.productos where gimnasio_id = g.id and controla_stock order by id offset (n % 6) limit 1) p;
      end loop;
    end if;

    -- Gastos fijos del mes.
    insert into public.gastos_fijos (gimnasio_id, categoria, detalle, monto, desde, creado_por)
    select g.id, v.cat, v.det, v.monto, date_trunc('month', now() - interval '3 months')::date, dueno
      from (values ('alquiler', 'Alquiler del local', 900000), ('servicios', 'Luz, agua y wifi', 260000), ('mantenimiento', 'Mantenimiento', 180000), ('otros', 'Anuncios en redes', 170000)) v(cat, det, monto)
     where not exists (select 1 from public.gastos_fijos f where f.gimnasio_id = g.id and f.detalle = v.det);

    -- Equipo con sueldos: regla por persona y, de este mes, uno pagado y otro no.
    insert into public.reglas_pago_profe (gimnasio_id, profe_id, modo, monto, vigente_desde, creado_por)
    select g.id, e.id, 'fijo', 240000 + 40000 * (row_number() over (order by e.id))::int, date_trunc('month', now())::date - 60, dueno
      from public.equipo e where e.gimnasio_id = g.id and e.activo and e.rol in ('profe', 'recepcion')
       and not exists (select 1 from public.reglas_pago_profe r where r.gimnasio_id = g.id and r.profe_id = e.id);
    insert into public.pagos_profe (gimnasio_id, profe_id, mes, monto, medio, nota, clave, pagado_por, tipo)
    select g.id, r.profe_id, date_trunc('month', now())::date, r.monto, 'efectivo', 'demo_d2', 'demo_d2_' || r.profe_id, dueno, 'pago'
      from (select profe_id, monto, row_number() over (order by profe_id) rn from public.reglas_pago_profe where gimnasio_id = g.id) r
     where r.rn = 1 and not exists (select 1 from public.pagos_profe x where x.gimnasio_id = g.id and x.nota = 'demo_d2');

    -- Interesados en cada columna.
    insert into public.prospectos (gimnasio_id, nombre, telefono, interes, origen, estado, creado_en, actualizado_en)
    select g.id, v.nombre, '+549000' || lpad((row_number() over ())::text, 7, '0'), 'Quiere probar', v.origen, v.estado, now() - make_interval(hours => v.horas), now() - make_interval(hours => v.horas)
      from (values ('Carla Méndez', 'instagram', 'nuevo', 2), ('Julieta Paz', 'anuncio', 'nuevo', 5), ('Franco Ruiz', 'recepcion', 'nuevo', 26),
                   ('Mica Torres', 'anuncio', 'contactado', 30), ('Gonzalo Paz', 'referido', 'contactado', 52), ('Tomás Vega', 'pagina', 'vino', 24), ('Lara Gil', 'instagram', 'vino', 72),
                   ('Bruno Sosa', 'anuncio', 'socio', 3), ('Emi Rojas', 'referido', 'socio', 24), ('Nico Díaz', 'whatsapp', 'no', 200)) v(nombre, origen, estado, horas)
     where not exists (select 1 from public.prospectos p where p.gimnasio_id = g.id and p.nombre = v.nombre);

    -- Una clase en curso ahora mismo (para la TV y la Entrada): suelta, 15 minutos adentro, con cupo.
    if not exists (select 1 from public.clases where gimnasio_id = g.id and cancelada_en is null and inicio <= now() and fin > now()) then
      insert into public.clases (gimnasio_id, sede_id, horario_id, actividad_id, inicio, fin, cupo, profe_id)
      select g.id, (select id from public.sedes where gimnasio_id = g.id order by creado_en limit 1), null,
             (select id from public.actividades where gimnasio_id = g.id and activa order by nombre limit 1),
             now() - interval '15 minutes', now() + interval '45 minutes', 16,
             (select id from public.equipo where gimnasio_id = g.id and rol = 'profe' order by nombre limit 1)
       where exists (select 1 from public.actividades where gimnasio_id = g.id and activa) and exists (select 1 from public.sedes where gimnasio_id = g.id);
    end if;

    -- Anotados en las clases de los próximos días.
    insert into public.reservas (gimnasio_id, clase_id, socio_id, estado)
    select g.id, c.id, s.id, 'confirmada'
      from (select id, row_number() over (order by inicio) cn from public.clases where gimnasio_id = g.id and cancelada_en is null and inicio >= now() - interval '1 day' and inicio < now() + interval '8 days') c
      join (select id, row_number() over (order by id) sn from public.socios where gimnasio_id = g.id) s on s.sn <= 2 + (c.cn % 6)
     where c.cn <= 40 and not exists (select 1 from public.reservas r where r.clase_id = c.id and r.socio_id = s.id);

    -- Rutinas con ejercicios, asignadas y con entrenos.
    if not exists (select 1 from public.ejercicios where gimnasio_id = g.id) then
      insert into public.ejercicios (gimnasio_id, nombre, grupo, equipo)
      select g.id, v.n, v.gr, v.eq from (values ('Sentadilla con barra', 'piernas', 'barra'), ('Press de banca', 'pecho', 'barra'), ('Remo con mancuerna', 'espalda', 'mancuernas'),
        ('Press militar sentado', 'hombros', 'mancuernas'), ('Peso muerto rumano', 'piernas', 'barra'), ('Plancha', 'core', 'peso_corporal'), ('Hip thrust', 'gluteos', 'barra'), ('Dominadas asistidas', 'espalda', 'maquina')) v(n, gr, eq);
    end if;
    if not exists (select 1 from public.rutinas where gimnasio_id = g.id) and exists (select 1 from public.ejercicios where gimnasio_id = g.id) then
      insert into public.rutinas (gimnasio_id, nombre, descripcion, creado_por, semanas) select g.id, v.nombre, v.d, dueno, v.sem from (values ('Principiante · cuerpo completo', '3 días', 4), ('Hipertrofia', '4 días', 6), ('Funcional en casa', 'sin máquinas', 4)) v(nombre, d, sem);
      insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones, porcentaje_max)
      select g.id, r.id, d.dia, e.rn, e.id, 3, case when e.rn % 2 = 0 then '12' else '10' end, case when e.rn % 3 = 0 then 55 end
        from public.rutinas r cross join generate_series(1, 3) d(dia)
        cross join lateral (select id, row_number() over (order by nombre) rn from public.ejercicios where gimnasio_id = g.id and activo order by nombre limit 5) e
       where r.gimnasio_id = g.id;
      insert into public.rutinas_socio (gimnasio_id, socio_id, rutina_id, asignada_por, asignada_en)
      select g.id, s.id, (select id from public.rutinas where gimnasio_id = g.id order by nombre offset (s.rn % 3) limit 1), dueno, now() - make_interval(days => (10 + s.rn)::int)
        from (select id, row_number() over (order by (usuario_id is null), id) rn from public.socios where gimnasio_id = g.id) s where s.rn <= 12;
      insert into public.rutina_dias_hechos (gimnasio_id, socio_id, rutina_id, dia, fecha)
      select g.id, rs.socio_id, rs.rutina_id, 1 + d % 3, (now() - make_interval(days => d * 2))::date
        from public.rutinas_socio rs cross join generate_series(0, 5) d where rs.gimnasio_id = g.id;
    end if;
  end loop;
end $$;
