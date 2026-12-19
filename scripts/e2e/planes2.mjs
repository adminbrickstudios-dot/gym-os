#!/usr/bin/env node
// Planes y precios (llave planes_2): pestañas, duplicar un plan, historial de precios, descuento por pago adelantado, 390 px.
//   node scripts/e2e/planes2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("planes_2", true);
const b = await navegador();
try {
  const [{ id: gid }] = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows;
  const borrarCopias = async () => { const ids = (await db.query(`select id from public.planes where gimnasio_id = $1 and nombre like '% (copia%'`, [gid])).rows.map((r) => r.id); if (!ids.length) return; for (const t of ['precios_plan', 'plan_sedes', 'plan_actividades', 'descuentos_adelantado']) await db.query(`delete from public.${t} where plan_id = any($1)`, [ids]); await db.query(`delete from public.planes where id = any($1)`, [ids]); };
  await borrarCopias().catch(() => {});
  const [pl] = (await db.query(`select id, nombre from public.planes where gimnasio_id = $1 and tipo = 'membresia' and activo order by orden limit 1`, [gid])).rows;
  const ir = async (p) => { await p.goto(`${G}/panel/planes`, { waitUntil: "load", timeout: 90000 }); await aparece(p.locator("[data-herramientas-planes]"), 30000); };

  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await ir(d);
  chequear(await d.locator("[data-pestanas-planes] a").count() === 4, "las pestañas de Planes y precios están", "faltan las pestañas");
  const fila = d.locator(`[data-plan-herramientas="${pl.id}"]`);
  await fila.locator("[data-detalle-plan]").click();
  await aparece(fila.locator("[data-detalle-abierto]"), 20000);
  chequear(await fila.getByText("Historial de precios").count() === 1, "se abre el historial de precios del plan", "no se abre el historial");
  await fila.getByLabel("Descuento por 6 meses").fill("10");
  await fila.getByRole("button", { name: "Guardar" }).nth(1).click();
  await fila.getByText(/Guardado: 10% por pagar 6 meses/).waitFor({ timeout: 20000 });
  chequear((await db.query(`select porcentaje::numeric p from public.descuentos_adelantado where plan_id = $1 and meses = 6`, [pl.id])).rows[0]?.p == 10, "el descuento por adelantado queda guardado", "no se guardó el descuento");
  await fila.getByLabel("Descuento por 6 meses").fill("70");
  await fila.getByRole("button", { name: "Guardar" }).nth(1).click();
  await fila.getByText(/50/).first().waitFor({ timeout: 20000 });
  ok("no deja pasar del 50%");
  await capturar(d, "hecho-e7-planes", true);

  await fila.locator("[data-duplicar-plan]").click();
  await fila.getByText(/queda una copia inactiva/).waitFor({ timeout: 20000 });
  chequear((await db.query(`select count(*)::int c from public.planes where gimnasio_id = $1 and nombre like $2 and not activo`, [gid, `${pl.nombre} (copia%`])).rows[0].c >= 1, "duplicar crea una copia inactiva", "no se creó la copia");

  const r = await pagina(b, COMPU); await entrar(r, "recepcion@ejemplo.invalid");
  const rr = await r.goto(`${G}/panel/planes`, { waitUntil: "load", timeout: 90000 });
  chequear((await r.locator("[data-herramientas-planes]").count()) === 0, "la recepción no ve las herramientas de planes", "la recepción ve las herramientas");

  const c = await pagina(b, CELU); await entrar(c, "duena@ejemplo.invalid");
  await ir(c);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px Planes no desborda", "Planes desborda a 390 px");
  await capturar(c, "hecho-e7-celular", true);
  for (const p of [d, c]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
  await borrarCopias();
  await db.query(`delete from public.descuentos_adelantado where gimnasio_id = $1`, [gid]);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); await db.end(); await ponerLlave("planes_2", antes); }
resultado();
