// Traé un amigo (etapa 15 · C8): beneficio al primer pago del amigo (días o cupón), una sola vez; promos con desde/hasta.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, plan, sedeId, ref, amigo, amigo2, ref2;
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
const llave = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'trae_amigo',$2,now(),now()) on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [gym ?? t.g, si]);
async function nuevoSocio(nombre, conCobertura) {
  const id = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,$2,'Prueba','+54387' || floor(random()*9000000+1000000)::int) returning id`, [t.g, nombre]))[0].id;
  const sid = (await t.q(`insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) values ($1,$2,$3, now() - interval '5 days') returning id`, [t.g, id, plan]))[0].id;
  if (conCobertura) await t.q(`insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, ancla_dia, motivo) values ($1,$2,$3, now() - interval '5 days', now() + interval '10 days', 'traspaso', 1, 'prueba')`, [t.g, sid, id]);
  return id;
}
const prospecto = (referente, socioId) => t.q(`insert into public.prospectos (gimnasio_id, nombre, telefono, origen, referido_por, socio_id) values ($1,'Amigo','+5438' || floor(random()*90000000+10000000)::int,'referido',$2,$3)`, [t.g, referente, socioId]);
const pagar = (socioId) => t.q(`select privado.cobrar_cuota($1,$2,'transferencia',1,null,$3,now())`, [socioId, sedeId, u.duena.eid]);

before(async () => {
  t = await abrir("prueba-trae-amigo");
  sedeId = t.sede;
  u.duena = await persona("dueno"); u.rec = await persona("recepcion"); u.profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  [{ id: plan }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia','Mensual',1,'continua') returning id`, [t.g]);
  await t.q(`insert into public.precios_plan (gimnasio_id, plan_id, monto, vigente_desde, creado_por) values ($1,$2,10000, now() - interval '30 days', $3)`, [t.g, plan, u.duena.id]);
  ref = await nuevoSocio("Referente", true); amigo = await nuevoSocio("Amigo Uno", false); amigo2 = await nuevoSocio("Amigo Dos", false); ref2 = await nuevoSocio("Referente Dos", true);
  await prospecto(ref, amigo);
});
after(async () => t && t.cerrar());

test("permisos: sin llave, recepción, profe y otro gimnasio no configuran", async () => {
  await llave(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_beneficio_referido($1,'dias',7)`, [t.g]), /./));
  await llave(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_beneficio_referido($1,'dias',7)`, [t.g]), /Sin permiso/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.beneficio_referido($1)`, [t.g]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.beneficio_referido($1)`, [t.g]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.beneficios_referido_socio($1)`, [ref]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_beneficio_referido($1,'dias',45)`, [t.g]), /1 a 31/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_beneficio_referido($1,'porcentaje',150)`, [t.g]), /1 a 100/));
});

test("apagado por defecto: el amigo paga y no pasa nada", async () => {
  await pagar(amigo);
  const r = await como(u.duena.id, async () => (await t.q(`select public.beneficio_referido($1) r`, [t.g]))[0].r);
  assert.equal(r.modo, "apagado"); assert.equal(r.otorgados.length, 0);
});

test("días gratis: lo que pagó antes de prender no cuenta; después sí, una sola vez", async () => {
  await como(u.duena.id, () => t.q(`select public.guardar_beneficio_referido($1,'dias',7)`, [t.g]));
  // Dentro de una transacción el reloj no avanza: se simula que el beneficio se prendió mañana (el pago de arriba queda antes).
  await t.q(`update public.referido_beneficio_config set activado_en = now() + interval '1 day' where gimnasio_id = $1`, [t.g]);
  let r = await como(u.duena.id, async () => (await t.q(`select public.beneficio_referido($1) r`, [t.g]))[0].r);
  assert.equal(r.otorgados.length, 0, "el pago anterior al beneficio no cuenta");
  await prospecto(ref2, amigo2);
  const antes = (await t.q(`select max(hasta) h from public.coberturas where socio_id = $1`, [ref2]))[0].h;
  await pagar(amigo2);
  await t.q(`update public.referido_beneficio_config set activado_en = now() - interval '1 hour' where gimnasio_id = $1`, [t.g]);
  r = await como(u.rec.id, async () => (await t.q(`select public.beneficios_referido_socio($1) r`, [ref2]))[0].r);
  assert.equal(r.length, 1); assert.equal(r[0].tipo, "dias");
  await como(u.rec.id, async () => await t.q(`select public.beneficios_referido_socio($1)`, [ref2]));
  const [{ n }] = await t.q(`select count(*)::int n from public.beneficios_referido where referente_id = $1`, [ref2]);
  assert.equal(n, 1, "una sola vez por amigo");
  const despues = (await t.q(`select max(hasta) h from public.coberturas where socio_id = $1 and anulada_en is null`, [ref2]))[0].h;
  assert.ok(Math.round((new Date(despues) - new Date(antes)) / 86400000) >= 6, "se sumaron unos 7 días");
});

test("porcentaje: genera un cupón de un solo uso que valida", async () => {
  await como(u.duena.id, () => t.q(`select public.guardar_beneficio_referido($1,'porcentaje',20)`, [t.g]));
  const ref3 = await nuevoSocio("Referente Tres", true); const amigo3 = await nuevoSocio("Amigo Tres", false);
  await prospecto(ref3, amigo3); await pagar(amigo3);
  const r = await como(u.rec.id, async () => (await t.q(`select public.beneficios_referido_socio($1) r`, [ref3]))[0].r);
  assert.equal(r[0].tipo, "porcentaje"); assert.match(r[0].cupon, /^AMIGO/);
  const v = await como(u.rec.id, async () => (await t.q(`select public.validar_cupon($1,$2) r`, [t.g, r[0].cupon]))[0].r);
  assert.equal(Number(v.valor), 20);
});

test("promo con desde y hasta: antes de empezar no vale", async () => {
  const futuro = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10), mas = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_promo($1,'VERANO','porcentaje',10,$2,$3)`, [t.g, futuro, mas]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_promo($1,'VERANO','porcentaje',10,$2,$3)`, [t.g, mas, futuro]), /no puede terminar antes/));
  await como(u.duena.id, () => t.q(`select public.guardar_promo($1,'VERANO','porcentaje',10,$2,$3)`, [t.g, futuro, mas]));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.validar_cupon($1,'VERANO')`, [t.g]), /todavía no empezó/));
  const hoy = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  await como(u.duena.id, () => t.q(`select public.guardar_promo($1,'YAYA','porcentaje',10,$2,$3)`, [t.g, hoy, mas]));
  const v = await como(u.rec.id, async () => (await t.q(`select public.validar_cupon($1,'YAYA') r`, [t.g]))[0].r);
  assert.equal(Number(v.valor), 10);
});
