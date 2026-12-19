// Caja nueva · pruebas obligatorias de carrera, con dos conexiones reales: dos cierres a la vez dejan un cierre, dos anulaciones a la
// vez dejan una, dos cobros con la misma clave dejan un cobro. Crea un gimnasio "prueba-carrera-caja-*". Se niega a correr contra Supabase.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";

const URL = process.env.DB_PRUEBAS_URL;
const conectar = async () => { const c = new pg.Client({ connectionString: URL }); await c.connect(); return c; };
const q = async (c, s, p) => (await c.query(s, p)).rows;
const comoUsuario = async (c, u) => { await c.query("set role authenticated"); await q(c, `select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: u, role: "authenticated" })]); };

let adm, g, sede, caja, u1, agua;
before(async () => {
  if (!URL || /supabase\.(co|com)/.test(URL)) throw new Error("Falta DB_PRUEBAS_URL local");
  adm = await conectar();
  const s = Date.now();
  [{ id: g }] = await q(adm, `insert into public.gimnasios (slug, nombre) values ($1,'Carreras de caja') returning id`, [`prueba-carrera-caja-${s}`]);
  [{ id: sede }] = await q(adm, `select id from public.sedes where gimnasio_id = $1`, [g]);
  [{ id: caja }] = await q(adm, `select id from public.cajas where gimnasio_id = $1 and sede_id = $2 limit 1`, [g, sede]);
  [{ id: agua }] = await q(adm, `insert into public.productos (gimnasio_id, nombre, precio) values ($1,'Agua',1000) returning id`, [g]);
  [{ id: u1 }] = await q(adm, `insert into auth.users (email) values ($1) returning id`, [`carrera-caja-${s}@ejemplo.invalid`]);
  await q(adm, `insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Dueña','dueno')`, [g, u1]);
});
after(async () => adm && adm.end());

// La primera queda sin confirmar mientras la segunda intenta: el momento exacto en que antes pasaban las dos.
async function abrirTurno(fondo) {
  const c = await conectar();
  try { await comoUsuario(c, u1); return (await q(c, `select public.abrir_caja($1, $2) id`, [caja, fondo]))[0].id; } finally { await c.end(); }
}

async function aLaVez(sql, params, mensaje) {
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, u1); await comoUsuario(B, u1);
    await A.query("begin");
    await A.query(sql, params);
    const b = B.query(sql, params).then(() => null, (e) => e.message);
    await new Promise((r) => setTimeout(r, 500));
    await A.query("commit");
    assert.match((await b) ?? "la segunda pasó", mensaje);
  } finally { await A.end(); await B.end(); }
}

test("dos cierres de caja a la vez dejan un solo cierre", async () => {
  const turno = await abrirTurno(100);
  await aLaVez(`select public.cerrar_caja($1, 100)`, [turno], /ya estaba cerrado/);
  assert.equal((await q(adm, `select count(*)::int n from public.turnos_caja where id = $1 and cerrado_en is not null`, [turno]))[0].n, 1);
});

test("dos cobros con la misma clave dejan un solo cobro", async () => {
  const turno = await abrirTurno(0);
  const clave = "11111111-2222-3333-4444-555555555555";
  const vender = (c) => c.query(`select public.vender($1, $2::jsonb, $3::jsonb, null, $4, $5)`,
    [sede, JSON.stringify([{ tipo: "producto", producto_id: agua, cantidad: 1 }]), JSON.stringify([{ medio: "efectivo", monto: 1000 }]), turno, clave]).then(() => null, (e) => e.message);
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, u1); await comoUsuario(B, u1);
    await Promise.all([vender(A), vender(B)]);
  } finally { await A.end(); await B.end(); }
  assert.equal((await q(adm, `select count(*)::int n from public.ventas where gimnasio_id = $1`, [g]))[0].n, 1);
});

test("dos anulaciones a la vez de la misma venta dejan una sola", async () => {
  const [{ id: venta }] = await q(adm, `select id from public.ventas where gimnasio_id = $1 limit 1`, [g]);
  await aLaVez(`select public.anular_venta_panel($1, 'Cobro duplicado')`, [venta], /ya (está|estaba) anulada/);
  assert.equal((await q(adm, `select count(*)::int n from public.ventas where id = $1 and estado = 'anulada'`, [venta]))[0].n, 1);
});
