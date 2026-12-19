// Sueldos 2 (etapa 15 · C12): pagar un sueldo deja un gasto «sueldos» (una vez), con motivo, solo el dueño, sin duplicar, y da recibo.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";
import { randomUUID } from "node:crypto";

let t, u = {}, g2, profe, mes;
async function persona(rol, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eid }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gym ?? t.g, id, rol + " T12", rol]);
  return { id, eid };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const pagar = (uid, monto, motivo, clave, tipo = "pago", gym) => como(uid, () => t.q(`select public.pagar_sueldo($1,$2,$3,$4,'transferencia',$5,null,$6,$7) r`, [gym ?? t.g, profe.eid, mes, monto, motivo, clave, tipo]));

before(async () => {
  t = await abrir("prueba-sueldos-2");
  u.duena = await persona("dueno"); u.enc = await persona("encargado"); u.rec = await persona("recepcion"); profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'sueldos_2',true,now(),now()), ($2,'sueldos_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g, g2]);
  mes = (await t.q(`select date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires')::date::text m`))[0].m;
  await como(u.duena.id, () => t.q(`select public.guardar_regla_profe($1,$2,'fijo',100000,$3)`, [t.g, profe.eid, mes]));
});
after(async () => t && t.cerrar());

test("permisos y datos: solo el dueño, con motivo y clave; otro gimnasio y sin llave dan error", async () => {
  await t.falla(() => pagar(u.enc.id, 1000, "Sueldo", randomUUID()), /Sin permiso/);
  await t.falla(() => pagar(u.rec.id, 1000, "Sueldo", randomUUID()), /Sin permiso/);
  await t.falla(() => pagar(u.duena2.id, 1000, "Sueldo", randomUUID()), /Sin permiso/);
  await t.falla(() => pagar(u.duena.id, 1000, "  ", randomUUID()), /motivo/);
  await t.falla(() => pagar(u.duena.id, 1000, "Sueldo", null), /clave/);
  await t.falla(() => pagar(u.duena.id, 0, "Sueldo", randomUUID()), /monto/);
  assert.equal((await t.q(`select count(*)::int c from public.gastos where gimnasio_id = $1`, [t.g]))[0].c, 0, "nada quedó a medias");
});

test("pagar deja un pago y UN gasto «sueldos»; la misma clave dos veces es uno solo; no se paga de más", async () => {
  const clave = randomUUID();
  const a = (await pagar(u.duena.id, 40000, "Sueldo de la primera quincena", clave))[0].r;
  const b = (await pagar(u.duena.id, 40000, "Sueldo de la primera quincena", clave))[0].r;
  assert.equal(a, b, "la segunda llamada devuelve el mismo pago");
  assert.equal((await t.q(`select count(*)::int c from public.pagos_profe where gimnasio_id = $1 and clave = $2`, [t.g, clave]))[0].c, 1);
  const gs = await t.q(`select categoria, monto::numeric m, detalle from public.gastos where gimnasio_id = $1 and pago_profe_id = $2 and anulado_en is null`, [t.g, a]);
  assert.equal(gs.length, 1); assert.equal(gs[0].categoria, "sueldos"); assert.equal(Number(gs[0].m), 40000); assert.match(gs[0].detalle, /Sueldo: profe T12/);
  // Falta 60.000: pagar 70.000 es de más.
  await t.falla(() => pagar(u.duena.id, 70000, "De más", randomUUID()), /más de lo que falta/);
  assert.equal((await t.q(`select count(*)::int c from public.gastos where gimnasio_id = $1 and categoria = 'sueldos'`, [t.g]))[0].c, 1, "el pago rechazado no dejó gasto");
});

test("un adelanto también es gasto; el recibo sale; anular deshace el pago y el gasto", async () => {
  const adel = (await pagar(u.duena.id, 5000, "Adelanto para el alquiler", randomUUID(), "adelanto"))[0].r;
  assert.equal(Number((await t.q(`select sum(monto) s from public.gastos where gimnasio_id = $1 and categoria = 'sueldos' and anulado_en is null`, [t.g]))[0].s), 45000);
  const rec = (await como(u.duena.id, () => t.q(`select public.recibo_sueldo($1) r`, [adel])))[0].r;
  assert.equal(rec.tipo, "adelanto"); assert.equal(Number(rec.monto), 5000); assert.equal(rec.motivo, "Adelanto para el alquiler"); assert.equal(rec.persona, "profe T12");
  await como(u.enc.id, () => t.falla(() => t.q(`select public.recibo_sueldo($1)`, [adel]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.recibo_sueldo($1)`, [adel]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.anular_sueldo($1, '', null)`, [adel]), /motivo/));
  await como(u.duena.id, () => t.q(`select public.anular_sueldo($1, 'Se cargó dos veces', null)`, [adel]));
  assert.equal(Number((await t.q(`select sum(monto) s from public.gastos where gimnasio_id = $1 and categoria = 'sueldos' and anulado_en is null`, [t.g]))[0].s), 40000);
  assert.equal((await como(u.duena.id, () => t.q(`select public.recibo_sueldo($1) r`, [adel])))[0].r.anulado, true);
});

test("sin la llave no se puede pagar por esta vía", async () => {
  await t.q(`update public.funciones_nuevas_gimnasio set activa = false where gimnasio_id = $1 and clave = 'sueldos_2'`, [t.g]);
  await t.falla(() => pagar(u.duena.id, 1000, "Sueldo", randomUUID()), /no está prendida/);
});
