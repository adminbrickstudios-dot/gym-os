// Etapa 22 · migración 20261229120000: cambios_gastos_fijos y morosidad_resultado entran en el lote, con los permisos de siempre.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {};
async function persona(rol, gimnasio = t.g) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gimnasio, id, rol, rol]);
  return id;
}
before(async () => {
  t = await abrir("prueba-lote-22");
  u.dueno = await persona("dueno");
  u.recepcion = await persona("recepcion");
  const otro = (await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-lote-22-otro', 'Otro') returning id`))[0].id;
  u.otro = await persona("dueno", otro);
});
after(async () => t && t.cerrar());
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const lote = (f) => t.q(`select public.lote_lecturas($1::jsonb) r`, [JSON.stringify([{ f, a: { p_gimnasio_id: t.g } }])]);

for (const f of ["cambios_gastos_fijos", "morosidad_resultado"]) {
  test(`${f} se pide en lote; otro gimnasio y la recepción dan error`, async () => {
    await como(u.dueno, async () => { const [{ r }] = await lote(f); assert.equal(r.length, 1); });
    await como(u.recepcion, () => t.falla(() => lote(f), /Sin permiso/));
    await como(u.otro, () => t.falla(() => lote(f), /Sin permiso/));
  });
}
