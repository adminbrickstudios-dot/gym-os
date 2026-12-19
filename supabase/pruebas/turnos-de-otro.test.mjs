// Caja nueva · D: abrir el cajón sin venta, reabrir una caja cerrada y cerrar el turno de otro (solo con caja_2; dueño y encargado).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, caja, turno;
async function persona(rol, nombre) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [t.g, id, nombre, rol]);
  return { id };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } catch (e) { throw e; } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const prender = (si) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'caja_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [t.g, si]);

before(async () => {
  t = await abrir("prueba-turnos-de-otro");
  u.duena = await persona("dueno", "Dueña"); u.ana = await persona("recepcion", "Ana"); u.bea = await persona("recepcion", "Bea");
  [{ id: caja }] = await t.q(`select id from public.cajas where gimnasio_id = $1 and sede_id = $2 limit 1`, [t.g, t.sede]);
  await prender(true);
  [{ id: turno }] = await como(u.ana.id, () => t.q(`select public.abrir_caja($1, 100) id`, [caja]));
});
after(async () => t && t.cerrar());

test("abrir el cajón sin venta pide motivo y queda a nombre de quien lo hizo", async () => {
  await como(u.ana.id, () => t.falla(() => t.q(`select public.abrir_cajon($1, '  ')`, [turno]), /Escribí para qué/));
  await como(u.ana.id, () => t.q(`select public.abrir_cajon($1, 'Dar vuelto de un billete grande')`, [turno]));
  const [{ v }] = await como(u.duena.id, () => t.q(`select public.aperturas_cajon($1) v`, [turno]));
  assert.deepEqual(v.map((x) => [x.motivo, x.quien]), [["Dar vuelto de un billete grande", "Ana"]]);
  const [{ id: otro }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`ajeno${Math.random()}@ejemplo.invalid`]);
  await como(otro, () => t.falla(() => t.q(`select public.abrir_cajon($1, 'x')`, [turno]), /permiso/i));
});

test("el turno de otra persona lo cierra solo el dueño o el encargado", async () => {
  await como(u.bea.id, () => t.falla(() => t.q(`select public.cerrar_caja($1, 100)`, [turno]), /dueño o el encargado/));
  await como(u.duena.id, () => t.q(`select public.cerrar_caja($1, 100, 'cierra la dueña')`, [turno]));
});

test("reabrir: solo dueño o encargado, con motivo, una vez; deja constancia y vuelve a estar abierta", async () => {
  await como(u.ana.id, () => t.falla(() => t.q(`select public.reabrir_caja($1, 'me equivoqué')`, [turno]), /permiso/i));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.reabrir_caja($1, '')`, [turno]), /Escribí por qué/));
  await como(u.duena.id, () => t.q(`select public.reabrir_caja($1, 'faltó cargar un gasto')`, [turno]));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.reabrir_caja($1, 'otra vez')`, [turno]), /ya está abierta/));
  const [fila] = await t.q(`select contado_antes::numeric c, motivo from public.reaperturas_caja where turno_caja_id = $1`, [turno]);
  assert.deepEqual([Number(fila.c), fila.motivo], [100, "faltó cargar un gasto"]);
  const [{ cerrado_en }] = await t.q(`select cerrado_en from public.turnos_caja where id = $1`, [turno]);
  assert.equal(cerrado_en, null);
  await como(u.ana.id, () => t.q(`select public.cerrar_caja($1, 100)`, [turno]));
});

test("el motivo de la diferencia lo anota quien cerró", async () => {
  await como(u.ana.id, () => t.q(`select public.anotar_motivo_cierre($1, 'faltó un billete de 100')`, [turno]));
  await como(u.bea.id, () => t.falla(() => t.q(`select public.anotar_motivo_cierre($1, 'x')`, [turno]), /Solo quien cerró/));
  const [{ nota }] = await t.q(`select nota from public.turnos_caja where id = $1`, [turno]);
  assert.match(nota, /faltó un billete/);
});

test("sin la llave caja_2 nada de esto se puede hacer, y cerrar el de otro sigue como antes", async () => {
  await prender(false);
  const [{ id: nuevo }] = await como(u.ana.id, () => t.q(`select public.abrir_caja($1, 50) id`, [caja]));
  await como(u.ana.id, () => t.falla(() => t.q(`select public.abrir_cajon($1, 'x')`, [nuevo]), /./));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.reabrir_caja($1, 'x')`, [turno]), /./));
  await como(u.bea.id, () => t.q(`select public.cerrar_caja($1, 50)`, [nuevo]));
});
