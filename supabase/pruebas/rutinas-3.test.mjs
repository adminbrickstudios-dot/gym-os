// Rutinas 3 (etapa 15 · C11a): Entrenar — datos del día, progresión sugerida y series idempotentes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";
import { randomUUID } from "node:crypto";

let t, u = {}, g2, socio, socio2, rid, ej;
async function persona(rol, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eid }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gym ?? t.g, id, rol, rol]);
  return { id, eid };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'rutinas_2', $2, now(), now()) on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const usuarioSocio = async () => (await t.q(`insert into auth.users (email) values ($1) returning id`, [`socio${Math.random()}@ejemplo.invalid`]))[0].id;

before(async () => {
  t = await abrir("prueba-rutinas-3");
  u.duena = await persona("dueno");
  const us = await usuarioSocio(), us2 = await usuarioSocio();
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  socio = (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, usuario_id) values ($1,'Ana Test','+54387555' || floor(random()*9000+1000)::int, $2) returning id`, [t.g, us]))[0].id;
  socio2 = (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, usuario_id) values ($1,'Beto Otro','+54387556' || floor(random()*9000+1000)::int, $2) returning id`, [g2, us2]))[0].id;
  u.us = us; u.us2 = us2;
  [{ id: ej }] = await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1,'Press TEST','pecho') returning id`, [t.g]);
  await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1,'Aperturas TEST','pecho')`, [t.g]);
  [{ id: rid }] = await t.q(`insert into public.rutinas (gimnasio_id, nombre, creado_por) values ($1,'Rutina TEST',$2) returning id`, [t.g, u.duena.eid]);
  await t.q(`insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones) values ($1,$2,1,1,$3,3,'8-12')`, [t.g, rid, ej]);
  await t.q(`insert into public.rutinas_socio (gimnasio_id, socio_id, rutina_id, asignada_por) values ($1,$2,$3,$4)`, [t.g, socio, rid, u.duena.eid]);
});
after(async () => t && t.cerrar());

test("permisos: sin llave, otro socio y otro gimnasio dan error", async () => {
  await prender(false);
  await como(u.us, () => t.falla(() => t.q(`select public.entrenar_datos($1)`, [socio]), /./));
  await prender(true);
  await como(u.us2, () => t.falla(() => t.q(`select public.entrenar_datos($1)`, [socio]), /./));
  await como(u.us2, () => t.falla(() => t.q(`select public.entrenar_serie($1,$2,1,$3,1,50,10)`, [socio, randomUUID(), ej]), /./));
});

test("datos del día con alternativas; sin historial no hay sugerencia", async () => {
  const d = await como(u.us, async () => (await t.q(`select public.entrenar_datos($1) r`, [socio]))[0].r);
  assert.equal(d.items.length, 1); assert.equal(d.items[0].sugerido, null);
  assert.equal(d.items[0].alternativas.length, 1); assert.equal(d.items[0].alternativas[0].nombre, "Aperturas TEST");
});

test("series idempotentes: la misma serie dos veces no se duplica; progresión sugerida", async () => {
  const id1 = randomUUID();
  const a = await como(u.us, async () => (await t.q(`select public.entrenar_serie($1,$2,1,$3,1,60,12) r`, [socio, id1, ej]))[0].r);
  const b = await como(u.us, async () => (await t.q(`select public.entrenar_serie($1,$2,1,$3,1,60,12) r`, [socio, id1, ej]))[0].r);
  assert.equal(a, true); assert.equal(b, false);
  assert.equal((await t.q(`select count(*)::int c from public.registros_ejercicio where socio_id = $1`, [socio]))[0].c, 1);
  assert.equal((await t.q(`select count(*)::int c from public.rutina_series_hechas where socio_id = $1`, [socio]))[0].c, 1);
  // El mismo id con otro socio no pisa ni deja ver: error.
  await como(u.us2, () => t.falla(() => t.q(`select public.entrenar_serie($1,$2,1,$3,1,60,12)`, [socio2, id1, ej]), /./));
  const d = await como(u.us, async () => (await t.q(`select public.entrenar_datos($1) r`, [socio]))[0].r);
  assert.equal(Number(d.items[0].sugerido.peso), 62.5, "llegó a 12 repeticiones: sube 2,5 kg");
  assert.equal(d.hechas.length, 1);
  await como(u.us, () => t.falla(() => t.q(`select public.entrenar_serie($1,$2,1,$3,1,null,null)`, [socio, randomUUID(), ej]), /Anotá/));
  await como(u.us, () => t.falla(() => t.q(`select public.entrenar_serie($1,$2,1,$3,1,5000,3)`, [socio, randomUUID(), ej]), /0 a 1000/));
});
