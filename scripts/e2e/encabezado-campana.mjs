#!/usr/bin/env node
// Auditoría 18/11 · En la compu, la campana de Novedades (arriba a la derecha) no puede tapar el botón de acción del encabezado de la pantalla
// (Caja: "Cierre del día"; Entrada: "Control de la puerta"). Se mide con las cajas de los elementos: no se tocan. Vale para el estilo clásico y para Pista.
import { COMPU, GIMNASIO, chequear, entrar, falla, navegador, pagina, resultado } from "./comun.mjs";

const b = await navegador();
try {
  const p = await pagina(b, COMPU);
  await entrar(p, "duena@ejemplo.invalid");
  // Ítem 5 (vuelta grande): la Entrada ya no tiene botones en el encabezado (Control de la puerta está en "Más de Entrada"): queda Caja.
  for (const ruta of ["/panel/caja"]) {
    await p.goto(`${GIMNASIO()}${ruta}`, { waitUntil: "load" });
    await p.locator("h1").first().waitFor({ timeout: 60000 });
    await p.locator("[data-campana]").first().waitFor({ timeout: 30000 });
    const r = await p.evaluate(() => {
      const c = document.querySelector("[data-campana]").getBoundingClientRect();
      const h1 = document.querySelector("h1");
      const fila = h1.closest("div.flex.flex-wrap");
      // Los botones del encabezado y, desde el ítem 9, las pestañas de arriba (la Caja ya no tiene botones ahí cuando el turno está cerrado): nada de eso puede quedar bajo la campana.
      const visibles = (l) => [...l].filter((e) => !e.closest("[data-campana]") && e.getBoundingClientRect().width > 0);
      const botones = visibles([...(fila?.querySelectorAll("a.boton, button.boton") ?? []), ...document.querySelectorAll("main a, main button")].filter((e) => e.getBoundingClientRect().top < c.bottom + 4));
      const choca = botones.filter((e) => { const x = e.getBoundingClientRect(); return !(x.right <= c.left || x.left >= c.right || x.bottom <= c.top || x.top >= c.bottom); });
      return { botones: botones.length, choca: choca.map((e) => e.textContent.trim()) };
    });
    chequear(r.botones > 0 && r.choca.length === 0, `${ruta}: la campana no tapa ningún botón del encabezado (${r.botones} botones)`, `${ruta}: la campana tapa ${r.choca.join(", ") || "(no se encontró nada que medir)"}`);
  }
} catch (e) { falla(`se cortó: ${String(e.message).split("\n")[0]}`); }
finally { await b.close(); }
resultado();
