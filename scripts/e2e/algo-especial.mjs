#!/usr/bin/env node
// Vuelta grande · ítem 11 · "Algo especial" en la ficha (precio acordado por un tiempo, días extra, plan a medida) y planes privados.
// Dueña en la compu: acuerda un precio y queda "Paga $X por cuota"; "Plan a medida" lleva a Planes con el socio elegido y lo suma a un plan
// privado. Recepción en el celular: ve "Algo especial" sin poder acordar. Deja todo como estaba (anula el acuerdo, el plan vuelve a ser de
// todos: las filas quedan anuladas, no se borran).
//   node scripts/e2e/algo-especial.mjs   (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { CELU, COMPU, GIMNASIO, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: execSync("scripts/db/local.sh url").toString().trim() });
await db.connect();
const [{ id: gim }] = (await db.query(`select id from public.gimnasios where slug = 'demo'`)).rows;
const [socio] = (await db.query(`select s.id from public.socios s join public.suscripciones su on su.socio_id = s.id and su.baja_en is null
                                  where s.gimnasio_id = $1 and s.dado_de_baja_en is null order by s.numero limit 1`, [gim])).rows;
const [plan] = (await db.query(`select id, nombre, visible_en_landing from public.planes where gimnasio_id = $1 and activo and not privado order by orden desc, nombre desc limit 1`, [gim])).rows;
const b = await navegador();
try {
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/socios/${socio.id}`);
  const caja = d.locator("[data-algo-especial]");
  await caja.waitFor({ timeout: 60000 });
  ok("ficha: “Algo especial” con la llave prendida");
  await d.locator("[data-precio-acordado-abrir]").click();
  await d.locator('[data-precio-acordado-form] input[aria-label="Precio acordado"]').fill("12345");
  await d.locator("[data-precio-acordado-form] button[type=submit]").click();
  await d.locator("[data-precio-acordado-vigente]").waitFor({ timeout: 30000 });
  chequear((await d.locator("[data-precio-acordado-vigente]").innerText()).includes("12.345"), "acordar un precio: “Paga $12.345 por cuota”", await d.locator("[data-precio-acordado-vigente]").innerText());
  await capturar(d, "item11-ficha-algo-especial");

  await d.locator("[data-plan-a-medida]").click();
  await d.waitForURL(/privado_para=/, { timeout: 30000 });
  await d.locator(`[data-privado-para="${socio.id}"]`).waitFor({ timeout: 30000 });
  ok("“Plan a medida” lleva a Planes con el socio elegido");
  await d.locator(`[data-plan-privado="${plan.id}"] [data-sumar-socio]`).click();
  await d.locator(`[data-plan-privado="${plan.id}"][data-privado="si"]`).waitFor({ timeout: 30000 });
  chequear((await d.locator(`[data-plan-privado="${plan.id}"]`).innerText()).includes("Privado · 1"), `“${plan.nombre}” quedó privado para ese socio`, await d.locator(`[data-plan-privado="${plan.id}"]`).innerText());
  await capturar(d, "item11-planes-privados");

  const r = await pagina(b, CELU);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/socios/${socio.id}`);
  await r.locator("[data-algo-especial]").waitFor({ timeout: 60000 });
  chequear(await r.locator("[data-precio-acordado-abrir]").count() === 0, "recepción: ve “Algo especial” y no puede acordar precios", "la recepción puede acordar precios");
  const w = await r.evaluate(() => document.documentElement.scrollWidth);
  chequear(w <= CELU.width + 1, "celular: la ficha sin desbordes", `se desborda: ${w}px`);
  for (const p of [d, r]) if (p.errores?.length) falla(p.errores.join(" | "));
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
  // Como estaba: el acuerdo anulado y el plan para todos (las filas quedan, anuladas).
  const [{ id: due }] = (await db.query(`select id from public.equipo where gimnasio_id = $1 and rol = 'dueno' order by creado_en limit 1`, [gim])).rows;
  await db.query(`update public.precios_acordados set anulado_en = now(), anulado_por = $2 where socio_id = $1 and anulado_en is null`, [socio.id, due]);
  await db.query(`update public.planes_socios set quitado_en = now(), quitado_por = $2 where plan_id = $1 and quitado_en is null`, [plan.id, due]);
  await db.query(`update public.planes set privado = false, visible_en_landing = $2 where id = $1`, [plan.id, plan.visible_en_landing]);
  await db.end();
}
resultado();
