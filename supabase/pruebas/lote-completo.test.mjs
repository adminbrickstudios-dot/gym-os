// Etapa 23: toda lectura que el código pide en lote está en la lista de lote_lecturas. Si falta una, el lote entero cae a un viaje por
// lectura (así la app del socio pasó de 3 a 23 viajes) y ninguna pantalla se rompe: por eso se chequea acá.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { abrir } from "./_comun.mjs";

let t;
before(async () => { t = await abrir("prueba-lote-completo"); });
after(async () => t && t.cerrar());

test("las lecturas en lote del código están en la lista de la base", async () => {
  const usadas = new Set();
  for (const archivo of readdirSync("src", { recursive: true })) {
    if (!/\.tsx?$/.test(archivo)) continue;
    const texto = readFileSync(`src/${archivo}`.replaceAll("\\", "/"), "utf8");
    for (const [, f] of texto.matchAll(/\blectura(?:PorCada|ConTodos)?(?:<[^()]*>)?\(\s*"(\w+)"/g)) usadas.add(f);
  }
  assert.ok(usadas.size > 20, `solo se encontraron ${usadas.size} lecturas`);
  const [{ d }] = await t.q(`select pg_get_functiondef('public.lote_lecturas(jsonb)'::regprocedure) d`);
  assert.deepEqual([...usadas].filter((f) => !d.includes(`'${f}'`)).sort(), []);
});
