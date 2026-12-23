#!/usr/bin/env node
// Para hacer hoy (llave hoy_2) · «¿Qué te dijo?», no molestar, plata recuperada y el filtro por persona. Prende la llave y la deja como estaba.
//   node scripts/e2e/hoy2.mjs     (con scripts/local/levantar.sh corriendo; solo el gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, ponerLlave, resultado } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerLlave("hoy_2", true);
const b = await navegador();
try {
  const d = await pagina(b, COMPU);
  await entrar(d, "recepcion@ejemplo.invalid");
  await d.goto(`${G}/panel/bloque/hoy`, { waitUntil: "load", timeout: 90000 });
  chequear(await aparece(d.locator("[data-para-hacer-hoy]"), 30000), "Para hacer hoy abre con la llave", "no abre");
  const fila = d.locator("[data-fila-hoy=cobrar], [data-fila-hoy=vencen]").first();
  await aparece(fila, 30000);
  const titulo = (await fila.locator("b").first().innerText()).trim();
  await fila.click({ position: { x: 150, y: 10 } });
  await aparece(d.locator("[data-panel-respuesta]"), 15000);
  chequear(await d.locator("[data-respuesta]").count() === 4, "se abre «¿Qué te dijo?» con sus cuatro respuestas", "no abre el panel");
  // Sin elegir no hay botón de anotar; «Se da de baja» pide motivo.
  chequear(await d.locator("[data-respuesta-guardar]").count() === 0, "Anotar espera a que elijas qué te dijo", "Anotar está disponible sin elegir");
  await d.locator('[data-respuesta="se_da_de_baja"]').click();
  await d.locator("[data-respuesta-guardar]").click();
  await d.locator("[data-panel-respuesta] [role=alert]").waitFor({ timeout: 15000 });
  ok("«Se da de baja» sin motivo lo dice y no anota");
  await d.locator('[data-respuesta="va_a_pagar"]').click();
  await d.locator("[data-respuesta-fecha]").fill(new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10));
  await d.locator("[data-respuesta-guardar]").click();
  await d.locator("[data-respuesta-guardar]").waitFor({ state: "detached", timeout: 20000 });
  ok(`«Va a pagar el…» anotado para ${titulo}`);
  chequear(await d.locator("[data-no-molestar]").count() === 0, "la recepción no ve el ajuste de «No molestar»", "la recepción ve el ajuste de No molestar");
  await capturar(d, "hecho-e5-hoy");

  const du = await pagina(b, COMPU);
  await entrar(du, "duena@ejemplo.invalid");
  await du.goto(`${G}/panel/bloque/hoy`, { waitUntil: "load", timeout: 90000 });
  chequear(await aparece(du.locator("[data-no-molestar]"), 30000), "la dueña ve «No molestar» con sus días", "la dueña no ve No molestar");
  await du.locator("[data-no-molestar-dias]").fill("5");
  await du.locator("[data-no-molestar-guardar]").click();
  await du.waitForLoadState("networkidle").catch(() => {});
  await du.reload({ waitUntil: "load" });
  chequear(await du.locator("[data-no-molestar-dias]").inputValue() === "5", "los días de No molestar quedan en datos (5)", "no guardó los días");
  await du.locator("[data-no-molestar-dias]").fill("3");
  await du.locator("[data-no-molestar-guardar]").click();

  const c = await pagina(b, CELU);
  await entrar(c, "recepcion@ejemplo.invalid");
  await c.goto(`${G}/panel/bloque/hoy`, { waitUntil: "load", timeout: 90000 });
  await aparece(c.locator("[data-para-hacer-hoy]"), 30000);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px no hay scroll horizontal", "hay scroll horizontal a 390 px");
  await capturar(c, "hecho-e5-hoy-celular", true);
  for (const p of [d, du, c]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
  ok("sin errores en las páginas");
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); await ponerLlave("hoy_2", antes); }
resultado();
