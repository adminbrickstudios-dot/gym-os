#!/usr/bin/env node
// Etapa 15 · C18 · Barrido de 5 roles × 3 tamaños (1366×657, 1920×1080 y 390×844): cada rol abre todo lo que le toca y se anota, por rol y tamaño, cuántas
// pantallas abrieron bien y cuáles no (error de servidor, pantalla rota, error en consola o desborde a lo ancho). Imprime la tabla en markdown.
//   node scripts/e2e/barrido-tamanos.mjs [--rol=duena]      (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { readFileSync } from "node:fs";
import { GIMNASIO, PANTALLA_ROTA, entrar, navegador, pagina } from "./comun.mjs";

const TAMANOS = [["1366×657", { width: 1366, height: 657 }], ["1920×1080", { width: 1920, height: 1080 }], ["390×844", { width: 390, height: 844 }]];
const fuente = readFileSync(new URL("./barrido.mjs", import.meta.url), "utf8");
const RUTAS = new Function(`return ${/const RUTAS = (\[[\s\S]*?\]);/.exec(fuente)[1]}`)();
const PROHIBIDO = new Function(`return ${/const PROHIBIDO = (\{[\s\S]*?\n\});/.exec(fuente)[1]}`)();
const RUTAS_SOCIO = ["/app", "/app/clases", "/app/rutina", "/app/rutina/entrenar", "/app/plan", "/app/yo", "/app/cuenta"];
const ROLES = [["duena", "Dueño"], ["encargado", "Encargado"], ["recepcion", "Recepción"], ["profe", "Profe"], ["socio", "Socio"]];
const soloRol = process.argv.find((a) => a.startsWith("--rol="))?.slice(6);
const tabla = {}; const rotos = [];
let b = await navegador();
for (const [rol, nombreRol] of ROLES) {
  if (soloRol && rol !== soloRol) continue;
  const rutas = rol === "socio" ? RUTAS_SOCIO : RUTAS.filter((r) => !(PROHIBIDO[rol] ?? []).includes(r));
  for (const [tam, vp] of TAMANOS) {
    let abiertas = 0, mal = 0;
    const abrir = async () => { if (!b.isConnected()) b = await navegador(); const x = await pagina(b, vp); await entrar(x, `${rol}@ejemplo.invalid`); return x; };
    let p;
    try { p = await abrir().catch(() => abrir()); } catch (e) { rotos.push(`${nombreRol} · ${tam}: no pudo entrar (${e.message.split("\n")[0]})`); tabla[`${rol}|${tam}`] = { abiertas: 0, mal: rutas.length }; continue; }
    for (const ruta of rutas) {
      try {
        if (p.isClosed() || !b.isConnected()) p = await abrir();
        const antes = p.errores.length;
        const ir = () => p.goto(`${GIMNASIO()}${ruta}`, { timeout: 120000 });
        const r = await ir().catch(async () => { await p.waitForTimeout(2000); return ir(); });
        await p.waitForLoadState("networkidle").catch(() => {});
        await p.waitForFunction(() => document.body.innerText.trim().length > 40 && !document.querySelector(".esqueleto, [aria-busy='true']"), null, { timeout: 15000 }).catch(() => {});
        const texto = await p.locator("body").innerText().catch(() => "");
        const problemas = p.errores.slice(antes).filter((x) => !/negative time stamp/.test(x));
        if (r && r.status() >= 500) problemas.push(`HTTP ${r.status()}`);
        if (PANTALLA_ROTA.test(texto)) problemas.push("pantalla de error");
        const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
        if (ancho > vp.width + 1) problemas.push(`desborde a lo ancho (${ancho}px en ${vp.width})`);
        if (problemas.length) { mal++; rotos.push(`${nombreRol} · ${tam} · ${ruta}: ${problemas.join(" | ").slice(0, 200)}`); } else abiertas++;
      } catch (e) { mal++; rotos.push(`${nombreRol} · ${tam} · ${ruta}: ${e.message.split("\n")[0].slice(0, 160)}`); }
    }
    tabla[`${rol}|${tam}`] = { abiertas, mal };
    await p.context().close().catch(() => {});
    console.log(`… ${nombreRol} ${tam}: ${abiertas} bien, ${mal} mal`);
  }
}
await b.close().catch(() => {});
console.log("\n| Rol | " + TAMANOS.map(([t]) => t).join(" | ") + " |\n|---|" + TAMANOS.map(() => "---").join("|") + "|");
for (const [rol, nombreRol] of ROLES) {
  if (soloRol && rol !== soloRol) continue;
  console.log(`| ${nombreRol} | ` + TAMANOS.map(([t]) => { const c = tabla[`${rol}|${t}`]; return c ? `${c.abiertas} de ${c.abiertas + c.mal}${c.mal ? " ✗" : " ✓"}` : "—"; }).join(" | ") + " |");
}
if (rotos.length) { console.log("\nRotos:"); for (const x of rotos) console.log(`- ${x}`); }
console.log(rotos.length ? `\n✗ ${rotos.length} pantallas con problemas` : "\n✓ todo abrió bien en los 3 tamaños");
process.exit(rotos.length ? 1 : 0);
