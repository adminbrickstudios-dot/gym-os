#!/usr/bin/env node
// Resultado (llave resultado_2): historia mes a mes, 6 o 12 meses, cifras que coinciden con la base, llave apagada, 390 px.
//   node scripts/e2e/resultado2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("resultado_2", true);
const b = await navegador();
const solo = (txt) => txt.replace(/\D/g, "");
try {
  const gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  const zona = (await db.query(`select zona_horaria from public.gimnasios where id = $1`, [gid])).rows[0].zona_horaria;
  const esperado = Math.round(Number((await db.query(
    `select coalesce(sum(monto), 0) t from public.pagos where gimnasio_id = $1 and estado = 'aprobado' and medio <> 'cuenta_corriente'
        and aprobado_en >= (date_trunc('month', now() at time zone $2) at time zone $2) and aprobado_en < now()`, [gid, zona])).rows[0].t));

  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/resultado`, { waitUntil: "load", timeout: 90000 });
  await aparece(d.locator("[data-historia-resultado]"), 30000);
  chequear((await d.locator("[data-tabla-historia] tbody tr").count()) === 12, "la historia muestra 12 meses", "no muestra 12 meses");
  const fila = d.locator("[data-tabla-historia] tbody tr").last();
  const entro = solo(await fila.locator("td").nth(1).innerText());
  chequear(Number(entro) === esperado, `lo que entró este mes coincide con la base ($${esperado})`, `la pantalla dice ${entro} y la base ${esperado}`);
  await capturar(d, "hecho-e11-historia", true);
  await d.locator("[data-meses='6']").click();
  await d.waitForURL(/meses=6/, { timeout: 30000 });
  await aparece(d.locator("[data-tabla-historia]"), 30000);
  chequear((await d.locator("[data-tabla-historia] tbody tr").count()) === 6, "con «6 meses» muestra 6", "no muestra 6 meses");

  const c = await pagina(b, CELU); await entrar(c, "duena@ejemplo.invalid");
  await c.goto(`${G}/panel/resultado`, { waitUntil: "load", timeout: 90000 });
  await aparece(c.locator("[data-historia-resultado]"), 30000);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px la historia no desborda la pantalla", "desborda a 390 px");
  await capturar(c, "hecho-e11-celular", true);

  await ponerLlave("resultado_2", false);
  await d.goto(`${G}/panel/resultado`, { waitUntil: "load", timeout: 90000 });
  await d.locator("h1").first().waitFor({ timeout: 30000 });
  chequear((await d.locator("[data-historia-resultado]").count()) === 0, "con la llave apagada la historia no aparece", "aparece con la llave apagada");
  for (const p of [d, c]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); await db.end(); await ponerLlave("resultado_2", antes); }
resultado();
