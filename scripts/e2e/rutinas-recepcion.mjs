#!/usr/bin/env node
// Etapa 19 · 1b.1: la recepción ve las rutinas y las manda («Mandar a…»), pero no las edita ni ve ejercicios.
//   node scripts/e2e/rutinas-recepcion.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, chequear, entrar, falla, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
try {
  for (const [nombre, vp] of [["compu", COMPU], ["celular", CELU]]) {
    const r = await pagina(b, vp);
    await entrar(r, "recepcion@ejemplo.invalid");
    await r.goto(`${G}/panel/rutinas`, { waitUntil: "load", timeout: 90000 });
    await r.locator("[data-rutinas-d2]").waitFor({ timeout: 30000 });
    chequear((await r.locator("[data-rutina]").count()) > 0, `${nombre}: la recepción ve las rutinas del gimnasio`, `${nombre}: no ve rutinas`);
    chequear((await r.locator("[data-editar-rutina], [data-rutina-nueva]").count()) === 0, `${nombre}: sin Editar ni Rutina nueva`, `${nombre}: ve botones de edición`);
    chequear((await r.locator("#ejercicios-rutinas").count()) === 0, `${nombre}: sin biblioteca de ejercicios`, `${nombre}: ve los ejercicios`);
    chequear((await r.locator("[data-mandar-a]").count()) > 0, `${nombre}: ofrece «Mandar a…»`, `${nombre}: no ofrece mandar`);
    chequear(await r.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${nombre}: no desborda`, `${nombre}: desborda`);
    // La edición directa por dirección sigue cerrada.
    await r.goto(`${G}/panel/rutinas/editar`, { waitUntil: "load", timeout: 90000 });
    chequear(/sin permiso|no tenés|no corresponde/i.test(await r.locator("body").innerText()) || !(await r.locator("[data-editor-rutina], form").count()), `${nombre}: /editar no le abre el editor`, `${nombre}: abrió el editor`);
    await r.context().close();
  }
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); }
resultado();
