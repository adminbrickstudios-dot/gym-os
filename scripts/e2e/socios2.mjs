#!/usr/bin/env node
// Socios + ficha (llave socios_2) · la ficha sin números repetidos y con las acciones juntas, y «Archivar» en lote (solo dueño y encargado).
//   node scripts/e2e/socios2.mjs     (con scripts/local/levantar.sh corriendo; solo el gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, ponerLlave, resultado } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerLlave("socios_2", true);
const b = await navegador();
try {
  // Recepción: no ve «Archivar».
  const r = await pagina(b, COMPU);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/bloque/socios`, { waitUntil: "load", timeout: 90000 });
  await r.locator("[data-elegir-varios]").click();
  await r.locator('main input[aria-label^="Elegir a"]').nth(1).check();
  await aparece(r.locator("[data-barra-seleccion]"), 15000);
  chequear(await r.locator('[data-accion="archivar"]').count() === 0, "la recepción no ve «Archivar»", "la recepción ve «Archivar»");

  // Dueña: archiva a dos con un motivo.
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/bloque/socios`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-elegir-varios]").click();
  const cajas = d.locator('main input[aria-label^="Elegir a"]');
  await cajas.nth(2).check(); await cajas.nth(3).check();
  await aparece(d.locator("[data-barra-seleccion]"), 15000);
  await d.locator('[data-accion="archivar"]').click();
  chequear(await d.locator("[data-baja-confirmar]").isDisabled(), "sin motivo no se puede dar de baja", "deja dar de baja sin motivo");
  await d.locator("[data-baja-motivo]").fill("Se mudó (e2e)");
  await d.locator("[data-baja-confirmar]").click();
  await d.locator("[data-resultado-lote]").getByText(/Listo: 2 dados de baja/).waitFor({ timeout: 30000 });
  ok("«Archivar» da de baja a los 2 elegidos con su motivo");

  // La ficha: cada número una vez, y las acciones juntas.
  await d.goto(`${G}/panel/bloque/socios`, { waitUntil: "load", timeout: 90000 });
  const href = await d.locator('a[href^="/panel/socios/"]').filter({ hasNotText: /nuevo|importar|duplicad/i }).evaluateAll((as) => as.map((a) => a.getAttribute("href")).find((h) => /^\/panel\/socios\/[0-9a-f-]{36}$/.test(h)));
  await d.goto(`${G}${href}`, { waitUntil: "load", timeout: 90000 });
  await aparece(d.locator("main h1").first(), 30000);
  await d.waitForLoadState("networkidle").catch(() => {});
  chequear(await d.getByText("Veces este mes", { exact: false }).count() <= 1, "«Veces este mes» aparece una sola vez en la ficha", "«Veces este mes» está repetido");
  chequear(await d.getByText("Semanas seguidas", { exact: false }).count() <= 1, "«Semanas seguidas» aparece una sola vez", "«Semanas seguidas» está repetido");
  chequear(await d.locator("[data-acciones-ficha]").count() === 1, "las acciones de la ficha están juntas en un bloque", "las acciones no están juntas");
  await capturar(d, "hecho-e6-ficha", true);
  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  await c.goto(`${G}${href}`, { waitUntil: "load", timeout: 90000 });
  await aparece(c.locator("main h1").first(), 30000);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px la ficha no desborda", "la ficha desborda a 390 px");
  await capturar(c, "hecho-e6-ficha-celular", true);
  for (const p of [r, d, c]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
  ok("sin errores en las páginas");
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); await ponerLlave("socios_2", antes); }
resultado();
