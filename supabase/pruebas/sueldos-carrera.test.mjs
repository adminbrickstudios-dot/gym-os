// Vuelta grande · ítem 12 · Dos adelantos a la vez con la misma clave (doble toque, dos pestañas) = uno solo; con claves distintas, los dos
// (son dos adelantos de verdad) y el saldo los suma una vez cada uno. Dos conexiones reales. Crea un gimnasio "prueba-carrera-sueldo-*".
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";

const URL = process.env.DB_PRUEBAS_URL;
const conectar = async () => { const c = new pg.Client({ connectionString: URL }); await c.connect(); return c; };
const q = async (c, s, p) => (await c.query(s, p)).rows;
const comoUsuario = async (c, u) => {
  await c.query("set role authenticated");
  await q(c, `select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: u, role: "authenticated" })]);
};
let adm, g, dueno, persona, mes;
before(async () => {
  if (!URL || /supabase\.(co|com)/.test(URL)) throw new Error("Falta DB_PRUEBAS_URL local");
  adm = await conectar();
  const s = Date.now();
  [{ id: g }] = await q(adm, `insert into public.gimnasios (slug, nombre) values ($1,'Carreras de sueldo') returning id`, [`prueba-carrera-sueldo-${s}`]);
  [{ id: dueno }] = await q(adm, `insert into auth.users (email) values ($1) returning id`, [`carrera-sueldo-${s}@ejemplo.invalid`]);
  await q(adm, `insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Dueña','dueno')`, [g, dueno]);
  [{ id: persona }] = await q(adm, `insert into public.equipo (gimnasio_id, nombre, rol) values ($1,'Rita','recepcion') returning id`, [g]);
  [{ m: mes }] = await q(adm, `select to_char(date_trunc('month', now()), 'YYYY-MM-DD') m`);
  await q(adm, `insert into public.reglas_pago_profe (gimnasio_id, profe_id, modo, monto, vigente_desde, creado_por)
                select $1, $2, 'fijo', 100000, date_trunc('month', now())::date, e.id from public.equipo e where e.usuario_id = $3`, [g, persona, dueno]);
});
after(async () => adm && adm.end());

test("dos adelantos a la vez con la misma clave = uno solo", async () => {
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, dueno); await comoUsuario(B, dueno);
    const sql = `select public.adelanto_equipo($1, $2, $3::date, 30000, 'transferencia', null, null, 'clave-doble-toque') id`;
    const [ra, rb] = await Promise.all([q(A, sql, [g, persona, mes]), q(B, sql, [g, persona, mes])]);
    assert.equal(ra[0].id, rb[0].id);
    const [{ n }] = await q(adm, `select count(*)::int n from public.pagos_profe where profe_id = $1 and tipo = 'adelanto'`, [persona]);
    assert.equal(n, 1);
  } finally { await A.end(); await B.end(); }
});

test("dos adelantos distintos a la vez: los dos, y el saldo los descuenta una vez cada uno", async () => {
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, dueno); await comoUsuario(B, dueno);
    await Promise.all([
      q(A, `select public.adelanto_equipo($1, $2, $3::date, 10000, 'otro', null, null, 'a') id`, [g, persona, mes]),
      q(B, `select public.adelanto_equipo($1, $2, $3::date, 20000, 'otro', null, null, 'b') id`, [g, persona, mes]),
    ]);
    const [{ r }] = await q(A, `select public.sueldo_persona($1, $2, $3::date) r`, [g, persona, mes]);
    assert.equal(Number(r.liquidacion.adelantos), 60000);
    assert.equal(Number(r.liquidacion.saldo), 40000);
  } finally { await A.end(); await B.end(); }
});
