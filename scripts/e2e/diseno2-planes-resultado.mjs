#!/usr/bin/env node
// Diseño 2 · Planes y precios (B6) y Resultado (B7) con sesión real: lo que muestra cada una, celular sin desborde y toques de 44 px,
// y los roles sin permiso reciben un aviso (nunca la pantalla ni una lista vacía).
//   node scripts/e2e/diseno2-planes-resultado.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
const sinDesborde = (p) => p.evaluate(() => document.scrollingElement.scrollWidth <= window.innerWidth + 1);
const chicos = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5; }).length, sel);
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/planes`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-planes-pagina]").waitFor({ timeout: 30000 });
  const n = await d.locator("[data-planes-d2] .d2-pl-card").count();
  chequear(n > 0, `Planes: ${n} tarjetas de plan con precio, socios y chips`, "Planes: sin tarjetas");
  chequear(await d.locator("[data-pestanas-planes] a").count() >= 3, "Planes: Membresías, Pases y packs y Productos con su cuenta", "Planes: faltan las partes");
  chequear(await d.locator("[data-subir-precios]").count() === 1, "Planes: Subir precios al costado", "Planes: falta Subir precios");
  await d.locator("[data-planes-d2] .d2-pl-card [data-mas-plan] summary").first().click();
  chequear(await d.locator("[data-planes-d2] .d2-pl-card [data-mas-plan] button").first().isVisible(), "Planes: «···» abre Precios, Ajustes y Cómo lo ve el socio", "Planes: «···» no abre");
  await capturar(d, "hecho-planes");
  await d.goto(`${G}/panel/resultado`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-resultado-d2]").waitFor({ timeout: 30000 });
  chequear(await d.locator("[data-numeros-resultado] section").count() === 4, "Resultado: Entró, Salió, Te quedó y Contra el mes", "Resultado: faltan los números");
  chequear(await d.locator("[data-en-que-se-fue]").count() === 1 && await d.locator("[data-te-quedo-meses]").count() === 1 && await d.locator("[data-equipo-sueldos]").count() === 1, "Resultado: En qué se fue, Te quedó por meses y Equipo y sueldos", "Resultado: faltan paneles");
  chequear(await d.locator("[data-mes-d2] a").count() >= 1, "Resultado: ‹ mes ›", "Resultado: falta el selector de mes");
  await capturar(d, "hecho-resultado");
  await d.context().close();

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  for (const [ruta, marca, sel] of [["/panel/planes", "[data-planes-pagina]", "[data-planes-pagina] .d2-pildora, [data-planes-pagina] .d2-chip"], ["/panel/resultado", "[data-resultado-d2]", "[data-resultado-d2] .d2-pildora, [data-resultado-d2] .d2-seg a, [data-resultado-d2] .d2-dia a"]]) {
    await c.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
    await c.locator(marca).waitFor({ timeout: 30000 });
    chequear(await sinDesborde(c), `celular ${ruta}: sin desborde horizontal`, `celular ${ruta}: desborda`);
    const x = await chicos(c, sel);
    chequear(x === 0, `celular ${ruta}: toques de 44 px o más`, `celular ${ruta}: ${x} toques de menos de 44 px`);
  }
  await capturar(c, "hecho-resultado-celular");
  await c.context().close();

  for (const ruta of ["/panel/planes", "/panel/resultado"]) {
    const r = await pagina(b, { width: 1366, height: 657 });
    await entrar(r, "recepcion@ejemplo.invalid");
    await r.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
    chequear(await r.locator("[data-planes-pagina], [data-resultado-d2]").count() === 0 && (await r.locator("body").innerText()).trim().length > 20, `recepción en ${ruta}: un aviso, no la pantalla ni una lista vacía`, `recepción vio ${ruta}`);
    await r.context().close();
  }
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
