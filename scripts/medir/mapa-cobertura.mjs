#!/usr/bin/env node
// Mapa de cobertura (Etapa 21): cada pantalla de hoy (src/app/**/page.tsx), los roles que la abren (los del barrido) y los e2e
// que la recorren de verdad (los que nombran su dirección o su selector), separando los que están en la cadena `npm run e2e`
// de los que no. Una pantalla sin e2e propio queda marcada «SIN E2E».
//   node scripts/medir/mapa-cobertura.mjs            → imprime la tabla en markdown
//   node scripts/medir/mapa-cobertura.mjs --falta    → solo las filas sin e2e propio (sale con 1 si hay)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const raiz = process.cwd();
const paginas = [];
(function ver(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) ver(p); else if (n === "page.tsx") paginas.push(p);
  }
})(join(raiz, "src", "app"));
const rutas = paginas.map((p) => p.slice(join(raiz, "src", "app").length).replace(/\\/g, "/").replace(/\/page\.tsx$/, "") || "/").sort();

const barrido = readFileSync(join(raiz, "scripts", "e2e", "barrido.mjs"), "utf8");
const RUTAS = new Function(`return ${barrido.match(/const RUTAS = (\[[\s\S]*?\]);/)[1]}`)();
const PROHIBIDO = new Function(`return ${barrido.match(/const PROHIBIDO = (\{[\s\S]*?\n\});/)[1]}`)();
const rolesDe = (r) => (!RUTAS.includes(r) ? "—" : ["duena", "encargado", "recepcion", "profe"].filter((x) => !PROHIBIDO[x].includes(r)).map((x) => ({ duena: "D", encargado: "E", recepcion: "R", profe: "P" })[x]).join(""));

const cadena = new Set(JSON.parse(readFileSync(join(raiz, "package.json"), "utf8")).scripts.e2e.split("&&").map((x) => x.trim().replace(/^node scripts\/e2e\//, "").replace(/\.mjs$/, "")));
const dir = join(raiz, "scripts", "e2e");
const e2e = readdirSync(dir).filter((f) => f.endsWith(".mjs") && f !== "comun.mjs").map((f) => ({ n: f.replace(/\.mjs$/, ""), t: readFileSync(join(dir, f), "utf8") }));

const falta = process.argv.includes("--falta");
let sin = 0;
const filas = [];
for (const r of rutas) {
  const base = r.replace(/\/\[[^\]]+\]/g, "");   // /panel/socios/[id] → /panel/socios (lo que se nombra en los e2e)
  const aguja = r.includes("[") ? r.split("[")[0] : r;
  const nombran = e2e.filter((e) => e.n !== "barrido" && e.n !== "barrido-roto" && (e.t.includes(`"${aguja}`) || e.t.includes(`\`\${G}${aguja}`) || e.t.includes(`${aguja}"`) || e.t.includes(`${aguja}?`) || e.t.includes(`\${B}${aguja}`) || e.t.includes(`\${GIMNASIO()}${aguja}`) || e.t.includes(`${aguja}/`) && aguja !== "/"));
  const enCadena = nombran.filter((e) => cadena.has(e.n)).map((e) => e.n);
  const afuera = nombran.filter((e) => !cadena.has(e.n)).map((e) => e.n);
  const propio = enCadena.length > 0;
  if (!propio) sin++;
  if (falta && propio) continue;
  filas.push(`| \`${r}\` | ${rolesDe(r)} | ${enCadena.slice(0, 6).join(", ") || "—"}${enCadena.length > 6 ? ` (+${enCadena.length - 6})` : ""} | ${afuera.slice(0, 4).join(", ") || "—"}${afuera.length > 4 ? ` (+${afuera.length - 4})` : ""} | ${propio ? "con e2e" : "SIN E2E"} |`);
}
console.log("| Pantalla | Roles (D dueña, E encargado, R recepción, P profe) | e2e en la cadena | e2e fuera de la cadena | Estado |\n|---|---|---|---|---|");
console.log(filas.join("\n"));
console.error(`\n${rutas.length} pantallas · ${rutas.length - sin} con e2e propio en la cadena · ${sin} sin e2e propio`);
process.exit(falta && sin ? 1 : 0);
