#!/usr/bin/env node
// Diseño 2 · Caja (Etapa 16 · B3) con sesión real: pestañas Cobrar y vender | Planilla | Números, los seis totales, los chips de la tabla,
// Por hora / Para aprobar / Carga masiva al costado, Lo de hoy con Entró / Salió / En el cajón, celular sin desborde y toques de 44 px.
//   node scripts/e2e/diseno2-caja.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/caja`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-pestanas-caja]").waitFor({ timeout: 30000 });
  const tabs = await d.locator("[data-pestanas-caja] > a").allInnerTexts();
  chequear(tabs.join("|") === "Cobrar y vender|Lo de hoy|El mes", "las tres pestañas del molde: Cobrar y vender, Lo de hoy, El mes", `pestañas: ${tabs.join("|")}`);
  chequear(await d.locator("[data-pestana-caja=mas]").count() === 1, "Turnos anteriores, Cierre del día y Registro siguen en «⋯»", "falta el «⋯»");

  await d.locator("[data-pestana-caja=numeros]").click();
  await d.locator("[data-numeros-d2]").waitFor({ timeout: 30000 });
  await d.locator("[data-abrir-planilla]").click();
  await d.locator("[data-planilla-d2]").waitFor({ timeout: 30000 });
  chequear(await d.locator("[data-totales-planilla] > div").count() === 6, "la planilla tiene los seis totales (Entró, Salió, Efectivo, Transf., MP + tarjeta, En el cajón)", "faltan totales");
  chequear(await d.locator("[data-filtros-planilla] .d2-chip").count() >= 1, "la tabla se filtra con chips por tipo", "faltan los chips");
  chequear(await d.locator("[data-por-hora]").count() === 1 && await d.locator("[data-carga-masiva]").count() >= 1, "al costado: Por hora y Carga masiva", "falta la columna lateral");
  await capturar(d, "hecho-caja-planilla");

  await d.locator("[data-pestana-caja=numeros]").click();
  await d.locator("[data-numeros-d2]").waitFor({ timeout: 30000 });
  chequear(await d.locator("[data-dia-d2] b").innerText().then((t) => t.startsWith("Hoy")), "‹ Hoy · día › con flechas", "falta el selector de día");
  chequear(await d.locator("[data-como-va]").count() === 1 && await d.locator("[data-turno-vender]").count() + await d.locator("[data-turno-plata]").count() === 0 || await d.locator("[data-turno-vender]").count() === 1 && await d.locator("[data-turno-plata]").count() === 1, "«Cómo va» en la cabecera y, con caja abierta, Vender y ± Plata en la barra del turno", "falta «Cómo va»");
  chequear(await d.locator(".d2-bigcard").count() === 3, "Lo de hoy: Entró, Salió y En el cajón", "faltan las tres tarjetas");
  chequear(await d.locator("[data-periodo-d2] a").count() === 3, "Día / Semana / Mes", "falta el selector de período");
  chequear(await d.locator("[data-planilla]").count() === 1, "los movimientos del período en la misma pantalla", "faltan los movimientos");
  chequear(await d.locator("[data-planilla] tbody tr[data-fila]").count() === await d.locator("[data-planilla] [data-ic-concepto]").count() && await d.locator("[data-planilla] [data-mas-fila]").count() === await d.locator("[data-planilla] tbody tr[data-fila]").count(), "cada movimiento con su «···»", "faltan los «···»");
  await d.locator("[data-pestana-caja=mes]").click();
  await d.waitForURL(/periodo=mes/, { timeout: 30000 });
  await d.locator("[data-numeros-d2]").waitFor({ timeout: 30000 });
  chequear(await d.locator("[data-periodo-d2] a[aria-current]").innerText().then((t) => t.toLowerCase() === "mes"), "El mes abre los números del mes", "El mes no abrió el mes");
  await capturar(d, "hecho-caja-numeros");
  await d.context().close();

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  for (const [ruta, marca] of [["/panel/caja", "[data-caja-nueva]"], ["/panel/caja/planilla", "[data-planilla-d2]"], ["/panel/caja/numeros", "[data-numeros-d2]"]]) {
    await c.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
    await c.locator(marca).waitFor({ timeout: 30000 });
    chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), `celular ${ruta}: sin desborde horizontal`, `celular ${ruta}: desborda`);
    const chicos = await c.evaluate(() => [...document.querySelectorAll("[data-pestanas-caja] a, [data-pestanas-caja] summary, .d2-pill, .d2-seg a, .d2-turno a, .d2-chip, .d2-pildora")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5; }).length);
    chequear(chicos === 0, `celular ${ruta}: toques de 44 px o más`, `celular ${ruta}: ${chicos} toques de menos de 44 px`);
  }
  await capturar(c, "hecho-caja-celular");
  await c.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
