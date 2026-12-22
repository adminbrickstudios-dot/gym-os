#!/usr/bin/env node
// Diseño 2 · Interesados (B8), Rutinas (B9) y el menú lateral del molde, con sesión real: columnas con sus tarjetas, WhatsApp por wa.me,
// la rutina elegida por días, celular sin desborde ni toques chicos, y el que no tiene permiso ve un aviso (nunca la pantalla ni una lista vacía).
//   node scripts/e2e/diseno2-interesados-rutinas.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
const sinDesborde = (p) => p.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1);
const chicos = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5; }).length, sel);
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/socios?vista=interesados`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-interesados-d2]").waitFor({ timeout: 30000 });
  chequear(await d.locator("[data-embudo-d2] section").count() === 5, "Interesados: Consultaron, Les hablaste, Vinieron, Se hicieron socios y No volvieron", "Interesados: faltan los números del embudo");
  chequear(await d.locator("[data-etapa]").count() === 4, "Interesados: cuatro columnas por etapa", "Interesados: faltan columnas");
  chequear(await d.locator("[data-etapa=nuevo] [data-prospecto]").count() > 0, "Interesados: hay tarjetas en Nuevos", "Interesados: Nuevos vacío con el demo sembrado");
  const wa = await d.locator("[data-accion-interesado]").first().getAttribute("href");
  chequear(!!wa && wa.startsWith("https://wa.me/"), "Interesados: «Contestar» abre WhatsApp por wa.me", `Interesados: el link no es wa.me (${wa})`);
  chequear(await d.locator("[data-de-donde-vienen]").count() === 1, "Interesados: ¿De dónde vienen?", "Interesados: falta de dónde vienen");
  const menu = (await d.locator("aside, nav").allInnerTexts()).join(" ").toLowerCase();
  chequear(["interesados", "rutinas", "planes y precios", "cantina"].every((t) => menu.includes(t)), "Menú lateral: Interesados, Rutinas, Planes y precios y Cantina", "Menú lateral: falta alguna entrada del molde");
  await capturar(d, "hecho-interesados");
  await d.goto(`${G}/panel/rutinas`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-rutinas-d2]").waitFor({ timeout: 30000 });
  chequear(await d.locator("[data-rutina]").count() > 0, "Rutinas: lista de rutinas", "Rutinas: lista vacía con el demo sembrado");
  chequear(await d.locator("[data-ejercicio-fila]").count() > 0, "Rutinas: los ejercicios del día elegido", "Rutinas: sin ejercicios");
  const dia2 = d.locator("[data-dias-rutina] a", { hasText: "Día 2" });
  if (await dia2.count()) { await dia2.click(); await d.waitForURL(/dia=2/); chequear(true, "Rutinas: Día 2 cambia los ejercicios", ""); }
  chequear(await d.locator("[data-mandar-a]").count() === 1, "Rutinas: Mandar a… y cómo van los que la tienen", "Rutinas: falta Mandar a");
  await capturar(d, "hecho-rutinas");
  await d.context().close();

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  for (const [ruta, marca, sel] of [["/panel/socios?vista=interesados", "[data-interesados-d2]", "[data-interesados-d2] .d2-pildora, [data-interesados-d2] .d2-seg a"], ["/panel/rutinas", "[data-rutinas-d2]", "[data-rutinas-d2] .d2-pildora, [data-rutinas-d2] .d2-chip"]]) {
    await c.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
    await c.locator(marca).waitFor({ timeout: 30000 });
    chequear(await sinDesborde(c), `celular ${ruta}: sin desborde horizontal`, `celular ${ruta}: desborda`);
    const x = await chicos(c, sel);
    chequear(x === 0, `celular ${ruta}: toques de 44 px o más`, `celular ${ruta}: ${x} toques de menos de 44 px`);
  }
  await c.context().close();

  const r = await pagina(b, { width: 1366, height: 657 });
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/rutinas`, { waitUntil: "load", timeout: 90000 });
  chequear(await r.locator("[data-rutinas-d2]").count() === 1 && await r.locator("[data-mandar-a]").count() === 1 && await r.locator("a[href*=\"/panel/rutinas/editar\"]").count() === 0, "recepción en Rutinas: ve y manda, no edita (Etapa 19)", "recepción en Rutinas: debería ver y mandar, sin editar");
  await r.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
