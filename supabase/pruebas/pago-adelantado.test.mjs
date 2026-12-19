// Pago adelantado (etapa 15 · C7): 3, 6 o 12 meses con el descuento del plan, cobertura extendida y candado de una sola vez.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, plan, socio, socio2, sedeId;
async function persona(rol, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, rol, rol]);
  return { id };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const llave = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'planes_2',$2,now(),now()) on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [gym ?? t.g, si]);
async function nuevoSocio(gym, planId) {
  const id = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,'S','Prueba','+54387' || floor(random()*9000000+1000000)::int) returning id`, [gym]))[0].id;
  const sid = (await t.q(`insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) values ($1,$2,$3, now() - interval '5 days') returning id`, [gym, id, planId]))[0].id;
  await t.q(`insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, ancla_dia, motivo) values ($1,$2,$3, now() - interval '5 days', now() + interval '25 days', 'pago', 1, 'prueba')`, [gym, sid, id]).catch(() => {});
  return id;
}

before(async () => {
  t = await abrir("prueba-pago-adelantado");
  sedeId = t.sede;
  u.duena = await persona("dueno"); u.rec = await persona("recepcion"); u.profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  [{ id: plan }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia','Mensual',1,'continua') returning id`, [t.g]);
  await t.q(`insert into public.precios_plan (gimnasio_id, plan_id, monto, vigente_desde, creado_por) values ($1,$2,10000, now() - interval '30 days', $3)`, [t.g, plan, u.duena.id]);
  await t.q(`insert into public.descuentos_adelantado (gimnasio_id, plan_id, meses, porcentaje) values ($1,$2,3,10), ($1,$2,12,20)`, [t.g, plan]).catch(async () => {
    await t.q(`insert into public.descuentos_adelantado (gimnasio_id, plan_id, meses, porcentaje, actualizado_por) values ($1,$2,3,10,(select id from public.equipo where gimnasio_id=$1 limit 1)), ($1,$2,12,20,(select id from public.equipo where gimnasio_id=$1 limit 1))`, [t.g, plan]);
  });
  socio = await nuevoSocio(t.g, plan); socio2 = await nuevoSocio(t.g, plan);
});
after(async () => t && t.cerrar());

test("sin llave, sin rol, otro gimnasio y meses inválidos dan error", async () => {
  await llave(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.cobrar_adelantado($1,$2,3,'transferencia')`, [socio, sedeId]), /./));
  await llave(true);
  await como(u.profe.id, () => t.falla(() => t.q(`select public.cobrar_adelantado($1,$2,3,'transferencia')`, [socio, sedeId]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.cobrar_adelantado($1,$2,3,'transferencia')`, [socio, sedeId]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.cobrar_adelantado($1,$2,5,'transferencia')`, [socio, sedeId]), /3, 6 o 12/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.cobrar_adelantado($1,$2,6,'transferencia')`, [socio, sedeId]), /no tiene pago adelantado de 6/));
  const [{ n }] = await t.q(`select count(*)::int n from public.pagos_adelantados`);
  assert.equal(n, 0);
});

test("opciones: lista los meses cargados con su total", async () => {
  const r = await como(u.rec.id, async () => (await t.q(`select public.opciones_adelantado($1,$2,'transferencia') r`, [socio, sedeId]))[0].r);
  assert.equal(r.opciones.length, 2);
  const tres = r.opciones.find((o) => o.meses === 3);
  assert.equal(Number(tres.total), 27000); assert.equal(Number(tres.descuento), 3000);
  assert.equal(r.ya_tiene, false);
});

test("cobra 3 meses con 10%: total, venta y cobertura extendida; el segundo cobro da error", async () => {
  const antes = (await t.q(`select max(hasta) h from public.coberturas where socio_id = $1`, [socio]))[0].h;
  const r = await como(u.rec.id, async () => (await t.q(`select public.cobrar_adelantado($1,$2,3,'transferencia') r`, [socio, sedeId]))[0].r);
  assert.equal(Number(r.total), 27000);
  const despues = (await t.q(`select max(hasta) h from public.coberturas where socio_id = $1 and anulada_en is null`, [socio]))[0].h;
  assert.ok(new Date(despues) - new Date(antes) > 80 * 86400000, "la cobertura se extendió unos 3 meses");
  const [{ monto }] = await t.q(`select sum(monto) monto from public.pagos where venta_id = $1`, [r.venta_id]);
  assert.equal(Number(monto), 27000);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.cobrar_adelantado($1,$2,12,'transferencia')`, [socio, sedeId]), /Ya pagó por adelantado/));
  const [{ n }] = await t.q(`select count(*)::int n from public.pagos_adelantados where socio_id = $1`, [socio]);
  assert.equal(n, 1, "una sola vez");
  const o = await como(u.rec.id, async () => (await t.q(`select public.opciones_adelantado($1,$2,'transferencia') r`, [socio, sedeId]))[0].r);
  assert.equal(o.ya_tiene, true);
});

test("otro socio sin adelanto puede pagar 12 meses; efectivo sin caja da error", async () => {
  await como(u.rec.id, () => t.falla(() => t.q(`select public.cobrar_adelantado($1,$2,12,'efectivo')`, [socio2, sedeId]), /caja abierta/));
  const r = await como(u.duena.id, async () => (await t.q(`select public.cobrar_adelantado($1,$2,12,'transferencia') r`, [socio2, sedeId]))[0].r);
  assert.equal(Number(r.total), 96000);
});
