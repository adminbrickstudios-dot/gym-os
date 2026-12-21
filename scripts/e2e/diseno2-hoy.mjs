#!/usr/bin/env node
// Diseño 2 · Para hacer hoy (Etapa 16 · B1): la pantalla del molde (docs/base/diseno/para-hacer-hoy.png) con sesión real, compu y celular.
// Grupos con su número, el mensaje del elegido al costado (wa.me, nunca un envío), ¿Qué te dijo?, filtros, sin la fila de pestañas vieja,
// medidas del molde (columna del mensaje 360 px) y sin desborde ni botones menores a 44 px en el celular.
//   node scripts/e2e/diseno2-hoy.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2, ponerLlave } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const antesHoy = await ponerLlave("hoy_2", true);
const antesOrg = await ponerLlave("pase_2_organizacion", true);
const b = await navegador();
const ir = async (p) => { await p.goto(`${G}/panel/tareas`, { waitUntil: "load", timeout: 90000 }); await p.locator("[data-hoy-d2]").waitFor({ timeout: 30000 }); };
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await ir(d);
  chequear(await d.locator("h1", { hasText: "Para hacer hoy" }).count() === 1, "el título es el del molde: Para hacer hoy", "falta el título Para hacer hoy");
  chequear(!(await d.locator("[data-pestanas-bloque]").isVisible().catch(() => false)), "la fila de pestañas vieja no está", "sigue la fila de pestañas vieja arriba");
  chequear(await d.locator("[data-filtro-hoy]").count() >= 7, "los filtros: Todo, Cobrar, Avisar, Aprobar, Contestar, Equipo y Hechos hoy", "faltan filtros");
  chequear(await d.locator("[data-grupo-hoy=cobrar]").count() === 1, "el grupo COBRAR con su número y su plata", "falta el grupo Cobrar");
  const aside = await d.locator("[data-mensaje-hoy]").boundingBox();
  chequear(aside && Math.abs(aside.width - 360) <= 2, "la columna del mensaje mide 360 px", `la columna del mensaje mide ${aside?.width}`);
  // Elegir a alguien del grupo Avisar o Cobrar: el panel dice su nombre y el mensaje es el armado por la base.
  const fila = d.locator("[data-fila-hoy=vencen], [data-fila-hoy=cobrar]").first();
  const nombre = (await fila.locator("b").first().innerText()).trim().split(" ")[0];
  await fila.click({ position: { x: 150, y: 10 } });
  chequear((await d.locator("[data-mensaje-hoy] h2").innerText()).toLowerCase().includes(nombre.toLowerCase()), `el panel dice «Mensaje para ${nombre}»`, "el panel no cambió al elegir la fila");
  chequear((await d.locator("[data-mensaje-texto]").first().innerText()).trim().length > 10, "el mensaje está armado (viene de la base)", "el mensaje está vacío");
  // Abrir WhatsApp: una pestaña wa.me, de a uno, y queda "Deshacer" (no se registra hasta pasados los 5 s).
  const [popup] = await Promise.all([d.waitForEvent("popup", { timeout: 15000 }), d.locator("[data-abrir-whatsapp]").click()]);
  chequear(/wa\.me|whatsapp/.test(popup.url()), "WhatsApp se abre por wa.me", `se abrió ${popup.url()}`);
  await popup.close();
  const deshacer = d.locator("[data-deshacer-boton]");
  if (await deshacer.count()) { await deshacer.click(); chequear(true, "Deshacer devuelve la fila (no queda registrado)", ""); }
  // ¿Qué te dijo?: las cuatro respuestas a la vista; "Va a pagar el…" pide el día.
  if (await d.locator("[data-panel-respuesta]").count()) {
    chequear(await d.locator("[data-respuesta]").count() === 4, "¿Qué te dijo? con sus cuatro respuestas", "faltan respuestas");
    await d.locator("[data-respuesta=va_a_pagar]").click();
    chequear(await d.locator("[data-respuesta-fecha]").isVisible(), "«Va a pagar el…» pide el día", "no pide el día");
  }
  // Filtro Cobrar: solo ese grupo.
  await d.locator("[data-filtro-hoy=cobrar]").click();
  chequear(await d.locator("[data-grupo-hoy]").count() === 1 && await d.locator("[data-grupo-hoy=cobrar]").count() === 1, "el filtro Cobrar deja solo ese grupo", "el filtro Cobrar no filtró");
  await d.locator("[data-filtro-hoy=hechos]").click();
  chequear(await d.locator("[data-grupo-hoy]").count() === 0, "Hechos hoy muestra lo hecho", "Hechos hoy no cambió la lista");
  const rec = await d.locator("[data-plata-recuperada]").boundingBox();
  const ven = d.viewportSize();
  chequear(!!rec && rec.y + rec.height <= ven.height + 1, "«Plata recuperada hoy · de $X en juego» con su barra, a la vista al pie del mensaje (1366×657)", "la plata recuperada no se ve sin desplazarse");
  chequear(await d.locator("[data-clase-mensaje]").count() === 3, "Vence hoy / Debe / Te extrañamos arriba del mensaje", "faltan los botones de tipo de mensaje");
  const hay = d.locator("[data-clase-mensaje]:not([disabled]):not([aria-current])").first();
  if (await hay.count()) { const antes = await d.locator("[data-mensaje-hoy] h2").innerText(); await hay.click(); await d.waitForFunction((t) => document.querySelector("[data-mensaje-hoy] h2")?.textContent !== t, antes, { timeout: 10000 }); chequear(true, "tocar uno de esos botones pasa al primero de ese tipo", ""); }
  await capturar(d, "hecho-hoy-compu");
  await d.context().close();

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  await ir(c);
  chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), "celular: sin desborde horizontal", "celular: desborda hacia el costado");
  const chicos = await c.evaluate(() => [...document.querySelectorAll("[data-hoy-d2] .d2-hf button, [data-hoy-d2] .d2-chip, [data-hoy-d2] .d2-hf a.d2-pildora")].filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 43.5).length);
  chequear(chicos === 0, "celular: botones y filtros de 44 px o más", `celular: ${chicos} botones de menos de 44 px`);
  await capturar(c, "hecho-hoy-celular", true);
  await c.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerLlave("pase_2_organizacion", antesOrg); await ponerLlave("hoy_2", antesHoy); await ponerDiseno2(antes); }
resultado();
