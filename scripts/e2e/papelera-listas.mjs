#!/usr/bin/env node
// Etapa 19 · 1b.4 y 1b.5: el menú «Más» de las listas (Planes, Cantina, Rutinas, Clases, Interesados): exportar en CSV, Excel y PDF,
// elegir varios y archivar, papelera con Restaurar, e importar con vista previa (filas malas en rojo) y deshacer.
//   node scripts/e2e/papelera-listas.mjs   (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
const sufijo = String(Date.now()).slice(-6);
const abrirMenu = async (p) => { await p.locator("[data-menu-lista][data-abrir-hoja-d2]").first().click(); await p.locator("[data-menu-lista-cuerpo]").waitFor({ timeout: 15000 }); };
try {
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");

  // 1) El menú está en las cinco listas.
  for (const [ruta, tipo] of [["/panel/planes", "planes"], ["/panel/cantina", "productos"], ["/panel/rutinas", "rutinas"], ["/panel/clases", "clases"], ["/panel/socios?vista=interesados", "interesados"]]) {
    await d.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
    await d.locator(`[data-menu-lista="${tipo}"][data-abrir-hoja-d2]`).first().waitFor({ timeout: 30000 });
    ok(`${tipo}: tiene el menú «Más»`);
  }

  // 2) Exportar: los tres formatos bajan archivos de verdad.
  await d.goto(`${G}/panel/planes`, { waitUntil: "load", timeout: 90000 });
  for (const [f, firma, tipoMime] of [["csv", "", /csv/], ["xlsx", "PK", /spreadsheetml/], ["pdf", "%PDF", /pdf/]]) {
    const r = await d.evaluate(async (u) => { const x = await fetch(u); const t = new Uint8Array(await x.arrayBuffer()); return { ok: x.ok, tipo: x.headers.get("content-type"), n: t.length, ini: String.fromCharCode(...t.slice(0, 4)) }; }, `/panel/lista/exportar?tipo=planes&formato=${f}`);
    chequear(r.ok && tipoMime.test(r.tipo ?? "") && r.n > 50 && r.ini.startsWith(firma), `exportar planes en ${f.toUpperCase()}`, `exportar ${f}: ${JSON.stringify(r)}`);
  }
  const malo = await d.evaluate(async () => (await fetch("/panel/lista/exportar?tipo=socios&formato=csv")).status);
  chequear(malo === 400, "una lista que no existe da error", `dio ${malo}`);

  // 3) Elegir varios → archivar → papelera → restaurar (Planes).
  const nombres = async () => (await d.evaluate(async () => { const r = await fetch("/panel/lista/exportar?tipo=planes&formato=csv"); return r.ok ? await r.text() : ""; })).split(/\r?\n/).length - 2;
  const antes = await nombres();
  await abrirMenu(d);
  await d.locator('[data-lista-abrir="elegir"]').click();
  await d.locator("[data-lista-filas]").waitFor({ timeout: 15000 });
  const primera = d.locator("[data-lista-fila]").first();
  const nombrePlan = (await primera.locator("xpath=../span").innerText()).split(" · ")[0];
  await primera.check();
  await d.locator("[data-lista-archivar]").click();
  await d.locator("[data-lista-aviso]").waitFor({ timeout: 15000 });
  chequear((await nombres()) === antes - 1, `archivar: «${nombrePlan}» ya no está en la lista`, "la lista no bajó");
  await d.locator("[data-lista-volver]").click();
  await d.locator('[data-lista-abrir="papelera"]').click();
  await d.locator("[data-lista-filas]").waitFor({ timeout: 15000 });
  chequear((await d.locator("[data-lista-filas]").innerText()).includes(nombrePlan), "la papelera lo muestra", "no está en la papelera");
  await d.locator("[data-lista-fila]").first().check();
  await d.locator("[data-lista-restaurar]").click();
  await d.locator("[data-lista-aviso]").waitFor({ timeout: 15000 });
  chequear((await nombres()) === antes, "restaurar: el plan volvió", "no volvió");

  // 4) Importar productos con una fila mala: vista previa, confirmar, deshacer.
  await d.goto(`${G}/panel/cantina`, { waitUntil: "load", timeout: 90000 });
  await abrirMenu(d);
  await d.locator('[data-lista-abrir="importar"]').click();
  const csv = `nombre;precio;categoria\nProducto E2E ${sufijo};1.250,50;Snacks\n;100;x\nOtro E2E ${sufijo};abc;x\n`;
  await d.locator("[data-importar-archivo]").setInputFiles({ name: "productos.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await d.locator("[data-importar-resumen]").waitFor({ timeout: 20000 });
  chequear((await d.locator('[data-fila-ok="no"]').count()) === 2 && (await d.locator('[data-fila-ok="si"]').count()) === 1, "la vista previa marca 2 filas malas con su motivo y 1 buena", "la vista previa no marcó 2 malas y 1 buena");
  chequear(/nombre/i.test(await d.locator('[data-fila-ok="no"]').first().innerText()), "la fila sin nombre dice por qué", "la fila mala no dice el motivo");
  const sinGuardar = await d.evaluate(async (n) => (await (await fetch("/panel/lista/exportar?tipo=productos&formato=csv")).text()).includes(n), `Producto E2E ${sufijo}`);
  chequear(!sinGuardar, "antes de Confirmar no se guardó nada", "se guardó antes de confirmar");
  await d.locator("[data-importar-confirmar]").click();
  await d.locator("[data-lista-aviso]").waitFor({ timeout: 20000 });
  const guardado = await d.evaluate(async (n) => (await (await fetch("/panel/lista/exportar?tipo=productos&formato=csv")).text()).includes(n), `Producto E2E ${sufijo}`);
  chequear(guardado, "al confirmar se guardó la fila buena", "no se guardó");
  await d.locator("[data-importar-deshacer]").click();
  await d.locator("[data-lista-aviso]").filter({ hasText: "deshecha" }).waitFor({ timeout: 20000 });
  const quedo = await d.evaluate(async (n) => (await (await fetch("/panel/lista/exportar?tipo=productos&formato=csv")).text()).includes(n), `Producto E2E ${sufijo}`);
  chequear(!quedo, "deshacer: lo importado salió de la lista (quedó en la papelera)", "sigue en la lista");

  // 4b) Importar desde Excel: se baja el .xlsx de la lista, se sube y arma la misma vista previa (Etapa 20).
  await d.goto(`${G}/panel/cantina`, { waitUntil: "load", timeout: 90000 });
  await abrirMenu(d);
  await d.locator('[data-lista-abrir="importar"]').click();
  const xlsx = Buffer.from(await d.evaluate(async () => Array.from(new Uint8Array(await (await fetch("/panel/lista/exportar?tipo=productos&formato=xlsx")).arrayBuffer()))));
  chequear(xlsx.length > 200 && xlsx[0] === 0x50 && xlsx[1] === 0x4b, "el Excel de la lista se baja (.xlsx)", "no se bajó el .xlsx");
  await d.locator("[data-importar-archivo]").setInputFiles({ name: "productos.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: xlsx });
  await d.locator("[data-importar-resumen]").waitFor({ timeout: 20000 });
  chequear((await d.locator('[data-fila-ok]').count()) > 0, "importar acepta .xlsx: arma la vista previa con sus filas", "el .xlsx no armó vista previa");
  await d.context().close();

  // 5) El celular: el menú abre y no desborda; la recepción no lo ve.
  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  await c.goto(`${G}/panel/planes`, { waitUntil: "load", timeout: 90000 });
  await abrirMenu(c);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "celular: el menú no desborda", "celular: desborda");
  await c.context().close();
  const r = await pagina(b, COMPU);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/socios?vista=interesados`, { waitUntil: "load", timeout: 90000 });
  await r.locator("[data-d2-pagina]").first().waitFor({ timeout: 30000 });
  chequear((await r.locator("[data-menu-lista]").count()) === 0, "la recepción no ve el menú de listas", "la recepción ve el menú");
  await r.context().close();
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); }
resultado();
