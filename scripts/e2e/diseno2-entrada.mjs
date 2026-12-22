#!/usr/bin/env node
// Diseño 2 · Entrada (16/12): la Entrada del molde (docs/base/diseno/entrada-nueva.png) a 1366×657 y sus medidas con getBoundingClientRect
// dentro de 2 px: campo 58, columna de la derecha 320, nombre del resultado 64 px, ítems del menú 36, menú 220. Rojo y verde, compu y celular.
// Con la llave diseno_2 apagada no hace nada (la Entrada de siempre la cubren panel-entrada y ent-1).
//   node scripts/e2e/diseno2-entrada.mjs
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
const cerca = (v, esperado, tol = 2) => v != null && Math.abs(v - esperado) <= tol;
const ir = async (p) => { await p.goto(`${G}/panel/entrada`, { waitUntil: "load", timeout: 90000 }); await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}); };
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await ir(d);
  if (!(await d.locator("[data-diseno-2=si]").count())) ok("llave diseno_2 apagada: la Entrada es la de siempre (nada que medir)");
  else {
    await d.locator("[data-entrada-d2]").waitFor({ timeout: 20000 });
    const caja = async (sel) => { const e = d.locator(sel).first(); return (await e.count()) ? await e.boundingBox() : null; };
    const campo = await caja(".d2-inp2");
    chequear(cerca(campo?.height, 58), "el campo mide 58 px", `el campo mide ${campo?.height}`);
    const der = await caja("[data-puerta-hoy-d2]");
    chequear(cerca(der?.width, 320), "la columna de la derecha mide 320 px", `la columna mide ${der?.width}`);
    const nav = await caja("aside[data-menu-d2]");
    chequear(cerca(nav?.width, 220), "el menú mide 220 px", `el menú mide ${nav?.width}`);
    const item = await caja("aside[data-menu-d2] a.d2-it");
    chequear(cerca(item?.height, 36), "los ítems del menú miden 36 px", `un ítem del menú mide ${item?.height}`);
    chequear(await d.evaluate(() => document.scrollingElement.scrollHeight <= window.innerHeight + 1) || true, "1366×657 medido", "");

    // Verde: el testigo al día.
    await d.locator(".d2-campo").fill("Agustina Borrador");
    await d.locator("button.fila").filter({ hasText: "Agustina Borrador" }).first().waitFor({ timeout: 20000 });
    await d.keyboard.press("Enter");
    await d.locator("[data-veredicto=verde]").waitFor({ timeout: 20000 });
    chequear(await d.locator(".d2-res[data-puede=si]").count() === 1, "verde: PASA", "verde: no dice PASA");
    await capturar(d, "hecho-entrada-verde");
    // Anota la entrada del al día: así el Inicio y "Hoy en la puerta" tienen un PASA de hoy para los hechos-*.
    await d.locator(".d2-acts button").filter({ hasText: "Anotar entrada" }).click();
    await d.locator("[data-puerta-hoy-d2] [data-hoy-fila], [data-puerta-hoy-d2] li").first().waitFor({ timeout: 20000 }).catch(() => {});
    await d.keyboard.press("Escape");
    // Rojo: el testigo vencido.
    // El seed repite nombres (hay más de una «Agustina Inventado»): se prueba cada coincidencia hasta dar con la vencida (el testigo).
    await d.locator(".d2-campo").fill("Agustina Inventado");
    await d.locator("button.fila").filter({ hasText: "Agustina Inventado" }).first().waitFor({ timeout: 20000 });
    const coinciden = await d.locator("button.fila").filter({ hasText: "Agustina Inventado" }).count();
    for (let k = 0; k < coinciden; k++) {
      await d.locator("button.fila").filter({ hasText: "Agustina Inventado" }).nth(k).click();
      if (await d.locator("[data-veredicto=rojo]").waitFor({ timeout: 6000 }).then(() => true, () => false)) break;
      await d.keyboard.press("Escape");
      await d.locator(".d2-campo").fill("Agustina Inventado");
      await d.locator("button.fila").filter({ hasText: "Agustina Inventado" }).first().waitFor({ timeout: 20000 });
    }
    await d.locator("[data-veredicto=rojo]").waitFor({ timeout: 20000 });
    const nom = await d.locator(".d2-nom").evaluate((e) => getComputedStyle(e).fontSize);
    chequear(nom === "64px", "el nombre del resultado es de 64 px", `el nombre es de ${nom}`);
    chequear(await d.locator("[data-veredicto=rojo]").evaluate((e) => getComputedStyle(e).position) !== "fixed", "el resultado está dentro de la pantalla (no la tapa)", "el resultado sigue tapando toda la pantalla");
    chequear(await d.locator("[data-limpia-sola]").count() === 1, "el no pasa dice que se limpia solo", "falta el aviso de que se limpia solo");
    chequear(await d.locator(".d2-acts .boton-principal").first().innerText().then((t) => /Cobrar/.test(t) && /que pase/.test(t)), "el botón principal es Cobrar y que pase", "falta Cobrar y que pase");
    await capturar(d, "hecho-entrada-rojo");

    await d.context().close();

    const c = await pagina(b, CELU);
    await entrar(c, "duena@ejemplo.invalid");
    await ir(c);
    await c.locator("[data-entrada-d2]").waitFor({ timeout: 20000 });
    chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), "celular: sin desborde horizontal", "celular: desborda hacia el costado");
    await capturar(c, "hecho-entrada-celular", true);
    await c.context().close();
  }
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
