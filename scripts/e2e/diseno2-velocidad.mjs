#!/usr/bin/env node
// Diseño 2 · Parte 1 · velocidad con el menú nuevo: del clic a la FORMA de la pantalla (la dirección cambia y se ve el esqueleto) < 100 ms,
// del clic a los DATOS (el título real de la pantalla) < 500 ms, y VOLVER < 100 ms. Las medidas salen del navegador (performance.now), no de esperas fijas.
// En una compu lenta o en Actions los topes se multiplican (D2_FACTOR; en CI, por 3): el número real queda impreso y va a docs/base/VELOCIDAD.md.
//   node scripts/e2e/diseno2-velocidad.mjs
import { COMPU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const F = Number(process.env.D2_FACTOR ?? (process.env.CI ? 3 : 1));
const TOPE = { forma: 100 * F, datos: 500 * F, volver: 100 * F };
const antes = await ponerDiseno2(true);
const b = await navegador();
try {
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel`, { waitUntil: "load", timeout: 90000 });
  {
    const conD2 = (await d.locator("[data-diseno-2=si]").count()) > 0;
    console.log(`  menú: ${conD2 ? "nuevo (diseno_2 prendida)" : "de siempre (llave apagada) — el \"antes\" de VELOCIDAD.md"}`);
    if (conD2) await d.locator("[data-tope-d2]").waitFor({ timeout: 30000 });
    await d.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    for (const item of ["entrada", "socios", "caja"]) {
      const enlace = conD2 ? d.locator(`aside[data-menu-d2] [data-item-d2="${item}"]`).first() : d.locator(`aside a[href="/panel/${item}"]`).first();
      if (!(await enlace.count())) { ok(`${item}: no está en este gimnasio, se salta`); continue; }
      const destino = await enlace.getAttribute("href");
      await d.goto(`${G}/panel`, { waitUntil: "load", timeout: 90000 });
      await d.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      await d.evaluate((ruta) => {
        const w = window;
        w.__m = { t0: 0, forma: null, datos: null };
        document.addEventListener("pointerdown", () => { w.__m.t0 = performance.now(); }, { capture: true, once: true });
        new MutationObserver(() => {
          const m = w.__m; if (!m.t0) return;
          if (m.forma == null && location.pathname !== "/panel") m.forma = performance.now() - m.t0;
          if (m.forma != null && m.datos == null && document.querySelector("main h1, main h2, main [data-encabezado]")) m.datos = performance.now() - m.t0;
        }).observe(document.documentElement, { childList: true, subtree: true });
      }, destino);
      await enlace.click();
      await d.waitForFunction(() => window.__m?.datos != null, null, { timeout: 30000 });
      const m = await d.evaluate(() => window.__m);
      console.log(`  ${item}: forma ${m.forma.toFixed(0)} ms · datos ${m.datos.toFixed(0)} ms`);
      chequear(m.forma <= TOPE.forma, `${item}: clic → forma ${m.forma.toFixed(0)} ms (tope ${TOPE.forma})`, `${item}: clic → forma ${m.forma.toFixed(0)} ms, pasa el tope de ${TOPE.forma}`);
      chequear(m.datos <= TOPE.datos, `${item}: clic → datos ${m.datos.toFixed(0)} ms (tope ${TOPE.datos})`, `${item}: clic → datos ${m.datos.toFixed(0)} ms, pasa el tope de ${TOPE.datos}`);
      // Volver: la pantalla anterior estaba en el caché del cliente.
      await d.evaluate(() => { const w = window; w.__v = { t0: performance.now(), ms: null }; new MutationObserver(() => { if (w.__v.ms == null && location.pathname === "/panel") w.__v.ms = performance.now() - w.__v.t0; }).observe(document.documentElement, { childList: true, subtree: true }); history.back(); });
      await d.waitForFunction(() => window.__v?.ms != null, null, { timeout: 15000 });
      const v = await d.evaluate(() => window.__v.ms);
      console.log(`  ${item}: volver ${v.toFixed(0)} ms`);
      chequear(v <= TOPE.volver, `${item}: volver ${v.toFixed(0)} ms (tope ${TOPE.volver})`, `${item}: volver ${v.toFixed(0)} ms, pasa el tope de ${TOPE.volver}`);
    }
  }
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
