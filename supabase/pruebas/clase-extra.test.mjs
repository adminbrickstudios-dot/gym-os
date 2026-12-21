// Clase extra (etapa 17): dueño y encargado crean una clase suelta (sin horario de grilla); recepción, profe y un usuario ajeno reciben error; las validaciones avisan.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, act;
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
before(async () => {
  t = await abrir("prueba-clase-extra");
  u.dueno = await persona("dueno", "Dani"); u.rec = await persona("recepcion", "Ana"); u.profe = await persona("profe", "Diego");
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`ajeno${Math.random()}@ejemplo.invalid`]);
  u.ajeno = id;
  [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1, 'Sábado especial') returning id`, [t.g]);
});
after(async () => t && t.cerrar());

const crear = (n = {}) => t.q(`select public.crear_clase_extra($1, $2, now() + interval '2 days', $3, $4, null) as id`, [n.sede ?? t.sede, n.act ?? act, n.dur ?? 60, n.cupo ?? 12]);

test("el dueño crea la clase suelta y queda sin horario de grilla", async () => {
  const [{ id }] = await como(u.dueno.id, () => crear());
  const [c] = await t.q(`select horario_id, cupo, extract(epoch from fin - inicio)::int as dur, cancelada_en from public.clases where id = $1`, [id]);
  assert.equal(c.horario_id, null); assert.equal(c.cupo, 12); assert.equal(c.cancelada_en, null);
  assert.equal(c.dur, 3600);
});
test("recepción, profe y alguien de afuera reciben error, nunca una lista vacía", async () => {
  await como(u.rec.id, () => t.falla(() => crear(), /permiso/i));
  await como(u.profe.id, () => t.falla(() => crear(), /permiso/i));
  await como(u.ajeno, () => t.falla(() => crear(), /permiso/i));
});
test("avisa cuando los datos no sirven", async () => {
  await como(u.dueno.id, () => t.falla(() => crear({ dur: 5 }), /duración/i));
  await como(u.dueno.id, () => t.falla(() => crear({ cupo: 0 }), /cupo/i));
  await como(u.dueno.id, () => t.falla(() => crear({ act: "00000000-0000-0000-0000-000000000000" }), /actividad/i));
  await como(u.dueno.id, () => t.falla(() => t.q(`select public.crear_clase_extra($1, $2, now() - interval '3 days', 60, null, null)`, [t.sede, act]), /desde ahora/i));
});
