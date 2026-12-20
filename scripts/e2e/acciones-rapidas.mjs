#!/usr/bin/env node
// Vuelta grande · ítem 7 · Acciones rápidas en todo nombre de socio: tocar el nombre en una lista abre "ver sin entrar" con WhatsApp (wa.me con
// el texto armado), Cobrar, Anotar entrada, Ficha y Copiar DNI, sin salir de la lista. Dueña en la compu y recepción en el celular.
//   node scripts/e2e/acciones-rapidas.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
try {
  for (const [mail, vista] of [["duena@ejemplo.invalid", COMPU], ["recepcion@ejemplo.invalid", CELU]]) {
    const quien = `${mail.split("@")[0]} (${vista.width}px)`;
    const p = await pagina(b, vista, { conLateral: true });
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
    await entrar(p, mail);
    for (const ruta of ["/panel/bloque/socios?pestana=socios", "/panel/bloque/hoy?pestana=hoy"]) {
      await p.goto(`${G}${ruta}`).catch(async () => { await p.waitForTimeout(1000); await p.goto(`${G}${ruta}`); });   // el toque anterior puede dejar una navegación en curso
      await p.locator("main h1").first().waitFor({ timeout: 30000 });
      // El primer link a una ficha (/panel/socios/<id>, sin sub-pantalla: no "Nuevo socio" ni "Importar").
      const hrefs = await p.locator('main a[href^="/panel/socios/"]:not([data-ficha-completa])').evaluateAll((xs) => xs.map((x) => x.getAttribute("href")));
      const ficha = hrefs.find((h) => /^\/panel\/socios\/[0-9a-f-]{36}$/.test(h ?? ""));
      if (!ficha) { ok(`${quien} ${ruta}: sin socios en la lista (nada que tocar)`); continue; }
      const link = p.locator(`main a[href="${ficha}"]:not([data-ficha-completa]):visible`).first();
      // El panel lateral se baja aparte: hasta que se monta, tocar el nombre va a la ficha (como antes). Se espera la condición, sin sleep.
      // Y el que intercepta el toque (AbrirEnLateral): solo con la llave organizacion. Sin ella, el nombre va a la ficha como siempre y la prueba lo dice.
      const listo = await p.waitForFunction(() => document.documentElement.dataset.panelSocioMontado === "si" && document.documentElement.dataset.abreEnLateral === "si", null, { timeout: 30000 }).then(() => true, () => false);
      if (!listo) { falla(`${quien} ${ruta}: la llave organizacion está apagada en este gimnasio (correr con organizacion=si)`); continue; }
      const antes = p.url();
      // Diagnóstico: si el toque llegó prevenido (lo intercepta AbrirEnLateral) y quién navegó después (pushState / replaceState con su pila).
      await p.evaluate(() => {
        const w = window; w.__diag = [];
        w.addEventListener("click", (e) => w.__diag.push(`click prevenido=${e.defaultPrevented} destino=${e.target?.closest?.("a")?.getAttribute("href")}`));
        for (const k of ["pushState", "replaceState"]) { const o = history[k]; history[k] = function (...a) { w.__diag.push(`${k} ${a[2]} ${new Error().stack.split(String.fromCharCode(10)).slice(2, 6).join(" < ")}`); return o.apply(this, a); }; }
      });
      const t0 = Date.now();
      await link.click();
      await p.locator("[data-acciones-rapidas]").waitFor({ timeout: 15000 }).catch(() => {});
      const abre = Date.now() - t0;
      chequear(await p.locator("[data-acciones-rapidas]").count() === 1, `${quien} ${ruta}: el nombre abre las acciones rápidas (${abre} ms)`, `${quien} ${ruta}: el nombre no abrió las acciones rápidas`);
      const diag = await p.evaluate(() => (window.__diag ?? ["(documento nuevo: navegación completa)"]).join(" || ")).catch(() => "(sin diagnóstico)");
      chequear(p.url() === antes, `${quien}: sin salir de la lista`, `${quien}: se fue a ${p.url()} · ${diag.slice(0, 1500)}`);
      const hay = await p.locator("[data-acciones-rapidas] [data-rapida]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-rapida")));
      chequear(["entrada", "ficha"].every((x) => hay.includes(x)), `${quien}: acciones ${hay.join(", ")}`, `${quien}: faltan acciones (${hay.join(", ")})`);
      const wa = p.locator('[data-rapida="whatsapp"]');
      if (await wa.count()) chequear(/^https:\/\/wa\.me\/\d+\?text=/.test(await wa.getAttribute("href") ?? ""), `${quien}: WhatsApp con el texto armado`, `${quien}: WhatsApp sin texto`);
      if (await p.locator('[data-rapida="dni"]').count()) {
        await p.locator('[data-rapida="dni"]').click();
        await p.locator('[data-rapida="dni"]', { hasText: "Copiado" }).waitFor({ timeout: 5000 }).then(() => ok(`${quien}: Copiar DNI`), () => falla(`${quien}: Copiar DNI no respondió`));
      }
      if (ruta.includes("socios")) {
        await p.locator('[data-rapida="entrada"]').click();
        await p.locator("[data-rapida-entrada]").waitFor({ timeout: 15000 })
          .then(async () => ok(`${quien}: Anotar entrada responde (${await p.locator("[data-rapida-entrada]").innerText()})`), () => falla(`${quien}: Anotar entrada no respondió`));
      }
      await p.keyboard.press("Escape");
    }
    await p.context().close();
  }
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
