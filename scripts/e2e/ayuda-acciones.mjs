#!/usr/bin/env node
// Etapa 18 · E: el «?» de cada pantalla ofrece hasta 3 acciones y cada una lleva a una pantalla que abre.
//   node scripts/e2e/ayuda-acciones.mjs   (con scripts/local/levantar.sh corriendo)
import { GIMNASIO, chequear, entrar, falla, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
try {
  const d = await pagina(b, { width: 1366, height: 700 }, { conAyuda: true });
  await entrar(d, "duena@ejemplo.invalid");
  for (const ruta of ["/panel", "/panel/socios", "/panel/caja", "/panel/clases"]) {
    await d.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
    await d.locator("[data-ayuda-boton]").first().waitFor({ timeout: 30000 });
    if ((await d.locator("[data-ayuda-globo]").count()) === 0) await d.locator("[data-ayuda-boton]").first().click();
    await d.locator("[data-ayuda-globo]").waitFor({ timeout: 10000 });
    const n = await d.locator("[data-ayuda-accion]").count();
    chequear(n >= 1 && n <= 3, `${ruta}: el «?» ofrece de 1 a 3 acciones`, `ofrece ${n}`);
    const href = await d.locator("[data-ayuda-accion]").first().getAttribute("href");
    await d.locator("[data-ayuda-accion]").first().click();
    await d.waitForURL((u) => u.pathname + u.search === href || u.pathname === href.split("?")[0], { timeout: 30000 });
    chequear(!(await d.locator("[data-pantalla-error]").count()), `${ruta}: «${href}» abre sin error`, "la pantalla dio error");
  }
  await d.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); }
resultado();
