#!/usr/bin/env node
// 29/11 · Las cinco pantallas que eran lentas (Retención, Para hacer hoy, Vencen hoy, Clases, Resultado): cuánto tarda cada una en cargar
// (el "load" del navegador, Navigation Timing: no cuenta las esperas de las pruebas), como dueña, en la compu, app compilada, con la llave
// prendida. Mediana de 3 después de una que calienta. Si una pasa su tope (scripts/medir/topes-tiempo.json), falla.
//   scripts/local/levantar.sh (ORGANIZACION_DEMO=si) && node scripts/medir/tiempos-lentas.mjs
import { readFileSync } from "node:fs";
import { COMPU, GIMNASIO, entrar, navegador, pagina } from "../e2e/comun.mjs";

const TOPES = JSON.parse(readFileSync("scripts/medir/topes-tiempo.json", "utf8"));
if ((process.env.ORGANIZACION_DEMO ?? "no") !== "si") { console.log("✓ llave apagada: las pestañas no existen; nada que medir"); process.exit(0); }
const G = GIMNASIO();
const b = await navegador();
const p = await pagina(b, COMPU);
await p.route("**/*", (r) => { const h = r.request().headers(); return h["next-router-prefetch"] || h["purpose"] === "prefetch" ? r.abort() : r.continue(); });
await entrar(p, "duena@ejemplo.invalid");
let malas = 0;
for (const [ruta, tope] of Object.entries(TOPES)) {
  await p.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
  const ts = [];
  for (let i = 0; i < 3; i++) {
    await p.goto("about:blank");
    await p.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 });
    ts.push(await p.evaluate(() => Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd)));
  }
  ts.sort((a, z) => a - z);
  const ok = ts[1] <= tope;
  if (!ok) malas++;
  console.log(`${ok ? "✓" : "✗"} ${ruta}: ${ts[1]} ms (de ${ts.join(" / ")}; tope ${tope})`);
}
await b.close();
if (malas) { console.log(`✗ ${malas} pantalla(s) pasan su tope de tiempo`); process.exit(1); }
console.log("✓ las cinco debajo de su tope");
