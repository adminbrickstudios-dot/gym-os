#!/usr/bin/env node
// Diseño 2 · Clases (Etapa 16 · B4) con sesión real: la semana en grilla, la clase elegida al costado con sus anotados, navegar de semana,
// filtrar por profe, celular sin desborde y toques de 44 px, y el profe no ve los anotados de una clase que no es suya.
//   node scripts/e2e/diseno2-clases.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/clases`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-clases-d2]").waitFor({ timeout: 30000 });
  chequear(await d.locator("[data-semana-d2] b").innerText().then((t) => /^Semana del/.test(t)), "la cabecera dice «Semana del … al …» con sus flechas", "falta la semana");
  chequear(await d.locator("[data-vista-d2] a").count() === 2, "Hoy / Semana", "falta Hoy / Semana");
  const cartas = await d.locator("[data-clase-d2]").count();
  chequear(cartas > 0, `la grilla muestra ${cartas} clases de la semana`, "la grilla no muestra clases (el demo las tiene)");
  chequear(await d.locator(".d2-cl-dia").count() >= 6, "seis días de columna", "faltan los días");
  chequear(await d.locator("[data-clase-elegida]").count() === 1 && await d.locator("[data-clase-elegida] [data-presente-d2]").count() === 1, "al costado: la clase elegida con Tomar presente", "falta la clase al costado");
  const otra = d.locator("[data-clase-d2]").nth(Math.min(2, cartas - 1));
  const idOtra = await otra.getAttribute("data-clase-d2");
  await otra.click();
  await d.waitForURL(new RegExp(`clase=${idOtra}`), { timeout: 30000 });
  chequear(await d.locator("[data-clase-elegida]").getAttribute("data-clase-elegida") === idOtra, "tocar una clase la abre al costado", "no cambió la clase del costado");
  await d.locator("[data-semana-siguiente]").click();
  await d.waitForURL(/semana=/, { timeout: 30000 });
  chequear(await d.locator("[data-grilla-semana]").count() === 1, "‹ › cambia de semana", "no cambió de semana");
  await d.locator("[data-semana-anterior]").click();
  await d.locator("[data-grilla-semana]").waitFor();
  if (await d.locator("[data-filtro-profe]").count()) {
    await d.locator("[data-filtro-profe] summary").click();
    const elegido = d.locator("[data-filtro-profe] div a").nth(1);
    const nombre = await elegido.innerText();
    await elegido.click();
    await d.waitForURL(/profe=/, { timeout: 30000 });
    const profes = await d.locator("[data-clase-d2] .d2-cl-sub").allInnerTexts();
    chequear(profes.length > 0 && profes.every((t) => t.startsWith(nombre)), `el filtro por profe deja solo las de ${nombre}`, "el filtro por profe no filtra");
  }
  await capturar(d, "hecho-clases");
  await d.context().close();

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  await c.goto(`${G}/panel/clases`, { waitUntil: "load", timeout: 90000 });
  await c.locator("[data-clases-d2]").waitFor({ timeout: 30000 });
  chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), "celular: la página no desborda (la grilla se desliza adentro)", "celular: la página desborda");
  const chicos = await c.evaluate(() => [...document.querySelectorAll(".d2-seg a, .d2-dia a, .d2-pill, .d2-pildora, [data-clase-d2]")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5; }).length);
  chequear(chicos === 0, "celular: toques de 44 px o más", `celular: ${chicos} toques de menos de 44 px`);
  await capturar(c, "hecho-clases-celular");
  await c.context().close();

  // Permisos: el profe ve la grilla, pero una clase que no es suya no le muestra los anotados ni los botones.
  const p = await pagina(b, { width: 1366, height: 657 });
  await entrar(p, "profe@ejemplo.invalid");
  await p.goto(`${G}/panel/clases`, { waitUntil: "load", timeout: 90000 });
  await p.locator("[data-clases-d2]").waitFor({ timeout: 30000 });
  const ajenas = await p.locator("[data-clase-d2]").evaluateAll((els) => els.map((e) => e.getAttribute("data-clase-d2")));
  let probada = false;
  for (const id of ajenas) {
    await p.goto(`${G}/panel/clases?clase=${id}`, { waitUntil: "load", timeout: 90000 });
    await p.locator("[data-clase-elegida]").waitFor();
    if (await p.locator("[data-presente-d2]").count() === 0 && await p.locator("[data-clase-elegida] .d2-cl-cupo").count() === 1) {
      chequear(await p.locator("[data-anotados-d2]").count() === 0, "el profe no ve los anotados de una clase ajena", "el profe ve los anotados de una clase ajena");
      probada = true; break;
    }
  }
  chequear(probada || ajenas.length === 0, "se probó una clase ajena (o el profe no tiene clases ajenas en la semana)", "no se pudo probar una clase ajena");
  await p.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
