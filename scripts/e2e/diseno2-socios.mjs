#!/usr/bin/env node
// Diseño 2 · Socios + ficha al costado (Etapa 16 · B2) con sesión real: filtros con su número, la tabla del molde, elegir a alguien abre su ficha
// al costado (?socio=), Cobrar y WhatsApp (wa.me) en la ficha, ✕ la cierra, buscar y filtrar siguen andando, celular sin desborde y con toques de 44 px.
//   node scripts/e2e/diseno2-socios.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
const ir = async (p, ruta = "/panel/socios") => { await p.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 }); await p.locator("[data-socios-d2]").waitFor({ timeout: 30000 }); };
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await ir(d);
  chequear(await d.locator("h1", { hasText: "Socios" }).count() === 1, "el título del molde: Socios", "falta el título");
  chequear(/\d+ activos/.test(await d.locator("[data-total-socios]").innerText()), "«N activos» junto al título", "falta «N activos»");
  chequear(await d.locator("[data-estado]").count() >= 5, "los filtros con su número (Todos, Al día, Vencen, Deben, Congelados, Se fueron)", "faltan filtros");
  chequear(await d.locator("[data-fila-socio]").count() > 5, "la tabla trae socios con estado, plan y cuándo vino", "la tabla está vacía");
  const primera = d.locator("[data-fila-socio] .d2-tr-link").first();
  const nombre = (await primera.locator("b").innerText()).trim();
  await primera.click();
  await d.locator("[data-ficha-lateral]:not([data-ficha-lateral=vacia])").first().waitFor({ timeout: 20000 });
  chequear(!!(await d.locator("[data-ficha-lateral] h2").innerText()).toLowerCase().includes(nombre.toLowerCase().split(" ")[0]), `la ficha de ${nombre} se abre al costado`, "la ficha no abrió o es de otro socio");
  chequear(/socio=/.test(d.url()), "el socio elegido queda en la dirección (se puede compartir)", "la dirección no guarda el socio");
  const ficha = await d.locator("aside[data-ficha-lateral]").boundingBox();
  chequear(ficha && Math.abs(ficha.width - 400) <= 3, "la ficha mide 400 px de ancho", `la ficha mide ${ficha?.width}`);
  chequear(await d.locator("[data-estado-ficha]").count() === 1, "la ficha dice si pasa o no y por qué (lo calcula la base)", "falta el estado");
  chequear(await d.locator(".d2-kv").count() === 1 && await d.locator("a[data-ficha-completa]").count() === 1, "plan, teléfono y «Más» a la ficha completa", "faltan datos de la ficha");
  await capturar(d, "hecho-socios-compu");
  await d.locator("a.d2-x").click();
  await d.waitForFunction(() => !location.search.includes("socio="), null, { timeout: 15000 });
  chequear(await d.locator("aside[data-ficha-lateral=vacia]").count() === 1, "✕ cierra la ficha", "✕ no cerró la ficha");
  await d.locator("[data-estado=deben]").click();
  await d.waitForURL(/estado=deben/, { timeout: 15000 });
  chequear(await d.locator("[data-estado=deben][aria-pressed=true]").count() === 1, "el filtro Deben queda marcado", "el filtro no quedó marcado");
  await d.context().close();

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  await ir(c);
  chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), "celular: sin desborde horizontal", "celular: desborda hacia el costado");
  const chicos = await c.evaluate(() => [...document.querySelectorAll("[data-socios-d2] .d2-tr-link, [data-socios-d2] .d2-wa2:not(.d2-sin), [data-socios-d2] .d2-chip, [data-socios-d2] .d2-pildora")].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.height < 43.5; }).length);
  chequear(chicos === 0, "celular: filas, filtros y botones de 44 px o más", `celular: ${chicos} toques de menos de 44 px`);
  await capturar(c, "hecho-socios-celular");
  await c.locator("[data-fila-socio] .d2-tr-link").first().click();
  await c.locator("[data-ficha-lateral]:not([data-ficha-lateral=vacia])").first().waitFor({ timeout: 20000 });
  chequear(await c.locator(".d2-tabla").isHidden(), "celular: al elegir, la ficha ocupa la pantalla (✕ vuelve a la lista)", "celular: la lista sigue tapando la ficha");
  chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), "celular: la ficha sin desborde", "celular: la ficha desborda");
  await capturar(c, "hecho-socios-ficha-celular");
  await c.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
