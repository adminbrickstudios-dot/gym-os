// Planes y precios (etapa 7): duplicar un plan, historial de precios y descuentos por pago adelantado; llave, permisos y dos clubes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, plan, g2, planAjeno;
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eq }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gym ?? t.g, id, nombre, rol]);
  return { id, eq };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'planes_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);

before(async () => {
  t = await abrir("prueba-planes-2");
  u.duena = await persona("dueno", "Dueña"); u.enc = await persona("encargado", "Enc"); u.rec = await persona("recepcion", "Rec");
  [{ id: plan }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, activo, orden, duracion_meses, renovacion, todas_las_sedes, matricula) values ($1,'membresia','Plan Full',true,1,1,'continua',true,5000) returning id`, [t.g]);
  await t.q(`insert into public.precios_plan (gimnasio_id, plan_id, monto, vigente_desde, creado_por) values ($1,$2,20000, now() - interval '60 days', $3)`, [t.g, plan, u.duena.eq]);
  await t.q(`insert into public.precios_plan (gimnasio_id, plan_id, monto, vigente_desde, creado_por) values ($1,$2,25000, now() - interval '10 days', $3)`, [t.g, plan, u.duena.eq]);
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  [{ id: planAjeno }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, activo, orden, duracion_meses, renovacion, todas_las_sedes) values ($1,'membresia','Ajeno',true,1,1,'continua',true) returning id`, [g2]);
});
after(async () => t && t.cerrar());

test("sin la llave no se duplica ni se lee; con la llave, la recepción tampoco", async () => {
  await prender(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.duplicar_plan($1)`, [plan]), /no está prendida|llave|función/i));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.historial_precios_plan($1)`, [plan]), /no está prendida|llave|función/i));
  await prender(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.duplicar_plan($1)`, [plan]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.historial_precios_plan($1)`, [plan]), /./));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_descuento_adelantado($1, 3, 10)`, [plan]), /Sin permiso/));
});

test("dos clubes: ni duplicar, ni leer, ni descontar sobre el plan de otro club", async () => {
  await prender(true);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.duplicar_plan($1)`, [planAjeno]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.historial_precios_plan($1)`, [planAjeno]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_descuento_adelantado($1, 3, 10)`, [planAjeno]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.descuentos_adelantado`), /permission denied/));
});

test("duplicar: queda inactivo, con otro nombre, con el precio vigente y sin tocar el original", async () => {
  await prender(true);
  const [{ n }] = await como(u.enc.id, () => t.q(`select public.duplicar_plan($1) n`, [plan]));
  const [c] = await t.q(`select nombre, activo, matricula::numeric m, visible_en_landing v from public.planes where id = $1`, [n]);
  assert.equal(c.nombre, "Plan Full (copia)"); assert.equal(c.activo, false); assert.equal(Number(c.m), 5000); assert.equal(c.v, false);
  const precios = await t.q(`select monto::numeric m from public.precios_plan where plan_id = $1`, [n]);
  assert.equal(precios.length, 1); assert.equal(Number(precios[0].m), 25000);
  const [{ n: n2 }] = await como(u.duena.id, () => t.q(`select public.duplicar_plan($1) n`, [plan]));
  assert.equal((await t.q(`select nombre from public.planes where id = $1`, [n2]))[0].nombre, "Plan Full (copia 2)");
  assert.equal((await t.q(`select count(*)::int c from public.precios_plan where plan_id = $1`, [plan]))[0].c, 2, "el original no cambió");
});

test("historial de precios: del más nuevo al más viejo, con quién lo cambió", async () => {
  await prender(true);
  const h = (await como(u.enc.id, () => t.q(`select public.historial_precios_plan($1) h`, [plan])))[0].h;
  assert.equal(h.length, 2); assert.equal(Number(h[0].monto), 25000); assert.equal(Number(h[1].monto), 20000); assert.equal(h[0].quien, "Dueña");
});

test("pago adelantado: solo el dueño, solo 3/6/12 y hasta 50%, y en blanco lo saca", async () => {
  await prender(true);
  await como(u.duena.id, () => t.q(`select public.guardar_descuento_adelantado($1, 6, 10)`, [plan]));
  await como(u.duena.id, () => t.q(`select public.guardar_descuento_adelantado($1, 12, 15.5)`, [plan]));
  let d = (await como(u.enc.id, () => t.q(`select public.descuentos_adelantado_plan($1) d`, [plan])))[0].d;
  assert.equal(Number(d["6"]), 10); assert.equal(Number(d["12"]), 15.5);
  await como(u.enc.id, () => t.falla(() => t.q(`select public.guardar_descuento_adelantado($1, 3, 5)`, [plan]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_descuento_adelantado($1, 4, 5)`, [plan]), /3, 6 o 12/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_descuento_adelantado($1, 3, 60)`, [plan]), /50/));
  await como(u.duena.id, () => t.q(`select public.guardar_descuento_adelantado($1, 6, null)`, [plan]));
  d = (await como(u.duena.id, () => t.q(`select public.descuentos_adelantado_plan($1) d`, [plan])))[0].d;
  assert.equal(d["6"], undefined); assert.equal(Number(d["12"]), 15.5);
  const [{ id: pase }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, activo, orden, validez_dias) values ($1,'pase_diario','Pase',true,9,1) returning id`, [t.g]).catch(() => [{ id: null }]);
  if (pase) await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_descuento_adelantado($1, 3, 5)`, [pase]), /membresías/));
});
