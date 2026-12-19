// Resultado (etapa 11): historia mes a mes, mismo mes del año pasado, proyección e indicadores; solo la dueña, llave, dos clubes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, venta, base;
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
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'resultado_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const pago = (cuando, monto) => t.q(`insert into public.pagos (gimnasio_id, venta_id, medio, monto, estado, aprobado_en) values ($1,$2,'transferencia',$3,'aprobado',$4)`, [t.g, venta, monto, cuando]);
const historia = (usuario, gym, n = 12) => como(usuario, async () => (await t.q(`select public.resultado_historia($1, $2) r`, [gym ?? t.g, n]))[0].r);

before(async () => {
  t = await abrir("prueba-resultado-2");
  u.duena = await persona("dueno", "Dueña"); u.enc = await persona("encargado", "Enc"); u.rec = await persona("recepcion", "Rec");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  [{ id: venta }] = await t.q(`insert into public.ventas (gimnasio_id, sede_id, estado, origen, creado_por, confirmada_en) values ($1,$2,'confirmada','recepcion',$3, now()) returning id`, [t.g, t.sede, u.duena.eq]);
  await prender(true); base = await historia(u.duena.id, t.g, 3);   // lo que ya había de la siembra
  // Este mes: 1.000 y 3.000. El mes pasado: 5.000. El mismo mes del año pasado: 7.000.
  const ahora = (await t.q(`select now() d`))[0].d; await pago(ahora, 1000); await pago(ahora, 3000);
  await pago(await t.q(`select (date_trunc('month', now()) - interval '10 days') d`).then((r) => r[0].d), 5000);
  await pago(await t.q(`select (date_trunc('month', now()) - interval '1 year' + interval '5 days') d`).then((r) => r[0].d), 7000);
  // Gastos: único del mes pasado 2.000 y un fijo de 500 desde el mes pasado (sigue vigente).
  await t.q(`insert into public.gastos (gimnasio_id, mes, categoria, monto, creado_por, fecha) values ($1, (date_trunc('month', now()) - interval '1 month')::date, 'otros', 2000, $2, current_date)`, [t.g, u.duena.eq]);
  await t.q(`insert into public.gastos_fijos (gimnasio_id, categoria, monto, desde, creado_por) values ($1, 'servicios', 500, (date_trunc('month', now()) - interval '1 month')::date, $2)`, [t.g, u.duena.eq]);
  await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, creado_en, dado_de_baja_en, motivo_baja) values ($1,'Baja Test','+54387555' || floor(random()*9000+1000)::int, now() - interval '90 days', now(), 'otro')`, [t.g]);
});
after(async () => t && t.cerrar());

test("sin la llave nada funciona; solo la dueña lo ve", async () => {
  await prender(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.resultado_historia($1, 6)`, [t.g]), /no está prendida/));
  await prender(true);
  for (const x of [u.enc, u.rec]) await como(x.id, () => t.falla(() => t.q(`select public.resultado_historia($1, 6)`, [t.g]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.resultado_historia($1, 6)`, [t.g]), /Sin permiso/));
});

test("historia: entró, salió y te quedó mes a mes; ticket, bajas y comparación con el año pasado", async () => {
  await prender(true);
  const r = await historia(u.duena.id, t.g, 3);
  assert.equal(r.meses.length, 3);
  const [, pasado, actual] = r.meses; const [, pasado0, actual0] = base.meses;
  const dif = (x, y, k) => Number(x[k]) - Number(y[k]);
  assert.equal(dif(actual, actual0, "entro"), 4000); assert.equal(dif(actual, actual0, "salio"), 500); assert.equal(dif(actual, actual0, "quedo"), 3500);
  assert.equal(dif(actual, actual0, "pagos"), 2);
  assert.equal(Number(actual.ticket), Math.round(Number(actual.entro) / Number(actual.pagos) * 100) / 100, "el ticket es lo cobrado sobre los pagos");
  assert.equal(dif(pasado, pasado0, "entro"), 5000); assert.equal(dif(pasado, pasado0, "salio"), 2500); assert.equal(dif(pasado, pasado0, "quedo"), 2500);
  assert.equal(dif(actual, actual0, "bajas"), 1); assert.ok(Number(actual.pct_bajas) > 0, "el % de bajas sale de los socios que había al inicio");
  assert.equal(Number(r.mismo_mes_anio_pasado.entro) - Number(base.mismo_mes_anio_pasado.entro), 7000); assert.equal(r.mismo_mes_anio_pasado.hay_datos, true);
  assert.equal(Number(r.proyeccion.entro_hasta_hoy), Number(actual.entro)); assert.equal(Number(r.proyeccion.salio), Number(actual.salio));
  // El mes sin movimientos no inventa nada: ticket y % quedan vacíos.
  const largo = await historia(u.duena.id, t.g, 12);
  const vacio = largo.meses.find((m) => Number(m.pagos) === 0);
  if (vacio) assert.equal(vacio.ticket, null);
  assert.equal(largo.meses.length, 12);
});

test("dos clubes: el otro club ve lo suyo, en cero, y nada del primero", async () => {
  await prender(true, g2);
  const r = await historia(u.duena2.id, g2, 3);
  assert.ok(r.meses.every((m) => Number(m.entro) === 0 && Number(m.salio) === 0 && Number(m.pagos) === 0));
  assert.equal(r.mismo_mes_anio_pasado.hay_datos, false);
  assert.equal(r.proyeccion.entro_proyectado, null);
});
