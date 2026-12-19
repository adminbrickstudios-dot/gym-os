// Pagos parciales (A.4) · Dos cajas a la vez sobre la cuenta del mismo socio: no se pasa el tope ni se cobra dos veces la misma deuda.
// Con dos conexiones reales. Crea un gimnasio "prueba-carrera-cuenta-*" que queda en la base local. Se niega a correr contra Supabase.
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

let adm, g, sede, socio, agua, u1;
before(async () => {
  if (!URL || /supabase\.(co|com)/.test(URL)) throw new Error("Falta DB_PRUEBAS_URL local");
  adm = await conectar();
  const s = Date.now();
  [{ id: g }] = await q(adm, `insert into public.gimnasios (slug, nombre) values ($1,'Carreras de cuenta') returning id`, [`prueba-carrera-cuenta-${s}`]);
  [{ id: sede }] = await q(adm, `select id from public.sedes where gimnasio_id = $1`, [g]);
  await q(adm, `update public.configuracion_gimnasio set fiado_activo = true, fiado_tope = 3000 where gimnasio_id = $1`, [g]);
  [{ id: socio }] = await q(adm, `insert into public.socios (gimnasio_id, nombre, apellido) values ($1,'Dos','Cajas') returning id`, [g]);
  [{ id: agua }] = await q(adm, `insert into public.productos (gimnasio_id, nombre, precio) values ($1,'Agua',1000) returning id`, [g]);
  [{ id: u1 }] = await q(adm, `insert into auth.users (email) values ($1) returning id`, [`carrera-cuenta-${s}@ejemplo.invalid`]);
  await q(adm, `insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Dueña','dueno')`, [g, u1]);
});
after(async () => adm && adm.end());

const vender = (c, items, medio, monto) => c.query(`select public.vender($1, $2, $3, $4, null)`, [sede, JSON.stringify(items), JSON.stringify([{ medio, monto }]), socio]);
const deuda = async () => Number((await q(adm, `select privado.deuda_socio($1) d`, [socio]))[0].d);
// La primera queda sin confirmar mientras la segunda intenta: es el momento exacto en que antes las dos pasaban.
async function aLaVez(items, medio, monto, mensaje) {
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, u1); await comoUsuario(B, u1);
    await A.query("begin");
    await vender(A, items, medio, monto);
    const b = vender(B, items, medio, monto).then(() => null, (e) => e.message);
    await new Promise((r) => setTimeout(r, 500));
    await A.query("commit");
    assert.match((await b) ?? "la segunda pasó", mensaje);
  } finally { await A.end(); await B.end(); }
}

test("dos fiados a la vez no pasan el tope", async () => {
  await aLaVez([{ tipo: "producto", producto_id: agua, cantidad: 2 }], "cuenta_corriente", 2000, /tope para fiar/);
  assert.equal(await deuda(), 2000);
});

test("la misma deuda no se cobra dos veces", async () => {
  await aLaVez([{ tipo: "deuda", precio_unitario: 2000 }], "transferencia", 2000, /deuda|lo que debe/i);
  assert.equal(await deuda(), 0);
});
