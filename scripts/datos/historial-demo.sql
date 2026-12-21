-- Historial de entradas y "de dónde vino" para los socios de los gimnasios [demo] (solo datos de prueba; nunca toca un gimnasio real).
-- Las últimas 8 semanas: más veces por semana antes, menos ahora (para que la ficha dibuje "Veces por semana" y su aviso).
-- Idempotente: los socios que ya tienen su historial (motivo 'historial_demo') no se repiten. Lo corre scripts/local/levantar.sh.
insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, via_habilitante, color, motivo, texto)
select so.gimnasio_id, (select se.id from public.sedes se where se.gimnasio_id = so.gimnasio_id order by se.id limit 1), so.id,
       date_trunc('day', now()) - make_interval(days => d) + interval '18 hours', 'recepcion', 'entro', 'membresia', 'verde', 'historial_demo', 'Historial de prueba'
  from (select s.id, s.gimnasio_id, row_number() over (partition by s.gimnasio_id order by s.id) rn
          from public.socios s join public.gimnasios g on g.id = s.gimnasio_id where g.es_demo) so
 cross join generate_series(1, 56) d
 where so.rn <= 40
   and not exists (select 1 from public.ingresos i where i.socio_id = so.id and i.motivo = 'historial_demo')
   and ((d + so.rn) % 7) < (case when d > 28 then 4 else 2 end);

insert into public.origenes_alta (gimnasio_id, socio_id, canal)
select so.gimnasio_id, so.id, (array['instagram', 'qr_cartel', 'whatsapp', 'recomendado'])[1 + so.rn % 4]
  from (select s.id, s.gimnasio_id, row_number() over (partition by s.gimnasio_id order by s.id) rn
          from public.socios s join public.gimnasios g on g.id = s.gimnasio_id where g.es_demo) so
 where so.rn <= 40
on conflict (gimnasio_id, socio_id) do nothing;
