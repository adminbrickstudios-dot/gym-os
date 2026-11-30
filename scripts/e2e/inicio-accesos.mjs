#!/usr/bin/env node
// Vuelta grande 29/11 · ítem 3 · Inicio: la caja de Entrada arriba y, justo debajo, los accesos; cada acceso es el mismo BotonAcceso de
// Manejo (ícono, título y una línea). Dueña, recepción y profe (sin Entrada), compu y celular; sin desbordes.
//   node scripts/e2e/inicio-accesos.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
try {
  for (const [quien, mail, conEntrada] of [["dueña", "duena@ejemplo.invalid", true], ["recepción", "recepcion@ejemplo.invalid", true], ["profe", "profe@ejemplo.invalid", false]]) {
    for (const [nombre, vista] of [["compu", COMPU], ["celular", CELU]]) {
      const p = await pagina(b, vista);
      await entrar(p, mail);
      await p.goto(`${G}/panel`);
      const grilla = p.locator("main [data-grilla-accesos]").first();
      await grilla.waitFor({ timeout: 30000 });
      const botones = await grilla.locator("a.boton-acceso").count();
      const sinLinea = await grilla.locator("a.boton-acceso").evaluateAll((xs) => xs.filter((x) => x.innerText.trim().split("\n").filter(Boolean).length < 2).length);
      chequear(botones > 0 && sinLinea === 0, `${quien} (${nombre}): ${botones} accesos, cada uno con ícono, título y su línea`, `${quien} (${nombre}): ${botones} accesos, ${sinLinea} sin línea`);
      // El orden: Entrada (la caja de la Entrada o el botón grande) antes que los accesos, y los accesos antes que los números de hoy.
      const orden = await p.evaluate(() => {
        const y = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect().top + window.scrollY : null; };
        return { entrada: y('main section[aria-label="Entrada"], main [data-boton-entrada]'), accesos: y("main [data-grilla-accesos]"), numeros: y('main section[aria-label="Números de hoy"]') };
      });
      if (conEntrada) chequear(orden.entrada !== null && orden.entrada < orden.accesos, `${quien} (${nombre}): la Entrada arriba y los accesos debajo`, `${quien} (${nombre}): orden ${JSON.stringify(orden)}`);
      else chequear(orden.entrada === null, `${quien} (${nombre}): sin Entrada (no es del profe)`, `${quien} (${nombre}): el profe ve la Entrada`);
      if (orden.numeros !== null) chequear(orden.accesos < orden.numeros, `${quien} (${nombre}): los accesos antes que los números`, `${quien} (${nombre}): orden ${JSON.stringify(orden)}`);
      chequear(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${quien} (${nombre}): sin desborde`, `${quien} (${nombre}): desborda a lo ancho`);
      if (quien === "dueña") await capturar(p, `inicio-accesos-${nombre}`, true);
      // El mismo botón en Manejo.
      if (quien === "dueña" && nombre === "compu") {
        await p.goto(`${G}/panel/manejo`);
        await p.locator("[data-manejo]").waitFor({ timeout: 30000 });
        chequear(await p.locator("[data-manejo] a.boton-acceso").count() >= 10, "Manejo usa el mismo BotonAcceso", "Manejo sin BotonAcceso");
        // Ítem 4: un color por grupo en el ícono (de los tokens --sec-*), y el texto secundario con 4,5:1 o más sobre su botón.
        const colores = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-manejo] [data-grupo-acceso]")]
          .map((e) => [e.getAttribute("data-grupo-acceso"), getComputedStyle(e.querySelector(".boton-acceso-icono")).color])));
        chequear(new Set(Object.values(colores)).size === Object.keys(colores).length && Object.keys(colores).length >= 4,
          `Manejo: cada grupo con su color (${Object.keys(colores).join(", ")})`, `Manejo: colores por grupo ${JSON.stringify(colores)}`);
        const razon = await p.evaluate(() => {
          // Cualquier forma de color (rgb, oklab, color(srgb …)) pasa por un canvas de 1 px y sale en RGB.
          const cx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
          const rgbDe = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
          const lum = (c) => { const [r, g, b] = rgbDe(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
          const boton = document.querySelector("[data-manejo] a.boton-acceso:not(.boton-acceso-chico)");
          const linea = boton.querySelector(".texto-suave");
          let fondo = boton, bg = getComputedStyle(boton).backgroundColor;
          while (fondo && /rgba(.*, 0)|transparent/.test(bg)) { fondo = fondo.parentElement; bg = fondo ? getComputedStyle(fondo).backgroundColor : "rgb(0, 0, 0)"; }
          const [a, b] = [lum(getComputedStyle(linea).color), lum(bg)].sort((x, y) => y - x);
          return (a + 0.05) / (b + 0.05);
        });
        chequear(razon >= 4.5, `Manejo: la línea de cada botón se lee (${razon.toFixed(1)}:1)`, `Manejo: la línea tiene ${razon.toFixed(1)}:1`);
      }
      await p.context().close();
    }
  }
} catch (e) {
  falla(`se cortó: ${e.message.split("\n")[0]}`);
} finally {
  await b.close();
}
resultado();
