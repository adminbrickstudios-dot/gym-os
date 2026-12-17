#!/usr/bin/env node
// Diseño 2 · Inicio (16/12): el Inicio del molde (docs/base/diseno/inicio-nuevo.png) a 1366×657 sin scroll, y sus medidas con getBoundingClientRect
// dentro de 2 px del molde (menú 220, buscador del menú 38, campo de Entrada 52, nombre/números, ítems del menú 36).
// Con la llave diseno_2 prendida (levantar.sh la prende en los demos); con la llave apagada no hace nada (el Inicio de siempre lo cubren los otros recorridos).
//   node scripts/e2e/diseno2-inicio.mjs
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
const cerca = (v, esperado, tol = 2) => Math.abs(v - esperado) <= tol;
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel`, { waitUntil: "load", timeout: 90000 });
  await d.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  if (!(await d.locator("[data-diseno-2=si]").count())) { ok("llave diseno_2 apagada: el Inicio es el de siempre (nada que medir)"); }
  else {
    await d.locator("[data-tope-d2]").waitFor({ timeout: 20000 });
    await d.waitForTimeout(400);
    const caja = async (sel) => { const e = d.locator(sel).first(); return (await e.count()) ? await e.boundingBox() : null; };
    const nav = await caja("aside[data-menu-d2]");
    chequear(nav && cerca(nav.width, 220), "el menú mide 220 px", `el menú mide ${nav?.width}`);
    const item = await caja("aside[data-menu-d2] .d2-it");
    chequear(item && cerca(item.height, 36), "los ítems del menú miden 36 px", `un ítem del menú mide ${item?.height}`);
    const bus = await caja("aside[data-menu-d2] .d2-bus");
    chequear(bus && cerca(bus.height, 38), "el buscador del menú mide 38 px", `el buscador del menú mide ${bus?.height}`);
    const campo = await caja("[data-inicio-d2-entrada] .d2-inp");
    chequear(campo && cerca(campo.height, 52), "el campo de Entrada mide 52 px", `el campo de Entrada mide ${campo?.height}`);
    const pasa = await caja("[data-inicio-d2-entrada] .d2-pasa");
    chequear(pasa && cerca(pasa.width, 250), "la tarjeta de la última entrada mide 250 px de ancho", `la tarjeta mide ${pasa?.width}`);
    const num = await caja("[data-numeros-d2] [data-tarjeta-numero]");
    chequear(num && num.height >= 80 && num.height <= 100, "los números miden lo del molde (~90 px de alto)", `un número mide ${num?.height}`);
    const titulo = await d.locator(".d2-titulo").first().evaluate((e) => getComputedStyle(e).fontSize);
    chequear(titulo === "32px", "el saludo es de 32 px", `el saludo es de ${titulo}`);
    const tt = await d.locator(".d2-titulo").first().evaluate((e) => getComputedStyle(e).textTransform);
    if (tt !== "uppercase") console.log("  [diag] reglas con text-transform que tocan al título:", JSON.stringify(await d.locator(".d2-titulo").first().evaluate((e) => { const r = []; const rec = (rules, hoja) => { for (const x of rules) { if (x.cssRules && !x.selectorText) rec(x.cssRules, hoja); else if (x.selectorText && x.style && x.style.textTransform) { try { if (e.matches(x.selectorText)) r.push(`${x.selectorText} => ${x.style.textTransform} [${x.parentRule?.conditionText ?? x.parentRule?.name ?? ""}]`); } catch {} } } }; for (const h of document.styleSheets) { try { rec(h.cssRules, h.href); } catch {} } return r; })));
    chequear(tt === "uppercase", "el saludo va en mayúsculas (Big Shoulders)", `el saludo tiene text-transform ${tt}`);
    const valor = await d.locator("[data-numeros-d2] .d2-v").first().evaluate((e) => getComputedStyle(e).fontSize);
    chequear(valor === "36px", "los números son de 36 px", `los números son de ${valor}`);
    const sinScroll = await d.evaluate(() => document.scrollingElement.scrollHeight <= window.innerHeight + 1);
    if (!sinScroll) console.log("  [diag] pasan del borde:", JSON.stringify(await d.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().bottom > innerHeight + 1 && getComputedStyle(e).position !== "fixed").slice(0, 8).map((e) => `${e.tagName}.${String(e.className).slice(0, 40)} b=${Math.round(e.getBoundingClientRect().bottom)} h=${Math.round(e.getBoundingClientRect().height)}`))));
    chequear(sinScroll, "1366×657: el Inicio entra sin scroll", `1366×657: hay scroll (alto ${await d.evaluate(() => document.scrollingElement.scrollHeight)})`);
    await capturar(d, "hecho-inicio");
    await d.setViewportSize({ width: 1920, height: 1080 });
    await d.waitForTimeout(300);
    const grande = await d.evaluate(() => document.scrollingElement.scrollHeight <= window.innerHeight + 1);
    chequear(grande, "1920×1080: sin scroll", "1920×1080: hay scroll");
    await capturar(d, "hecho-inicio-1920");
    await d.context().close();

    const c = await pagina(b, CELU);
    await entrar(c, "duena@ejemplo.invalid");
    await c.goto(`${G}/panel`, { waitUntil: "load", timeout: 90000 });
    await c.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await c.locator("[data-tope-d2]").waitFor({ timeout: 20000 });
    const desborde = await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
    chequear(!desborde, "celular: sin desborde horizontal", "celular: desborda hacia el costado");
    await capturar(c, "hecho-inicio-celular", true);
    await c.context().close();
  }
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
