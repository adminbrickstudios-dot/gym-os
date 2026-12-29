#!/usr/bin/env node
// COM-4 · Tareas del equipo: la dueña, desde la ficha de un socio, le anota a
// Ana (recepción) "llamarlo" para hoy → Ana la ve en su Inicio y la marca
// hecha → la dueña la ve en "De todo el equipo", hecha por Ana. En el celular.
//   npm run e2e:com-4            (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado, fichaDe, consulta } from "./comun.mjs";

const G = GIMNASIO();
const s = Date.now().toString().slice(-5);
const QUE = `Llamarlo por la pausa ${s}`;
const b = await navegador();
try {
  const d = await pagina(b, COMPU);
  d.setDefaultNavigationTimeout(120000);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/socios?q=Testigo`);
  const ficha = await d.locator('[data-fila-socio] a.d2-tr-link').filter({ hasText: /Testigo/ }).first().getAttribute("href", { timeout: 60000 });
  await d.goto(`${G}${fichaDe(ficha)}`);
  await d.getByRole("link", { name: /Anotar una tarea sobre este socio/ }).click();
  await d.waitForURL(/\/panel\/tareas\?socio=/, { timeout: 60000 });
  const form = d.locator("[data-nueva-tarea]");
  await form.waitFor({ timeout: 60000 });
  await form.locator("input").first().fill(QUE);
  const ana = await form.locator("select option", { hasText: "Ana" }).first().getAttribute("value");
  await form.locator("select").first().selectOption(ana);
  await form.locator('button[type="submit"]').click();
  await form.getByText("Tarea anotada").waitFor({ timeout: 30000 });
  ok("desde la ficha: “📌 Anotar una tarea” para Ana, hoy, sobre el socio");

  const r = await pagina(b, CELU);
  r.setDefaultNavigationTimeout(120000);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.locator("h1").first().waitFor({ timeout: 60000 });
  // Etapa 21: las tareas propias del día viven en «Para hacer hoy» (la fila de tipo tareas, con su botón «Hecho»).
  await r.goto(`${G}/panel/bloque/hoy?pestana=tareas`);
  const enInicio = r.locator('[data-fila-hoy="tareas"]', { hasText: QUE });
  chequear(await aparece(enInicio, 30000), "Ana la ve en Para hacer hoy", "la tarea no aparece en Para hacer hoy de Ana");
  await enInicio.locator("[data-tarea-hecha]").click();
  await r.locator('[data-fila-hoy="tareas"]', { hasText: QUE }).waitFor({ state: "detached", timeout: 30000 });
  // Se espera a que la base la tenga hecha: la fila se va en pantalla antes, y recargar enseguida cortaba la acción a mitad de camino.
  let hecha = false;
  for (let i = 0; i < 40 && !hecha; i++) { await r.waitForTimeout(500); hecha = (await consulta(`select 1 from public.tareas where que = $1 and hecha_en is not null`, [QUE])).length > 0; }
  chequear(hecha, "Ana la marca hecha", "la base no la tiene hecha");
  const w = await r.evaluate(() => document.documentElement.scrollWidth);
  chequear(w <= CELU.width + 1, "la marca hecha desde el celular (sin desbordes)", `se desborda: ${w}px`);
  await capturar(r, "com4-celu-inicio");

  await d.goto(`${G}/panel/tareas`);
  await d.locator('[data-filtro-hoy="hechos"]').click();   // Etapa 21: lo hecho por cualquiera del equipo está en «Hechos hoy»
  const fila = d.locator(".d2-hecho", { hasText: QUE }).first();
  chequear(await aparece(fila, 60000) && /Ana/.test(await fila.innerText()), "la dueña la ve en «Hechos hoy», hecha por Ana", `dice: ${await fila.innerText({ timeout: 2000 }).catch(async () => "nada · pantalla: " + (await d.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 300))}`);
  for (const p of [d, r]) if (p.errores.length) falla(p.errores.join(" | "));
} catch (e) {
  falla(`se cortó: ${process.env.E2E_DEPURAR ? e.message : e.message.split("\n")[0]}`);
}
await b.close();
resultado();
