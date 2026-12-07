// 0c (29/11) · Reproduce "Usar $95.000 (lo que quedó en el cajón)" con dos turnos sin contar: caja_para_cobrar sugiere el monto_contado del
// último turno CONTADO y saltea los cerrados solos sin contar. Base local, todo en una transacción que se revierte (no toca datos).
//   node scripts/medir/caja-fondo-sugerido.mjs   → {"fondo_sugerido":95000,...}
import pg from "pg"; import { execSync } from "node:child_process";
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() }); await db.connect();
await db.query("begin");
try {
  const { rows: [g] } = await db.query("select g.id, s.id sede from public.gimnasios g join public.sedes s on s.gimnasio_id = g.id and s.es_principal where g.slug = 'demo'");
  const { rows: [caja] } = await db.query("select id from public.cajas where sede_id = $1 and activa order by nombre limit 1", [g.sede]);
  const { rows: [due] } = await db.query("select e.id from public.equipo e join auth.users u on u.id = e.usuario_id where u.email = 'duena@ejemplo.invalid' and e.gimnasio_id = $1", [g.id]);
  const { rows: [rec] } = await db.query("select e.id, e.usuario_id from public.equipo e join auth.users u on u.id = e.usuario_id where u.email = 'recepcion@ejemplo.invalid' and e.gimnasio_id = $1", [g.id]);
  await db.query("update public.configuracion_caja set fondo_fijo = 0 where gimnasio_id = $1", [g.id]);
  // Lo que hubiera abierto: se cierra todo lo abierto de esa caja (sin contar), para partir limpio.
  await db.query("update public.turnos_caja set cerrado_en = now(), sin_contar = true, sin_contar_en = now(), monto_esperado = monto_inicial where caja_id = $1 and cerrado_en is null", [caja.id]);
  // A: contado, dejó $95.000. B y C: después, cerrados solos sin contar (el sistema esperaba $30.000 y $25.000).
  await db.query(`insert into public.turnos_caja (gimnasio_id, caja_id, abierto_por, abierto_en, monto_inicial, cerrado_en, cerrado_por, monto_contado, monto_esperado)
                  values ($1,$2,$3, now() - interval '6 hours', 50000, now() - interval '5 hours', $3, 95000, 95000)`, [g.id, caja.id, due.id]);
  for (const [dias, inicial] of [[4, 30000], [2, 25000]]) {
    await db.query(`insert into public.turnos_caja (gimnasio_id, caja_id, abierto_por, abierto_en, monto_inicial, cerrado_en, sin_contar, sin_contar_en, monto_esperado)
                    values ($1,$2,$3, now() - make_interval(hours => $4), $5, now() - make_interval(hours => $4) + interval '1 hour', true, now() - make_interval(hours => $4) + interval '1 hour', $5)`, [g.id, caja.id, rec.id, dias, inicial]);
  }
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: rec.usuario_id, role: "authenticated" })]);
  await db.query("set local role authenticated");
  const { rows: [r] } = await db.query("select public.caja_para_cobrar($1) x", [g.sede]);
  const libre = (r.x.libres ?? []).find((l) => l.caja_id === caja.id);
  console.log(JSON.stringify({ fondo_sugerido: libre?.fondo_sugerido, dejo_anterior: libre?.dejo_anterior }));
} finally { await db.query("rollback"); await db.end(); }
