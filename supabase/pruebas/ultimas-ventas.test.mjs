// "Lo último que cobraste" (ultimas_ventas): la dueña ve todo lo de hoy de la sede; la recepción solo lo suyo; el profe y otro gimnasio, nada.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {};
async function persona(rol, nombre) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eid }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [t.g, id, nombre, rol]);
  return { id, eid };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const venta = async (por, cuando = "now()") => (await t.q(`insert into public.ventas (gimnasio_id, sede_id, creado_por, creado_en, origen) values ($1,$2,$3, ${cuando}, 'recepcion') returning id`, [t.g, t.sede, por]))[0].id;
const ultimas = async (usuario) => (await como(usuario, () => t.q(`select public.ultimas_ventas($1) v`, [t.sede])))[0].v.map((x) => x.venta_id);

before(async () => {
  t = await abrir("prueba-ultimas-ventas");
  u.duena = await persona("dueno", "Dueña"); u.ana = await persona("recepcion", "Ana"); u.beto = await persona("recepcion", "Beto"); u.profe = await persona("profe", "Diego");
  u.deAna = await venta(u.ana.eid); u.deBeto = await venta(u.beto.eid); u.vieja = await venta(u.ana.eid, "now() - interval '3 days'");
});
after(async () => t && t.cerrar());

test("la dueña ve las de hoy de todos; la recepción, solo las suyas; lo de otros días no aparece", async () => {
  assert.deepEqual((await ultimas(u.duena.id)).sort(), [u.deAna, u.deBeto].sort());
  assert.deepEqual(await ultimas(u.ana.id), [u.deAna]);
});

test("el profe y la gente de otro gimnasio no pueden", async () => {
  await como(u.profe.id, () => t.falla(() => t.q(`select public.ultimas_ventas($1)`, [t.sede]), /permiso/i));
  const [{ id: ajeno }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`ajeno${Math.random()}@ejemplo.invalid`]);
  await como(ajeno, () => t.falla(() => t.q(`select public.ultimas_ventas($1)`, [t.sede]), /permiso/i));
});
