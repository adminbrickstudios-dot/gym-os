#!/usr/bin/env node
// Diseño 2 · Cantina (Etapa 16 · B5) con sesión real: los cuatro números, las tarjetas de producto, el pedido de mañana por WhatsApp,
// las pestañas del molde con «⋯», celular sin desborde y toques de 44 px, y la recepción sin acceso (error, nunca una pantalla vacía).
//   node scripts/e2e/diseno2-cantina.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/cantina`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-cantina-d2]").waitFor({ timeout: 30000 });
  const tabs = await d.locator("[data-pestanas-cantina] > a").allInnerTexts();
  chequear(tabs.map((t) => t.toLowerCase()).join("|") === "productos|reponer|ventas|proveedores", "pestañas del molde: Productos, Reponer, Ventas, Proveedores", `pestañas: ${tabs.join("|")}`);
  chequear(await d.locator("[data-pestana-cantina=mas] a").count() >= 3, "Mermas, Precios y Conteo en «⋯»", "falta «⋯»");
  chequear(await d.locator("[data-numeros-cantina] section").count() === 4, "cuatro números arriba", "faltan los números");
  const n = await d.locator("[data-cantina-productos] li").count();
  chequear(n > 0, `${n} tarjetas de producto`, "sin tarjetas (el demo tiene productos)");
  chequear(await d.locator("[data-cantina-productos] li [data-vender]").count() === n, "cada tarjeta con Vender, mercadería y editar", "faltan botones");
  chequear(await d.locator("[data-pedido-d2]").count() === 1, "al costado: el pedido de mañana", "falta el pedido");
  await capturar(d, "hecho-cantina");
  await d.locator("[data-pestana-cantina=reponer]").click();
  await d.waitForURL(/pestana=reponer/, { timeout: 30000 });
  chequear(await d.locator("[data-cantina-d2]").count() === 1, "Reponer abre dentro del marco nuevo", "Reponer perdió el marco");
  await d.context().close();

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  await c.goto(`${G}/panel/cantina`, { waitUntil: "load", timeout: 90000 });
  await c.locator("[data-cantina-d2]").waitFor({ timeout: 30000 });
  chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), "celular: sin desborde horizontal", "celular: desborda");
  const chicos = await c.evaluate(() => [...document.querySelectorAll("[data-cantina-d2] .d2-pildora, [data-cantina-d2] .d2-tabsc > a, [data-cantina-d2] .d2-tabsc summary")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5; }).length);
  chequear(chicos === 0, "celular: toques de 44 px o más", `celular: ${chicos} toques de menos de 44 px`);
  await capturar(c, "hecho-cantina-celular");
  await c.context().close();

  const r = await pagina(b, { width: 1366, height: 657 });
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/cantina`, { waitUntil: "load", timeout: 90000 });
  chequear(await r.locator("[data-cantina-d2]").count() === 0 && (await r.locator("body").innerText()).trim().length > 20, "la recepción no entra a Cantina: ve un aviso, no la pantalla ni una lista vacía", "la recepción vio la Cantina o una pantalla vacía");
  await r.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
