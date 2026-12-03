// Vuelta grande · ítem 12 · Sueldos para todo el equipo: fijo por mes, comisión (% de lo que cobró esa persona), ninguna; adelantos con
// fecha que cuentan como pagado; saldo (puede quedar negativo) y pendiente (≥ 0) calculados en la base; contacto; permisos en negativo.
// Caracterización: por clase sigue sumando como antes (liquidacion-profes.test.mjs lo fija en detalle).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, eq = {}, mes, otroDueno;
async function crear(g, rol, nombre) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ e }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id as e`, [g, id, nombre, rol]);
  return [id, e];
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const fila = async (persona) => como(u.Sofia, async () => (await t.q(`select public.sueldo_persona($1, $2, $3::date) r`, [t.g, persona, mes]))[0].r);

before(async () => {
  t = await abrir("prueba-sueldos");
  [{ m: mes }] = await t.q(`select to_char(date_trunc('month', now()), 'YYYY-MM-DD') as m`);
  for (const [rol, nombre] of [["dueno", "Sofia"], ["encargado", "Enzo"], ["recepcion", "Rita"], ["profe", "Pablo"]]) {
    [u[nombre], eq[nombre]] = await crear(t.g, rol, nombre);
  }
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-sueldos-otro', 'Otro') returning id`);
  [otroDueno] = await crear(g2, "dueno", "Otra");
});
after(async () => t && t.cerrar());

test("fijo por mes: suma el monto entero; un adelanto cuenta como pagado; el saldo baja", async () => {
  await como(u.Sofia, () => t.q(`select public.guardar_regla_profe($1, $2, 'fijo', 300000, date_trunc('month', now())::date)`, [t.g, eq.Rita]));
  let f = await fila(eq.Rita);
  assert.equal(Number(f.liquidacion.total), 300000);
  assert.equal(Number(f.liquidacion.saldo), 300000);
  await como(u.Sofia, () => t.q(`select public.adelanto_equipo($1, $2, $3::date, 50000, 'transferencia', 'para el alquiler')`, [t.g, eq.Rita, mes]));
  f = await fila(eq.Rita);
  assert.equal(Number(f.liquidacion.adelantos), 50000);
  assert.equal(Number(f.liquidacion.pendiente), 250000);
  assert.equal(f.pagos[0].tipo, "adelanto");
});

test("adelanto de más: el saldo queda negativo y el pendiente en cero", async () => {
  await como(u.Sofia, () => t.q(`select public.guardar_regla_profe($1, $2, 'fijo', 10000, date_trunc('month', now())::date)`, [t.g, eq.Enzo]));
  await como(u.Sofia, () => t.q(`select public.adelanto_equipo($1, $2, $3::date, 15000, 'otro')`, [t.g, eq.Enzo, mes]));
  const f = await fila(eq.Enzo);
  assert.equal(Number(f.liquidacion.saldo), -5000);
  assert.equal(Number(f.liquidacion.pendiente), 0);
});

test("comisión: % de lo que cobró esa persona en el mes (aprobado, venta no anulada); más de 100 % no", async () => {
  await como(u.Sofia, () => t.falla(() => t.q(`select public.guardar_regla_profe($1, $2, 'comision', 150)`, [t.g, eq.Pablo]), /porcentaje/));
  await como(u.Sofia, () => t.q(`select public.guardar_regla_profe($1, $2, 'comision', 10, date_trunc('month', now())::date)`, [t.g, eq.Pablo]));
  const socio = t.ctx.socios.al_dia;
  const [{ v }] = await t.q(`insert into public.ventas (gimnasio_id, sede_id, socio_id, estado, origen, confirmada_en, creado_por) values ($1,$4,$2,'confirmada','recepcion',now(),$3) returning id v`, [t.g, socio, eq.Pablo, t.sede]);
  await t.q(`insert into public.pagos (gimnasio_id, venta_id, medio, monto, estado, aprobado_en, aprobado_por, creado_por) values ($1,$2,'transferencia',20000,'aprobado',now(),$3,$3)`, [t.g, v, eq.Pablo]);
  const f = await fila(eq.Pablo);
  assert.equal(Number(f.liquidacion.comision_base), 20000);
  assert.equal(Number(f.liquidacion.total), 2000);
});

test("ninguna: no suma aunque dé clases", async () => {
  await como(u.Sofia, () => t.q(`select public.guardar_regla_profe($1, $2, 'ninguna', 0, (date_trunc('month', now()) + interval '1 day')::date)`, [t.g, eq.Pablo]));
  const f = await fila(eq.Pablo);
  assert.equal(f.reglas[0].modo, "ninguna");
});

test("contacto: se guarda normalizado; mal escrito, error; vacío, sin dato", async () => {
  const r = await como(u.Sofia, async () => (await t.q(`select public.guardar_contacto_equipo($1, $2, '+54 9 000 555-1234', 'Rita@Ejemplo.invalid') r`, [t.g, eq.Rita]))[0].r);
  assert.equal(r.telefono, "+5490005551234");
  assert.equal(r.email, "rita@ejemplo.invalid");
  await como(u.Sofia, () => t.falla(() => t.q(`select public.guardar_contacto_equipo($1, $2, '12', null)`, [t.g, eq.Rita]), /teléfono/));
  await como(u.Sofia, () => t.falla(() => t.q(`select public.guardar_contacto_equipo($1, $2, null, 'no-es-mail')`, [t.g, eq.Rita]), /mail/));
  const f = await fila(eq.Rita);
  assert.equal(f.telefono, "+5490005551234");
  assert.equal(f.tiene_pin, false);
});

test("permisos en negativo: encargado (sin permiso de ver), recepción, profe y otro gimnasio dan error", async () => {
  for (const [usuario, patron] of [[u.Enzo, /permiso|dueño|liquidaci/i], [u.Rita, /permiso|rol/i], [u.Pablo, /permiso|rol/i], [otroDueno, /permiso|equipo|gimnasio/i]]) {
    await como(usuario, () => t.falla(() => t.q(`select public.sueldo_persona($1, $2, $3::date)`, [t.g, eq.Rita, mes]), patron));
    await como(usuario, () => t.falla(() => t.q(`select public.adelanto_equipo($1, $2, $3::date, 100, 'otro')`, [t.g, eq.Rita, mes]), patron));
    await como(usuario, () => t.falla(() => t.q(`select public.guardar_contacto_equipo($1, $2, null, null)`, [t.g, eq.Rita]), patron));
  }
});
