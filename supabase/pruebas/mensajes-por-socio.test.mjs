// Vuelta grande · ítem 10 · Mensajes agrupados por socio: una fila por socio (estado del hilo más nuevo, "sin responder" si alguno
// espera), la conversación entera con el teléfono para WhatsApp, y los permisos en negativo (otro gimnasio, profe, recepción sin permiso:
// error, nunca una lista vacía). Caracterización: bandeja_mensajes sigue dando un hilo por fila.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, lucia, bruno, otroG, otroDueno;
async function persona(g, rol, nombre) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [g, id, nombre, rol]);
  return id;
}
async function socio(nombre, tel) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  const [{ id: sid }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id, telefono) values ($1,$2,'Charla',$3,$4) returning id`, [t.g, nombre, id, tel]);
  return { usuario: id, id: sid };
}
// Como el usuario, SIN revertir lo que escribe (t.comoUsuario revierte todo al salir).
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const uno = async (usuario, sql, args) => como(usuario, async () => (await t.q(`select ${sql} as r`, args))[0].r);

before(async () => {
  t = await abrir("prueba-mensajes-socio");
  u.dueno = await persona(t.g, "dueno", "Sofía");
  u.recepcion = await persona(t.g, "recepcion", "Ana");
  u.profe = await persona(t.g, "profe", "Diego");
  lucia = await socio("Lucía", "+5490001112233");
  bruno = await socio("Bruno", null);
  [{ id: otroG }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-mensajes-otro', 'Otro') returning id`);
  otroDueno = await persona(otroG, "dueno", "Otra dueña");
  // Lucía: dos hilos (uno resuelto viejo, uno nuevo sin responder). Bruno: uno contestado por el gimnasio.
  const viejo = await uno(lucia.usuario, `public.escribir_al_gimnasio($1, 'consulta', '¿Abren el feriado?')`, [lucia.id]);
  await uno(u.dueno, `public.responder_mensaje($1, 'Sí, de 9 a 13')`, [viejo.hilo_id]);
  await uno(u.dueno, `public.cambiar_estado_hilo($1, 'resuelto')`, [viejo.hilo_id]);
  await t.q(`update public.hilos_socio set ultimo_en = now() - interval '2 days' where id = $1`, [viejo.hilo_id]);
  // En una transacción now() es el mismo para todo: se separan las horas para que el orden sea el de la vida real.
  await t.q(`update public.mensajes_socio set creado_en = now() - interval '2 days' + case autor when 'socio' then interval '0' else interval '1 minute' end where hilo_id = $1`, [viejo.hilo_id]);
  await uno(lucia.usuario, `public.escribir_al_gimnasio($1, 'objeto_perdido', 'Dejé una botella')`, [lucia.id]);
  const b = await uno(bruno.usuario, `public.escribir_al_gimnasio($1, 'queja', 'Hace calor')`, [bruno.id]);
  await uno(u.dueno, `public.responder_mensaje($1, 'Prendemos el aire')`, [b.hilo_id]);
});
after(async () => t && t.cerrar());

test("caracterización: bandeja_mensajes sigue dando un hilo por fila", async () => {
  const r = await uno(u.dueno, `public.bandeja_mensajes($1, null)`, [t.g]);
  assert.equal(r.items.length, 3);
});

test("una fila por socio, la que espera respuesta arriba, con el estado del hilo más nuevo", async () => {
  const r = await uno(u.dueno, `public.bandeja_por_socio($1, null)`, [t.g]);
  assert.equal(r.items.length, 2);
  assert.equal(r.items[0].socio_id, lucia.id);
  assert.equal(r.items[0].hilos, 2);
  assert.equal(r.items[0].sin_responder, true);
  assert.equal(r.items[0].estado, "nuevo");
  assert.equal(r.items[0].extracto, "Dejé una botella");
  assert.equal(r.items[1].sin_responder, false);
  assert.equal(r.conteos.sin_responder, 1);
  assert.equal(r.conteos.abiertos, 2);
  const abiertos = await uno(u.dueno, `public.bandeja_por_socio($1, 'abiertos')`, [t.g]);
  assert.equal(abiertos.total, 2);
  const resueltos = await uno(u.dueno, `public.bandeja_por_socio($1, 'resuelto')`, [t.g]);
  assert.deepEqual(resueltos.items.map((x) => x.socio_id), [lucia.id]);
});

test("la conversación entera del socio, en orden, con el teléfono y el hilo donde se contesta", async () => {
  const c = await uno(u.dueno, `public.conversacion_socio($1, $2)`, [t.g, lucia.id]);
  assert.equal(c.telefono, "+5490001112233");
  assert.equal(c.hilos.length, 2);
  assert.equal(c.mensajes.length, 3);
  assert.deepEqual(c.mensajes.map((m) => m.autor), ["socio", "equipo", "socio"]);
  assert.equal(c.estado, "nuevo", "se contesta en el abierto, no en el resuelto");
});

test("permisos en negativo: otro gimnasio, profe y recepción sin permiso dan error; socio ajeno o sin mensajes, error", async () => {
  for (const [quien, patron] of [[otroDueno, /permiso|equipo|gimnasio/i], [u.profe, /permiso|rol|acceso/i], [u.recepcion, /acceso a los mensajes/]]) {
    await como(quien, () => t.falla(() => t.q(`select public.bandeja_por_socio($1, null)`, [t.g]), patron));
    await como(quien, () => t.falla(() => t.q(`select public.conversacion_socio($1, $2)`, [t.g, lucia.id]), patron));
  }
  const [{ id: ajeno }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido) values ($1, 'Ajeno', 'Otro') returning id`, [otroG]);
  await como(u.dueno, () => t.falla(() => t.q(`select public.conversacion_socio($1, $2)`, [t.g, ajeno]), /Sin permiso/));
  const [{ id: callado }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido) values ($1, 'Callado', 'Charla') returning id`, [t.g]);
  await como(u.dueno, () => t.falla(() => t.q(`select public.conversacion_socio($1, $2)`, [t.g, callado]), /no escribió/));
});

test("la recepción con permiso los ve", async () => {
  await t.q(`insert into public.config_mensajes (gimnasio_id, recepcion_ve) values ($1, true) on conflict (gimnasio_id) do update set recepcion_ve = true`, [t.g]);
  const r = await uno(u.recepcion, `public.bandeja_por_socio($1, 'abiertos')`, [t.g]);
  assert.equal(r.items.length, 2);
});

test("en un viaje: lote_lecturas trae la bandeja y la conversación", async () => {
  const r = await uno(u.dueno, `public.lote_lecturas($1::jsonb)`, [JSON.stringify([
    { f: "bandeja_por_socio", a: { p_gimnasio_id: t.g, p_estado: "abiertos", p_limite: 100, p_desde: 0 } },
    { f: "conversacion_socio", a: { p_gimnasio_id: t.g, p_socio_id: lucia.id } },
  ])]);
  assert.equal(JSON.stringify(r).includes("Dejé una botella"), true);
});
