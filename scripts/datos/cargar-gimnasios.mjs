#!/usr/bin/env node
// VD-30 · Carga de escala: siembra N gimnasios chicos con datos fijos (los mismos siempre), para ver cómo
// responden las funciones cuando la base tiene cientos de gimnasios y no solo el demo.
//
//   node scripts/datos/cargar-gimnasios.mjs --url postgres://... [--gimnasios 200] [--socios 15]
//
// Con --historia 12 (Vuelta 1, C1) cada gimnasio nuevo trae además esos meses de historia: cuotas cobradas (venta, ítem, pago y cobertura), un
// turno de caja por día, clases con reservas y unas 8 entradas por mes por socio; y un dueño y un recepcionista con cuenta.
//   node scripts/datos/cargar-gimnasios.mjs --url ... --gimnasios 50 --socios 500 --historia 12
//
// Cada gimnasio "carga-0001" … tiene un plan, N socios (cobertura de cortesía vencida, por vencer o al día)
// y ingresos de los últimos 30 días. Teléfonos +549000…, mails @ejemplo.invalid. Idempotente: salta los
// gimnasios que ya existen. Todo por SQL de a un gimnasio, así que tarda segundos, no minutos.
// Solo para bases locales / de prueba (se niega contra Supabase).
import pg from "pg";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const url = arg("url", process.env.DB_PRUEBAS_URL || process.env.SUPABASE_DB_URL);
const cuantos = Number(arg("gimnasios", "200"));
const porGimnasio = Number(arg("socios", "15"));
const meses = Number(arg("historia", "0"));
if (!url) { console.error("Falta --url o DB_PRUEBAS_URL"); process.exit(1); }
if (/supabase\.(co|com)/.test(url)) { console.error("cargar-gimnasios.mjs no corre contra Supabase real"); process.exit(1); }
if (cuantos === 0) { console.log("Carga de gimnasios: 0, nada que hacer."); process.exit(0); }
if (!(cuantos > 0 && porGimnasio > 0)) { console.error("--gimnasios y --socios deben ser números positivos"); process.exit(1); }

const ZONA = "America/Argentina/Buenos_Aires";

async function historia(g, sede, plan, i) {
  // Carga masiva: sin disparadores ni claves foráneas (50 gimnasios tardaban horas). Lo único que mantiene un disparador y las pantallas leen,
  // cubierto_hasta, se recalcula abajo. `local`: vuelve solo al cerrar la transacción.
  await db.query("set local session_replication_role = replica");
  const equipo = {};
  for (const rol of ["dueno", "recepcion"]) {
    const { rows: [u] } = await db.query("insert into auth.users (email, email_confirmed_at) values ($1, now()) returning id", [`carga-${rol}-${i}@ejemplo.invalid`]);
    const { rows: [e] } = await db.query("insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1, $2, $3, $4) returning id", [g, u.id, rol === "dueno" ? "Dueño de carga" : "Recepción de carga", rol]);
    equipo[rol] = e.id;
  }
  await db.query("insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) select $1, s.id, $2, now() - make_interval(months => $3) from public.socios s where s.gimnasio_id = $1", [g, plan, meses]);
  // Un turno de caja por día, cerrado y contado.
  await db.query("insert into public.cajas (gimnasio_id, sede_id, nombre) select $1, $2, 'Caja' where not exists (select 1 from public.cajas where sede_id = $2)", [g, sede]);
  await db.query(
    `insert into public.turnos_caja (gimnasio_id, caja_id, abierto_por, abierto_en, monto_inicial, cerrado_en, cerrado_por, monto_contado, monto_esperado)
     select $1, c.id, $2, now() - make_interval(days => d, hours => 12), 10000, now() - make_interval(days => d, hours => 1), $2, 60000, 60000
       from (select id from public.cajas where sede_id = $3 limit 1) c cross join generate_series(1, $4::int) d`, [g, equipo.recepcion, sede, meses * 30]);
  // Cuotas: mes por mes. El 85 % de los socios paga cada mes; la última vence entre hace 30 días y dentro de 29.
  await db.query(
    `create temp table cuotas on commit drop as
     select gen_random_uuid() venta, gen_random_uuid() item, s.id socio, su.id suscripcion, s.numero, m,
            privado.medianoche((current_date + (((s.numero * 7) % 60) - 30) - 30 * m)::date, '${ZONA}') hasta,
            privado.medianoche((current_date + (((s.numero * 7) % 60) - 60) - 30 * m)::date, '${ZONA}') desde
       from public.socios s join public.suscripciones su on su.socio_id = s.id and su.gimnasio_id = s.gimnasio_id
       cross join generate_series(0, ${meses - 1}) m
      where s.gimnasio_id = '${g}' and (s.numero * 13 + m) % 20 >= 3`);
  await db.query("insert into public.ventas (id, gimnasio_id, sede_id, socio_id, estado, origen, confirmada_en, creado_en) select venta, $1, $2, socio, 'confirmada', 'recepcion', least(desde, now()), least(desde, now()) from cuotas order by desde", [g, sede]);
  await db.query("insert into public.venta_items (id, gimnasio_id, venta_id, tipo, plan_id, descripcion, precio_unitario, suscripcion_id) select item, $1, venta, 'cuota', $2, 'Plan Mensual', 20000, suscripcion from cuotas", [g, plan]);
  await db.query("insert into public.pagos (gimnasio_id, venta_id, medio, monto, estado, aprobado_en, creado_en) select $1, venta, case when numero % 3 = 0 then 'debito' else 'transferencia' end, 20000, 'aprobado', least(desde, now()), least(desde, now()) from cuotas", [g]);
  await db.query("insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, venta_item_id) select $1, suscripcion, socio, desde, hasta, 'pago', item from cuotas order by desde", [g]);
  // Clases: 4 por día (y las de la semana que viene), 12 reservas cada una.
  const { rows: [act] } = await db.query("insert into public.actividades (gimnasio_id, nombre) values ($1, 'Funcional') returning id", [g]);
  await db.query(
    `insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo)
     select $1, $2, $3, t, t + interval '1 hour', 20 from (select privado.medianoche(current_date - d, $4) + make_interval(hours => h) t
       from generate_series(-7, $5::int) d cross join unnest(array[7, 9, 18, 20]) h) x`, [g, sede, act.id, ZONA, meses * 30]);
  await db.query(
    `with c as (select id, inicio, row_number() over (order by inicio)::int n from public.clases where gimnasio_id = $1),
          s as (select id, numero, row_number() over (order by numero)::int n, count(*) over ()::int total from public.socios where gimnasio_id = $1)
     insert into public.reservas (gimnasio_id, clase_id, socio_id, estado, creado_en)
     select $1, c.id, s.id, 'confirmada', least(c.inicio - interval '1 day', now()) from c cross join generate_series(0, 11) k
       join s on s.n = ((c.n * 12 + k) % s.total) + 1`, [g]);
  // Entradas: unas 8 por mes por socio.
  await db.query(
    `insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, via_habilitante, color, motivo, texto)
     select $1, $2, s.id, now() - make_interval(days => d, hours => (s.numero + d) % 12 + 1), (array['recepcion','qr_socio','kiosco'])[(s.numero + d) % 3 + 1], 'entro', 'membresia', 'verde', 'al_dia', 'Al día'
       from public.socios s cross join generate_series(0, $3::int) d where s.gimnasio_id = $1 and (s.numero * 3 + d) % 15 < 4
      order by 4`, [g, sede, meses * 30]);
  await db.query(`update public.socios s set cubierto_hasta = x.hasta from (select socio_id, max(hasta) hasta from public.coberturas where gimnasio_id = $1 and anulada_en is null group by socio_id) x where s.id = x.socio_id`, [g]);
}
const db = new pg.Client({ connectionString: url });
await db.connect();
const t0 = Date.now();
let nuevos = 0;
try {
  for (let i = 1; i <= cuantos; i++) {
    const slug = `carga-${String(i).padStart(4, "0")}`;
    if ((await db.query("select 1 from public.gimnasios where slug = $1", [slug])).rowCount) continue;
    await db.query("begin");
    try {
      const { rows: [{ id: g }] } = await db.query(
        "insert into public.gimnasios (slug, nombre, es_demo) values ($1, $2, true) returning id", [slug, `Gimnasio de carga ${i}`]);
      const { rows: [{ id: sede }] } = await db.query("select id from public.sedes where gimnasio_id = $1", [g]);
      const { rows: [{ id: plan }] } = await db.query(
        `insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1, 'membresia', 'Plan Mensual', 1, 'continua') returning id`, [g]);
      await db.query(`insert into public.precios_plan (gimnasio_id, plan_id, monto, vigente_desde) values ($1, $2, 20000, '2020-01-01')`, [g, plan]);
      // Socios: teléfonos +549000 y número de gimnasio+socio, siempre los mismos.
      await db.query(
        `insert into public.socios (gimnasio_id, nombre, apellido, telefono, email, creado_en)
         select $1, 'Carga', 'Socio ' || n, '+549000' || lpad(($2::int * 1000 + n)::text, 7, '0'), 'carga' || $2 || '-' || n || '@ejemplo.invalid',
                now() - make_interval(days => 60 + n)
           from generate_series(1, $3::int) n`, [g, i, porGimnasio]);
      // Suscripción y cobertura de cortesía: cada socio termina entre hace 40 y dentro de 29 días.
      if (meses) await historia(g, sede, plan, i);
      else {
      await db.query(
        `insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio)
         select $1, s.id, $2, now() - interval '100 days' from public.socios s where s.gimnasio_id = $1`, [g, plan]);
      await db.query(
        `insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, motivo)
         select $1, su.id, su.socio_id, now() - interval '100 days',
                privado.medianoche((current_date + (((s.numero * 7) % 70) - 40))::date, $2), 'cortesia', 'Carga de escala'
           from public.suscripciones su join public.socios s on s.id = su.socio_id where su.gimnasio_id = $1`, [g, ZONA]);
      // Ingresos: 20 por socio en los últimos 30 días, en horas del día variadas.
      await db.query(
        `insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, via_habilitante, color, motivo, texto)
         select $1, $2, s.id, now() - make_interval(days => d, hours => (s.numero + d) % 12), 'recepcion', 'entro', 'membresia', 'verde', 'al_dia', 'Al día'
           from public.socios s cross join generate_series(1, 20) d where s.gimnasio_id = $1`, [g, sede]);
      }
      await db.query("commit");
      nuevos++;
      if (meses && nuevos % 10 === 0) console.log(`  ${nuevos} gimnasios en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    } catch (e) {
      await db.query("rollback");
      throw new Error(`${slug}: ${e.message}`);
    }
  }
  const { rows: [t] } = await db.query("select count(*)::int g, (select count(*)::int from public.socios) s, (select count(*)::int from public.ingresos) i from public.gimnasios");
  console.log(`Carga de escala en ${((Date.now() - t0) / 1000).toFixed(1)} s: ${nuevos} gimnasios nuevos. La base tiene ${t.g} gimnasios, ${t.s} socios, ${t.i} ingresos.`);
} catch (e) {
  console.error("Falló la carga:", e.message);
  process.exitCode = 1;
}
await db.end();
