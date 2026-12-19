// Socios (etapa 15): cambio de plan en lote desde el próximo vencimiento, transferir de sede, consentimiento de WhatsApp y contacto de emergencia.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, sede2, sedeB, planA, planB, planOtro, s1, s2, s3, sOtro;
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, nombre, rol]);
  return { id };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const llave = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'socios_2',$2,now(),now()) on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [gym ?? t.g, si]);
const plan = async (gym, nombre) => (await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia',$2,1,'continua') returning id`, [gym, nombre]))[0].id;
async function socio(gym, nombre, planId, diasDeCobertura) {
  const id = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,$2,'Prueba','+54387' || floor(random()*9000000+1000000)::int) returning id`, [gym, nombre]))[0].id;
  if (planId) {
    const sid = (await t.q(`insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) values ($1,$2,$3, now() - interval '20 days') returning id`, [gym, id, planId]))[0].id;
    if (diasDeCobertura != null) await t.q(`insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, ancla_dia, motivo) values ($1,$2,$3, now() - interval '20 days', now() + make_interval(days => $4), 'traspaso', 1, 'prueba')`, [gym, sid, id, diasDeCobertura]);
  }
  return id;
}

before(async () => {
  t = await abrir("prueba-socios-2");
  u.duena = await persona("dueno", "Dueña"); u.enc = await persona("encargado", "Enc"); u.rec = await persona("recepcion", "Rec"); u.profe = await persona("profe", "Profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  [{ id: sede2 }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'Sede del otro') returning id`, [g2]);
  [{ id: sedeB }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'Sede B') returning id`, [t.g]);
  planA = await plan(t.g, "Mensual A"); planB = await plan(t.g, "Mensual B"); planOtro = await plan(g2, "Plan del otro");
  s1 = await socio(t.g, "Uno", planA, 10); s2 = await socio(t.g, "Dos", planA, 5); s3 = await socio(t.g, "Tres", planA, -3); sOtro = await socio(g2, "Ajeno", await plan(g2, "Mensual X"), 10);
});
after(async () => t && t.cerrar());

test("cambio de plan en lote: sin llave o sin rol da error; otro gimnasio no entra", async () => {
  await llave(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.programar_cambio_plan_lote($1,$2,$3)`, [t.g, planB, [s1]]), /./));
  await llave(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.programar_cambio_plan_lote($1,$2,$3)`, [t.g, planB, [s1]]), /Sin permiso/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.programar_cambio_plan_lote($1,$2,$3)`, [t.g, planB, [s1]]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.programar_cambio_plan_lote($1,$2,$3)`, [t.g, planB, [s1]]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.programar_cambio_plan_lote($1,$2,$3)`, [t.g, planB, [sOtro]]), /no es de este gimnasio/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.programar_cambio_plan_lote($1,$2,$3)`, [t.g, planOtro, [s1]]), /no es de este gimnasio/));
  const [{ n }] = await t.q(`select count(*)::int n from public.cambios_plan_programados`);
  assert.equal(n, 0, "los intentos fallidos no dejan nada");
});

test("el plan nuevo empieza en el próximo vencimiento y no cobra ni devuelve nada", async () => {
  await llave(true);
  const antesV = (await t.q(`select count(*)::int n from public.ventas`))[0].n;
  const r = await como(u.enc.id, async () => (await t.q(`select public.programar_cambio_plan_lote($1,$2,$3) r`, [t.g, planB, [s1, s2, s3, s1]]))[0].r);
  assert.equal(r.programados, 2, "el vencido se salta");
  assert.equal(r.saltados.length, 1); assert.match(r.saltados[0].motivo, /venció/);
  // todavía no pasó el vencimiento: sigue en el plan viejo
  const hoy = await como(u.duena.id, async () => (await t.q(`select public.cambios_plan_programados_gimnasio($1) r`, [t.g]))[0].r);
  assert.equal(hoy.length, 2);
  assert.equal((await t.q(`select plan_id from public.suscripciones where socio_id = $1 and baja_en is null`, [s1]))[0].plan_id, planA);
  // pasa el vencimiento de s2: se aplica solo, sin tocar a s1
  await t.q(`update public.cambios_plan_programados set aplicar_desde = now() - interval '1 hour' where socio_id = $1`, [s2]);
  await como(u.duena.id, () => t.q(`select public.cambios_plan_programados_gimnasio($1)`, [t.g]));
  assert.equal((await t.q(`select plan_id from public.suscripciones where socio_id = $1 and baja_en is null`, [s2]))[0].plan_id, planB);
  assert.equal((await t.q(`select plan_id from public.suscripciones where socio_id = $1 and baja_en is null`, [s1]))[0].plan_id, planA);
  assert.equal((await t.q(`select count(*)::int n from public.ventas`))[0].n, antesV, "no cobra ni devuelve nada");
  const [{ n }] = await t.q(`select count(*)::int n from public.cambios_plan_programados where aplicado_en is not null`);
  assert.equal(n, 1);
});

test("carrera: dos programaciones a la vez dejan un solo cambio pendiente por socio", async () => {
  await llave(true);
  const planC = await plan(t.g, "Mensual C");
  const s4 = await socio(t.g, "Cuatro", planA, 15);
  const intento = (plan_) => como(u.duena.id, () => t.q(`select public.programar_cambio_plan_lote($1,$2,$3)`, [t.g, plan_, [s4]]).then(() => "ok", (e) => String(e.message)));
  // Dos conexiones en paralelo comparten el rol: se serializan en el cliente, y el índice parcial garantiza uno solo igual.
  await Promise.all([intento(planB), intento(planC)]);
  const [{ n }] = await t.q(`select count(*)::int n from public.cambios_plan_programados where socio_id = $1 and aplicado_en is null and anulado_en is null`, [s4]);
  assert.equal(n, 1);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.anular_cambio_plan_programado($1,$2)`, [t.g, (u.fake = "00000000-0000-0000-0000-000000000000")]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.anular_cambio_plan_programado($1,$2)`, [t.g, "00000000-0000-0000-0000-000000000000"]), /ya no está pendiente/));
});

test("transferir de sede: lo hace dueño o encargado, queda quién y cuándo, y el vencimiento viaja", async () => {
  await llave(true);
  const antes = (await t.q(`select cubierto_hasta from public.socios where id = $1`, [s1]))[0].cubierto_hasta;
  await como(u.rec.id, () => t.falla(() => t.q(`select public.transferir_sede_socio($1,$2,'x')`, [s1, sedeB]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.transferir_sede_socio($1,$2,'x')`, [s1, sedeB]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.transferir_sede_socio($1,$2,'x')`, [s1, sede2]), /sede no es de este gimnasio/));
  await como(u.duena.id, () => t.q(`select public.transferir_sede_socio($1,$2,'se mudó')`, [s1, sedeB]));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.transferir_sede_socio($1,$2,'otra vez')`, [s1, sedeB]), /Ya está en esa sede/));
  const h = await como(u.rec.id, async () => (await t.q(`select public.historial_sede_socio($1) r`, [s1]))[0].r);
  assert.equal(h.sede, "Sede B"); assert.equal(h.movimientos.length, 1); assert.equal(h.movimientos[0].por, "Dueña"); assert.equal(h.movimientos[0].motivo, "se mudó");
  assert.equal((await t.q(`select cubierto_hasta from public.socios where id = $1`, [s1]))[0].cubierto_hasta?.toString(), antes?.toString(), "el vencimiento no cambia");
  assert.equal((await t.q(`select count(*)::int n from public.suscripciones where socio_id = $1 and baja_en is null`, [s1]))[0].n, 1, "la membresía sigue");
  await como(u.profe.id, () => t.falla(() => t.q(`select public.historial_sede_socio($1)`, [s1]), /Sin permiso/));
});

test("consentimiento de WhatsApp con fecha y contacto de emergencia para todo el equipo; otro gimnasio no ve", async () => {
  await llave(true);
  await t.q(`update public.socios set contacto_emergencia_nombre = 'Marta', contacto_emergencia_telefono = '+543874000000' where id = $1`, [s1]);
  for (const k of ["duena", "enc", "rec", "profe"]) {
    const c = await como(u[k].id, async () => (await t.q(`select public.contacto_emergencia_socio($1) r`, [s1]))[0].r);
    assert.equal(c.nombre, "Marta"); assert.equal(c.hay, true);
  }
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.contacto_emergencia_socio($1)`, [s1]), /Sin permiso/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.registrar_consentimiento_whatsapp($1, true)`, [s1]), /Sin permiso/));
  await como(u.rec.id, () => t.q(`select public.registrar_consentimiento_whatsapp($1, true)`, [s1]));
  assert.ok((await t.q(`select whatsapp_acepta_en from public.socios where id = $1`, [s1]))[0].whatsapp_acepta_en, "queda la fecha");
  await como(u.rec.id, () => t.q(`select public.registrar_consentimiento_whatsapp($1, false)`, [s1]));
  assert.equal((await t.q(`select whatsapp_acepta_en from public.socios where id = $1`, [s1]))[0].whatsapp_acepta_en, null);
  await llave(false);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.contacto_emergencia_socio($1)`, [s1]), /./));
});
