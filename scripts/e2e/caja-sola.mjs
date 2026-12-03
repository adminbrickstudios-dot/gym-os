#!/usr/bin/env node
// Vuelta grande · ítem 9 · Caja: pestañas (Hoy, Turnos anteriores, Cierre del día, Registro), "Para revisar" plegado, el registro con filtros
// y la llave "La caja se abre sola" (Configuración → Caja). Con la llave prendida, la recepción entra y su caja queda abierta (sola o ya
// abierta). Deja la llave como estaba. Dueña en la compu, recepción en el celular.
//   node scripts/e2e/caja-sola.mjs   (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { CELU, COMPU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
let antes = null, d = null;
const llave = () => d.locator("[data-caja-sola] input[type=checkbox], input[type=checkbox][data-caja-sola]").first();
try {
  d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/caja`);
  await d.locator("[data-pestanas-caja]").waitFor({ timeout: 30000 });
  const pest = await d.locator("[data-pestanas-caja] [data-pestana-caja]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-pestana-caja")));
  chequear(pest.join(",") === "hoy,historial,reporte,registro", `pestañas: ${pest.join(" · ")}`, `pestañas: ${pest.join(" · ")}`);
  const revisar = d.locator("[data-para-revisar-plegado]");
  if (await revisar.count()) chequear(await revisar.evaluate((x) => x.tagName === "DETAILS"), `Para revisar plegado con su número (${await revisar.getAttribute("data-para-revisar-plegado")})`, "Para revisar no está plegado");
  else ok("nada para revisar en el demo");

  await d.locator('[data-pestana-caja="registro"]').click();
  await d.waitForURL(/\/panel\/caja\/registro/, { timeout: 30000 });
  await d.locator("[data-filtros-registro]").waitFor({ timeout: 30000 });
  ok(`registro: ${await d.locator("[data-movimiento]").count()} movimientos hoy`);
  await d.locator('[data-filtros-registro] select[name="que"]').selectOption("cobro");
  await d.locator("[data-filtros-registro] button").click();
  await d.waitForURL(/que=cobro/, { timeout: 30000 });
  const otros = await d.locator('[data-movimiento]:not([data-movimiento="cobro"])').count();
  chequear(otros === 0, "registro: el filtro deja solo los cobros", `registro: con el filtro quedan ${otros} que no son cobros`);

  // La llave, en Configuración (la sección de la caja).
  await d.goto(`${G}/panel/configuracion?pestana=cobros`);
  await d.locator("[data-config-caja]").waitFor({ timeout: 30000 });
  antes = await llave().isChecked();
  if (!antes) { await llave().click({ force: true }); await d.locator("[data-config-caja] [role=status], [data-config-caja] .mensaje", { hasText: /se abre sola/ }).first().waitFor({ timeout: 15000 }).catch(() => {}); }
  chequear(await llave().isChecked(), "Configuración: “La caja se abre sola” prendida", "la llave no se prendió");

  const r = await pagina(b, CELU);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith("caja-sola:")) localStorage.removeItem(k); });
  await r.goto(`${G}/panel`);
  await r.locator("main h1").first().waitFor({ timeout: 30000 });
  await r.locator("[data-caja-abierta-sola]").waitFor({ timeout: 8000 }).then(() => ok("la recepción entra y su caja se abre sola, con aviso"), () => ok("la recepción ya tenía su caja (no se abre otra)"));
  await r.goto(`${G}/panel/caja`);
  await r.locator("main h1").first().waitFor({ timeout: 30000 });
  chequear(await r.locator('button:has-text("Abrir caja")').count() === 0 || await r.locator("[data-corregir-saldo]").count() > 0, "Caja: la recepción tiene su turno abierto", "Caja: la recepción sigue sin turno");
  await r.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  // Deja la llave como estaba (apagada en el demo: las demás pruebas abren la caja a mano).
  try { if (d && antes === false) { await d.goto(`${G}/panel/configuracion?pestana=cobros`); await d.locator("[data-config-caja]").waitFor({ timeout: 30000 }); if (await llave().isChecked()) await llave().click({ force: true }); } } catch { /* nada */ }
  await b.close();
  // Lo que esta prueba abrió sola se cierra contado y cuadrado: no queda en "Para revisar" (vd-9 cuenta los suyos ahí). Las demás abren a mano.
  const db = new pg.Client({ connectionString: execSync("scripts/db/local.sh url").toString().trim() });
  await db.connect();
  await db.query(`update public.turnos_caja t set cerrado_en = now(), cerrado_por = t.abierto_por,
                    monto_esperado = (privado.resumen_turno(t.id) ->> 'esperado')::numeric,
                    monto_contado = (privado.resumen_turno(t.id) ->> 'esperado')::numeric
                  where t.abierto_solo and t.cerrado_en is null and t.abierto_en > now() - interval '1 hour'
                    and t.gimnasio_id = (select id from public.gimnasios where slug = 'demo')`);
  await db.end();
}
resultado();
