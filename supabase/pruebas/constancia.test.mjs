// Vuelta grande · ítem 18 · Constancia: la meta propia del socio manda sobre la del gimnasio; "Primera semana" y "Cumpleaños en el gimnasio"
// en las insignias; logros de hoy (50 visitas, cumple) para la recepción; el ranking apagado da error y prendido muestra nombre e inicial.
// Permisos en negativo: profe y otro gimnasio no ven los logros de hoy; un socio no cambia la meta de otro.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uDueno, uProfe, uRec, otroDueno, socio, uSocio, otroSocio;
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const uno = async (u, sql, a) => como(u, async () => (await t.q(`select ${sql} as r`, a))[0].r);
before(async () => {
  t = await abrir("prueba-constancia");
  const crear = async (g, rol) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [g, u, rol, rol]);
    return u;
  };
  uDueno = await crear(t.g, "dueno"); uProfe = await crear(t.g, "profe"); uRec = await crear(t.g, "recepcion");
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-constancia-otro', 'Otro') returning id`);
  otroDueno = await crear(g2, "dueno");
  [{ id: uSocio }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`socio${Math.random()}@ejemplo.invalid`]);
  // Cumple hoy (hora del gimnasio) y 50 días con entrada: el último, hoy.
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id, fecha_nacimiento)
    values ($1, 'Luz', 'Constante', $2, (privado.dia_local(now(), 'America/Argentina/Buenos_Aires') - interval '30 years')::date) returning id`, [t.g, uSocio]);
  await t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, resultado, via_acceso, color, motivo, texto)
             select $1, $2, $3, now() - (d || ' days')::interval, 'entro', 'recepcion', 'verde', 'al_dia', 'Al día' from generate_series(0, 49) d`, [t.g, t.sede, socio]);
  [{ id: otroSocio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido) values ($1, 'Otro', 'Socio') returning id`, [t.g]);
});
after(async () => t && t.cerrar());

test("meta propia: manda sobre la del gimnasio; fuera de 1 a 31, error; un socio no cambia la de otro", async () => {
  const r = await uno(uSocio, `public.guardar_meta_socio($1, 8)`, [socio]);
  assert.equal(r.meta, 8);
  const p = await uno(uSocio, `public.progreso_inicio($1)`, [socio]);
  assert.equal(p.meta_mes, 8);
  await como(uSocio, () => t.falla(() => t.q(`select public.guardar_meta_socio($1, 40)`, [socio]), /1 a 31/));
  await como(uSocio, () => t.falla(() => t.q(`select public.guardar_meta_socio($1, 5)`, [otroSocio]), /permiso|equipo|rol/i));
  await como(otroDueno, () => t.falla(() => t.q(`select public.guardar_meta_socio($1, 5)`, [socio]), /permiso|equipo|gimnasio/i));
});

test("insignias nuevas: primera semana y cumpleaños en el gimnasio", async () => {
  const r = await uno(uSocio, `public.resumen_app_socio($1)`, [socio]);
  const ins = Object.fromEntries(r.insignias.map((i) => [i.clave, i.lograda]));
  assert.equal(ins.primera_semana, true);
  assert.equal(ins.cumple_en_el_gym, true);
  assert.equal(ins.cincuenta_visitas, true);
});

test("logros de hoy: el cumple (manda sobre las 50); profe y otro gimnasio, error", async () => {
  const r = await uno(uRec, `public.logros_hoy($1)`, [t.g]);
  const l = r.find((x) => x.socio_id === socio);
  assert.equal(l.logro, "cumple");
  assert.equal(l.nombre, "Luz C.");
  await como(uProfe, () => t.falla(() => t.q(`select public.logros_hoy($1)`, [t.g]), /permiso|rol/i));
  await como(otroDueno, () => t.falla(() => t.q(`select public.logros_hoy($1)`, [t.g]), /permiso|equipo|gimnasio/i));
});

test("ranking: apagado es error; prendido, nombre e inicial; otro gimnasio, error", async () => {
  await como(uDueno, () => t.falla(() => t.q(`select public.ranking_constancia($1)`, [t.g]), /no está prendida/));
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en) values ($1, 'ranking_constancia', true, now())
             on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  const r = await uno(uSocio, `public.ranking_constancia($1)`, [t.g]);
  assert.equal(r[0].nombre, "Luz C.");
  assert.ok(r[0].visitas >= 1);
  await como(otroDueno, () => t.falla(() => t.q(`select public.ranking_constancia($1)`, [t.g]), /permiso|equipo|gimnasio/i));
});
