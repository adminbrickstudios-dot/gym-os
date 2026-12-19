#!/usr/bin/env node
// Clases (llave clases_2): estadísticas (se llenan / casi vacías / presentes por profe), copiar semana, permisos, 390 px.
//   node scripts/e2e/clases2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("clases_2", true);
const b = await navegador();
let gid, act;
const limpiar = async () => {
  if (!gid) return;
  const cl = (await db.query(`select c.id from public.clases c join public.actividades a on a.id = c.actividad_id where c.gimnasio_id = $1 and a.nombre like 'E2E %'`, [gid])).rows.map((r) => r.id);
  if (cl.length) { for (const t of ["asistencias", "reservas"]) await db.query(`delete from public.${t} where clase_id = any($1)`, [cl]); await db.query(`delete from public.clases where id = any($1)`, [cl]); }
  await db.query(`delete from public.actividades where gimnasio_id = $1 and nombre like 'E2E %'`, [gid]);
};
try {
  gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  await limpiar();
  const sede = (await db.query(`select id from public.sedes where gimnasio_id = $1 order by creado_en limit 1`, [gid])).rows[0].id;
  const duena = (await db.query(`select id from public.equipo where gimnasio_id = $1 and rol = 'dueno' limit 1`, [gid])).rows[0].id;
  const socios = (await db.query(`select id from public.socios where gimnasio_id = $1 limit 4`, [gid])).rows.map((r) => r.id);
  act = (await db.query(`insert into public.actividades (gimnasio_id, nombre) values ($1,'E2E Funcional') returning id`, [gid])).rows[0].id;
  for (const d of [-21, -14, -7]) {
    const c = (await db.query(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo, profe_id) values ($1,$2,$3, date_trunc('day', now()) + make_interval(days => $4) + interval '12 hours', date_trunc('day', now()) + make_interval(days => $4) + interval '13 hours', $5, $6) returning id`, [gid, sede, act, d, socios.length, duena])).rows[0].id;
    for (const s of socios) await db.query(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [gid, c, s]);
    await db.query(`insert into public.asistencias (gimnasio_id, clase_id, socio_id, registrado_por) values ($1,$2,$3,$4)`, [gid, c, socios[0], duena]);
  }
  const ir = async (p) => { await p.goto(`${G}/panel/clases/estadisticas`, { waitUntil: "load", timeout: 90000 }); await aparece(p.locator("[data-estadisticas-clases]"), 30000); };

  const r = await pagina(b, COMPU); await entrar(r, "recepcion@ejemplo.invalid");
  const rr = await r.goto(`${G}/panel/clases/estadisticas`, { waitUntil: "load", timeout: 90000 });
  chequear(rr.status() >= 400 || (await r.locator("[data-estadisticas-clases]").count()) === 0, "la recepción no ve las estadísticas", "la recepción ve las estadísticas");

  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/clases`, { waitUntil: "load", timeout: 90000 });
  chequear(await d.locator("[data-ir-estadisticas]").count() === 1, "Clases tiene el botón Estadísticas", "no está el botón Estadísticas");
  await ir(d);
  chequear(await d.locator("[data-sugerencias]").getByText("E2E Funcional").count() > 0, "la clase llena aparece en «Se llenan»", "no aparece en «Se llenan»");
  chequear(await d.getByText("E2E Funcional").count() >= 2, "aparece en la tabla de ocupación", "no aparece en la tabla");
  await capturar(d, "hecho-e8-estadisticas", true);

  const antesN = (await db.query(`select count(*)::int c from public.clases where gimnasio_id = $1`, [gid])).rows[0].c;
  await d.locator("[data-copiar-semana-boton]").click();
  await d.locator("[data-copiar-semana] [role=status], [data-copiar-semana] [role=alert]").first().waitFor({ timeout: 20000 });
  const resp = (await d.locator("[data-copiar-semana] [role=status], [data-copiar-semana] [role=alert]").first().innerText()).trim();
  chequear(/Listo: se copiaron|No había clases únicas/.test(resp), "copiar semana responde con un resultado claro", `copiar semana respondió: ${resp}`);
  chequear((await db.query(`select count(*)::int c from public.clases where gimnasio_id = $1`, [gid])).rows[0].c >= antesN, "copiar semana no pierde clases", "se perdieron clases");

  const c = await pagina(b, CELU); await entrar(c, "duena@ejemplo.invalid");
  await ir(c);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px las estadísticas no desbordan", "las estadísticas desbordan a 390 px");
  await capturar(c, "hecho-e8-celular", true);
  for (const p of [r, d, c]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("clases_2", antes); }
resultado();
