#!/usr/bin/env node
// Interesados (llave interesados_2): campañas con link /i/{codigo}, formulario público de 3 campos, inversión y costo por socio, permisos, 390 px.
//   node scripts/e2e/interesados2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("interesados_2", true);
const b = await navegador();
let gid;
const limpiar = async () => {
  if (!gid) return;
  await db.query(`delete from public.prospectos where gimnasio_id = $1 and (campana like 'E2E%' or nombre like 'E2E %')`, [gid]);
  await db.query(`delete from public.campanas_interesados where gimnasio_id = $1 and codigo like 'E2E%'`, [gid]);   // la inversión se va en cascada
};
try {
  gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  await limpiar();
  const ir = async (p) => { await p.goto(`${G}/panel/prospectos/campanas`, { waitUntil: "load", timeout: 90000 }); await aparece(p.locator("[data-nueva-campana]"), 30000); };

  const r = await pagina(b, COMPU); await entrar(r, "recepcion@ejemplo.invalid");
  const rr = await r.goto(`${G}/panel/prospectos/campanas`, { waitUntil: "load", timeout: 90000 });
  chequear(rr.status() >= 400 || (await r.locator("[data-nueva-campana]").count()) === 0, "la recepción no ve las campañas", "la recepción ve las campañas");

  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/socios?vista=interesados`, { waitUntil: "load", timeout: 90000 });
  chequear(await d.locator("[data-ir-campanas]").count() === 1, "Interesados tiene el botón Campañas", "no está el botón Campañas");
  await ir(d);
  await d.getByLabel("Nombre").fill("E2E Bio de Instagram");
  await d.getByLabel(/Código/).fill("E2EIG");
  await d.locator("[data-crear-campana]").click();
  await aparece(d.locator("[data-campana=E2EIG]"), 30000);
  ok("se crea la campaña con su código");

  // El link público: sin sesión, 3 campos, crea el interesado con su campaña.
  const pub = await pagina(b, CELU);
  const rp = await pub.goto(`${G}/i/E2EIG`, { waitUntil: "load", timeout: 90000 });
  chequear(rp.status() < 400 && (await pub.locator("[data-form-interesado]").count()) === 1, "el link /i/{codigo} muestra el formulario", `el link público no abre (${rp.status()})`);
  chequear(await pub.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px el formulario no desborda", "el formulario desborda a 390 px");
  await capturar(pub, "hecho-e9-link-publico", true);
  await pub.getByLabel("Tu nombre").fill("E2E Lucía");
  await pub.getByLabel("Tu WhatsApp").fill("387 555 7788");
  await pub.waitForTimeout(3500);
  await pub.locator("[data-form-interesado] button[type=submit]").click();
  await aparece(pub.locator("[data-interesado-listo]"), 30000);
  const p = (await db.query(`select campana, origen, estado from public.prospectos where gimnasio_id = $1 and nombre = 'E2E Lucía'`, [gid])).rows[0];
  chequear(p?.campana === "E2EIG" && p?.origen === "instagram" && p?.estado === "nuevo", "el interesado queda con su campaña y su origen", `quedó mal: ${JSON.stringify(p)}`);
  await pub.goto(`${G}/i/NOEXISTE`, { waitUntil: "load", timeout: 90000 });
  await pub.getByLabel("Tu nombre").fill("E2E Fantasma");
  await pub.getByLabel("Tu WhatsApp").fill("387 555 0000");
  await pub.waitForTimeout(3500);
  await pub.locator("[data-form-interesado] button[type=submit]").click();
  await aparece(pub.locator("[data-form-interesado] [role=alert]"), 30000);
  const aviso = (await pub.locator("[data-form-interesado] [role=alert]").innerText()).trim();
  chequear(/no está disponible/.test(aviso) && (await db.query(`select 1 from public.prospectos where gimnasio_id = $1 and nombre = 'E2E Fantasma'`, [gid])).rowCount === 0, "un código inexistente avisa y no crea nada", `un código inexistente respondió: ${aviso}`);

  // Lo invertido y el costo por socio.
  await db.query(`update public.prospectos set estado = 'socio' where gimnasio_id = $1 and nombre = 'E2E Lucía'`, [gid]);
  await ir(d);
  await d.locator("[data-campana=E2EIG]").getByLabel(/Invertido este mes/).fill("20000");
  await d.locator("[data-guardar-inversion=E2EIG]").click();
  await d.waitForTimeout(1500);
  await d.reload({ waitUntil: "load" }); await aparece(d.locator("[data-campana=E2EIG]"), 30000);
  const costo = (await d.locator("[data-campana=E2EIG] [data-costo-socio]").innerText()).replace(/\s/g, "");
  chequear(/20\.000/.test(costo), "cada socio costó lo invertido sobre los socios", `el costo por socio dice «${costo}»`);
  await capturar(d, "hecho-e9-campanas", true);

  const c = await pagina(b, CELU); await entrar(c, "duena@ejemplo.invalid");
  await ir(c);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px las campañas no desbordan", "las campañas desbordan a 390 px");
  for (const x of [r, d, c, pub]) if (x.errores.length) falla(`errores en la página: ${x.errores.join(" | ")}`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("interesados_2", antes); }
resultado();
