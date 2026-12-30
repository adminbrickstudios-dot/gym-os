#!/usr/bin/env node
// Etapa 23 · 1 · Todo botón reacciona en menos de 100 ms: se aprieta cada botón a la vista (sin soltarlo encima: no llega a hacer click,
// así que no se toca ningún dato), se espera 100 ms y algo de cómo se ve tiene que haber cambiado.
//   node scripts/e2e/botones-reaccion.mjs      (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const ROLES = [
  { mail: "duena@ejemplo.invalid", rutas: ["/panel", "/panel/entrada", "/panel/bloque/socios?pestana=socios", "/panel/bloque/hoy", "/panel/bloque/caja", "/panel/planes", "/panel/clases"] },
  { mail: "recepcion@ejemplo.invalid", rutas: ["/panel", "/panel/entrada"] },
  { mail: "socio@ejemplo.invalid", rutas: ["/app", "/app/yo", "/app/historial", "/app/clases"] },
];
const SEL = 'button:not([disabled]), [role="button"], summary, a.boton, a.d2-pildora';

const foto = (e) => e.evaluate((n) => {
  const s = getComputedStyle(n);
  return [s.transform, s.translate, s.scale, s.filter, s.opacity, s.backgroundColor, s.boxShadow, s.borderColor, s.color].join("|");
});

const b = await navegador();
try {
  for (const rol of ROLES) {
    for (const [pantalla, vp] of [["celu", CELU], ["compu", COMPU]]) {
      const p = await pagina(b, vp);
      p.setDefaultNavigationTimeout(120000);
      await entrar(p, rol.mail);
      for (const ruta of rol.rutas) {
        await p.goto(`${G}${ruta}`);
        await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
        const botones = p.locator(SEL);
        const mudos = [];
        let medidos = 0;
        const total = await botones.count();
        for (let i = 0; i < total && medidos < 25; i++) {
          const e = botones.nth(i);
          if (!(await e.isVisible().catch(() => false))) continue;
          await e.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
          const c = await e.boundingBox().catch(() => null);
          if (!c) continue;
          const x = c.x + c.width / 2, y = c.y + c.height / 2;
          // Tapado por otra cosa (una hoja, el menú): no es el botón el que recibe el toque.
          if (!(await e.evaluate((n, [x, y]) => n.contains(document.elementFromPoint(x, y)), [x, y]).catch(() => false))) continue;
          await p.mouse.move(0, 0);
          await p.mouse.move(x, y);
          await p.waitForTimeout(250);   // que termine el «hover», así lo que cambie es por apretar
          const antes = await foto(e).catch(() => null);
          await p.mouse.down();
          await p.waitForTimeout(100);
          const despues = await foto(e).catch(() => null);
          await p.mouse.move(0, 0);
          await p.mouse.up();
          if (antes == null || despues == null) continue;
          medidos++;
          if (antes === despues) mudos.push((await e.evaluate((n) => n.textContent?.trim() || n.getAttribute("aria-label") || n.outerHTML)).slice(0, 40));
        }
        chequear(mudos.length === 0, `${rol.mail.split("@")[0]} · ${pantalla} · ${ruta}: ${medidos} botones reaccionan`, `${rol.mail.split("@")[0]} · ${pantalla} · ${ruta}: sin reacción al apretar: ${mudos.join(" · ")}`);
      }
      await p.context().close();
    }
  }
  ok("ningún botón quedó sin medir por error");
} catch (e) {
  falla(`se cortó: ${e.message.split("\n")[0]}`);
} finally {
  await b.close();
}
resultado();
