#!/usr/bin/env node
// Vuelta grande 29/11 · ítem 6 · Para hacer hoy, medido acción por acción: lo primero que cambia en pantalla < 100 ms (el tilde, "Guardando…")
// y la respuesta de la base < 1 s (la tarea anotada aparece, el tilde queda firme). Y ninguna pestaña del bloque Hoy se cae, con los 4 roles.
// Deja todo como estaba (la tarea de la prueba se borra; el ítem del checklist vuelve a su estado).
//   node scripts/e2e/velocidad-hoy.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, PANTALLA_ROTA, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const PRIMER_CAMBIO = 100, RESPUESTA = 1000;
const b = await navegador();
/** Marca en la página el momento en que React la tomó (html[data-hidratado="1"]), medido desde el inicio de la navegación. */
const marcarUsable = (p) => p.context().addInitScript(() => {
  const ver = () => { if (document.documentElement?.dataset.hidratado === "1" && window.__usable == null) window.__usable = Math.round(performance.now()); };
  new MutationObserver(ver).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-hidratado"] });
});
const s5 = Date.now().toString().slice(-6);
const medidas = [];
/** Clic y dos esperas: lo primero que se ve (optimista) y la respuesta. Se mide en el navegador (performance.now), sin el ida y vuelta de Playwright. */
async function medir(p, nombre, boton, primero, respuesta) {
  // Las dos condiciones viajan como texto y se miran en cada cuadro (requestAnimationFrame) desde el momento del clic.
  await p.evaluate(([f1, f2]) => {
    const s1 = new Function(`return (${f1})()`), s2 = new Function(`return (${f2})()`);
    const m = (window.__medida = { t0: 0, primero: null, respuesta: null });
    document.addEventListener("pointerdown", () => {
      m.t0 = performance.now();
      const mirar = () => { const t = performance.now() - m.t0; if (m.primero === null && s1()) m.primero = t; if (m.respuesta === null && s2()) m.respuesta = t; if (m.primero === null || m.respuesta === null) requestAnimationFrame(mirar); };
      requestAnimationFrame(mirar);
    }, { once: true, capture: true });
  }, [primero.toString(), respuesta.toString()]);
  await boton.click();
  await p.waitForFunction(() => window.__medida.primero !== null && window.__medida.respuesta !== null, null, { timeout: 15000 });
  const m = await p.evaluate(() => window.__medida);
  medidas.push({ nombre, primero: Math.round(m.primero), respuesta: Math.round(m.respuesta) });
  chequear(m.primero < PRIMER_CAMBIO, `${nombre}: el primer cambio a los ${Math.round(m.primero)} ms (< ${PRIMER_CAMBIO})`, `${nombre}: el primer cambio tardó ${Math.round(m.primero)} ms`);
  chequear(m.respuesta < RESPUESTA, `${nombre}: la respuesta a los ${Math.round(m.respuesta)} ms (< ${RESPUESTA})`, `${nombre}: la respuesta tardó ${Math.round(m.respuesta)} ms`);
}

try {
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  // Carga de la pantalla, por la dirección del menú (el bloque Hoy, pestaña Para hacer hoy).
  const t0 = Date.now();
  await d.goto(`${G}/panel/bloque/hoy?pestana=tareas`);
  await d.locator("[data-hoy-automaticas]").waitFor({ timeout: 30000 });
  const carga = Date.now() - t0;
  medidas.push({ nombre: "abrir Para hacer hoy", primero: null, respuesta: carga });
  chequear(carga < 1500, `abrir Para hacer hoy: ${carga} ms`, `abrir Para hacer hoy tardó ${carga} ms`);

  // Anotar una tarea: "Guardando…" al instante y la tarea en la lista en menos de 1 s.
  const que = `Velocidad ${s5}`;
  await d.locator("button", { hasText: "Nueva tarea" }).first().click();
  const form = d.locator("[data-nueva-tarea]");
  await form.locator("input.campo").first().fill(que);
  await medir(d, "anotar una tarea", form.locator('button[type="submit"]'),
    () => [...document.querySelectorAll("[data-nueva-tarea] button[type=submit]")].some((x) => x.disabled),
    () => [...document.querySelectorAll("[data-tarea]")].some((x) => x.textContent.includes(document.querySelector("[data-nueva-tarea] input.campo")?.dataset.q ?? "§")) || [...document.querySelectorAll("[data-tarea]")].some((x) => /Velocidad \d{6}/.test(x.textContent)));
  const fila = d.locator("[data-tarea]", { hasText: que }).first();
  await fila.waitFor({ timeout: 15000 });

  // La lista dividida (2/12): Cobrar, Avisar, Aprobar y Contestar, siempre con su número; lo resuelto se va al instante y se puede deshacer.
  await d.goto(`${G}/panel/bloque/hoy?pestana=hoy`);
  await d.locator("[data-para-hacer-hoy]").waitFor({ timeout: 30000 });
  const grupos = await d.locator("[data-filtros-hoy] [data-filtro-hoy]").evaluateAll((xs) => xs.map((x) => x.textContent.replace(/\d+/g, "").trim()));
  chequear(["Cobrar", "Avisar", "Aprobar", "Contestar"].every((g) => grupos.includes(g)), `grupos: ${grupos.join(" · ")}`, `faltan grupos: ${grupos.join(" · ")}`);
  const filaTarea = d.locator('[data-fila-hoy="tareas"]', { hasText: que }).first();
  if (await filaTarea.count()) {
    await medir(d, "resolver en la lista (se va)", filaTarea.locator("[data-tarea-hecha]"),
      new Function(`return () => [...document.querySelectorAll('[data-fila-hoy="tareas"]')].every((x) => !x.textContent.includes("${que}") || x.classList.contains("fila-se-va"))`)(),
      () => !!document.querySelector("[data-deshacer-hoy]"));
    await d.locator("[data-deshacer-hoy] button").click();
    await d.locator('[data-fila-hoy="tareas"]', { hasText: que }).first().waitFor({ timeout: 5000 })
      .then(() => ok("Deshacer la trae de vuelta"), () => falla("Deshacer no la trajo"));
  }
  await d.goto(`${G}/panel/bloque/hoy?pestana=tareas`);
  await d.locator("[data-hoy-automaticas]").waitFor({ timeout: 30000 });
  await fila.waitFor({ timeout: 15000 });


  // Tildarla: el tilde cambia al instante (optimista) y queda firme cuando responde la base.
  await medir(d, "tildar la tarea", fila.locator("button").first(),
    () => [...document.querySelectorAll('[data-tarea="hecha"]')].some((x) => /Velocidad \d{6}/.test(x.textContent)),
    () => [...document.querySelectorAll('[data-tarea="hecha"]')].some((x) => /Velocidad \d{6}/.test(x.textContent) && !x.querySelector("button").disabled));

  // El checklist (si el demo tiene ítems): tildar y volver a dejarlo como estaba.
  const item = d.locator("[data-checklist-item]").first();
  if (await item.count()) {
    const antes = await item.getAttribute("data-checklist-item");
    const despues = antes === "hecho" ? "pendiente" : "hecho";
    await medir(d, "tildar el checklist", item.locator("button").first(),
      new Function(`return () => document.querySelector("[data-checklist-item]")?.getAttribute("data-checklist-item") === "${despues}"`)(),
      new Function(`return () => { const x = document.querySelector("[data-checklist-item]"); return x?.getAttribute("data-checklist-item") === "${despues}" && !x.querySelector("button").disabled; }`)());
    await item.locator("button").first().click();
    await d.waitForFunction((a) => { const x = document.querySelector("[data-checklist-item]"); return x?.getAttribute("data-checklist-item") === a && !x.querySelector("button").disabled; }, antes, { timeout: 15000 });
  }

  // Limpieza: se borra la tarea de la prueba.
  await d.reload();
  const deNuevo = d.locator("[data-tarea]", { hasText: que }).first();
  await deNuevo.waitFor({ timeout: 30000 });
  // Hecha no tiene Borrar (solo las pendientes): se reabre y se borra.
  if (await deNuevo.getAttribute("data-tarea") === "hecha") {
    await deNuevo.locator("button").first().click();
    // Se espera a que la base confirme (el botón vuelve a estar activo): antes, "Sí, borrar" quedaba apagado mientras terminaba de reabrir.
    await d.waitForFunction((q) => [...document.querySelectorAll("[data-tarea]")].some((x) => x.textContent.includes(q) && x.getAttribute("data-tarea") !== "hecha"
      && x.querySelector("[data-borrar]") && ![...x.querySelectorAll("button")].some((bt) => bt.disabled)), que, { timeout: 15000 });
  }
  await d.locator("[data-tarea]", { hasText: que }).first().locator("[data-borrar]").click();
  const confirmar = d.locator("[data-tarea]", { hasText: que }).first().locator("[data-confirmar-borrar]");
  await d.waitForFunction((q) => { const x = [...document.querySelectorAll("[data-tarea]")].find((y) => y.textContent.includes(q)); const bt = x?.querySelector("[data-confirmar-borrar]"); return bt && !bt.disabled; }, que, { timeout: 15000 });
  await confirmar.click();
  await d.locator("[data-tarea]", { hasText: que }).waitFor({ state: "detached", timeout: 30000 });
  ok("la tarea de la prueba se borró");
  await d.context().close();

  // Ninguna pestaña del bloque Hoy se cae, con cada rol, en compu y celular.
  for (const mail of ["duena@ejemplo.invalid", "encargado@ejemplo.invalid", "recepcion@ejemplo.invalid", "profe@ejemplo.invalid"]) {
    for (const vista of [COMPU, CELU]) {
      const p = await pagina(b, vista);
      await entrar(p, mail);
      await p.goto(`${G}/panel/bloque/hoy`);
      await p.locator("main h1").first().waitFor({ timeout: 30000 });
      // La carga de Para hacer hoy por rol (la segunda vez, con la app ya caliente): dónde se va el tiempo.
      if (vista === COMPU) {
        await marcarUsable(p);
        await p.goto(`${G}/panel/bloque/hoy?pestana=tareas`); await p.locator("main h1").first().waitFor({ timeout: 30000 });
        const t = Date.now();
        await p.goto(`${G}/panel/bloque/hoy?pestana=tareas`); await p.locator("main h1").first().waitFor({ timeout: 30000 });
        const total = Date.now() - t;
        const nav = await p.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; return n ? { ttfb: Math.round(n.responseStart), html: Math.round(n.responseEnd), listo: Math.round(n.domContentLoadedEventEnd), usable: window.__usable ?? null } : null; });
        // "usable" = cuando React tomó la página (data-hidratado): desde ahí cada toque anda. El total de la prueba suma además la espera de red
        // tranquila (networkidle: 500 ms sin pedidos, y la pantalla precarga sus links), que no es tiempo de la persona.
        medidas.push({ nombre: `abrir Para hacer hoy (${mail.split("@")[0]}) · ttfb ${nav?.ttfb} · html ${nav?.html} · DOM ${nav?.listo} · usable ${nav?.usable}`, primero: null, respuesta: total });
        chequear(nav?.usable != null && nav.usable < 1000, `${mail.split("@")[0]}: Para hacer hoy usable a los ${nav?.usable} ms (< 1000)`, `${mail.split("@")[0]}: Para hacer hoy usable a los ${nav?.usable} ms`);
      }
      const pestanas = await p.locator("[data-pestanas-bloque] a[href]").evaluateAll((xs) => xs.map((x) => x.getAttribute("href")));
      const rotas = [];
      for (const h of pestanas.length ? pestanas : ["/panel/bloque/hoy"]) {
        await p.goto(`${G}${h}`);
        await p.locator("main h1").first().waitFor({ timeout: 30000 });
        if (PANTALLA_ROTA.test(await p.locator("body").innerText())) rotas.push(h);
      }
      chequear(rotas.length === 0, `${mail.split("@")[0]} (${vista.width}px): las ${pestanas.length || 1} pestañas de Hoy abren sin caerse`, `${mail.split("@")[0]} (${vista.width}px): se caen ${rotas.join(", ")}`);
      await p.context().close();
    }
  }
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
  console.log("\n| Acción | Primer cambio (ms) | Respuesta (ms) |\n|---|---:|---:|");
  for (const m of medidas) console.log(`| ${m.nombre} | ${m.primero ?? "—"} | ${m.respuesta} |`);
}
resultado();
