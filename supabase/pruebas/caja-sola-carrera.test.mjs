// Vuelta grande · ítem 9 · Carreras de la caja, con dos conexiones reales a la vez:
//   · dos aperturas automáticas (la misma persona, dos pestañas, o el primer cobro y la entrada a la vez) = una sola caja;
//   · dos personas que abren solas a la vez con una sola caja libre = una caja, la otra recibe el motivo;
//   · dos cierres del mismo turno = uno solo.
// Crea un gimnasio "prueba-carrera-caja-*" que queda en la base local. Se niega a correr contra Supabase.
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

let adm, g, sede, caja, u1, u2;
before(async () => {
  if (!URL || /supabase\.(co|com)/.test(URL)) throw new Error("Falta DB_PRUEBAS_URL local");
  adm = await conectar();
  const s = Date.now();
  [{ id: g }] = await q(adm, `insert into public.gimnasios (slug, nombre) values ($1,'Carreras de caja') returning id`, [`prueba-carrera-caja-${s}`]);
  [{ id: sede }] = await q(adm, `select id from public.sedes where gimnasio_id = $1`, [g]);
  [{ id: caja }] = await q(adm, `insert into public.cajas (gimnasio_id, sede_id, nombre) values ($1,$2,'Única') returning id`, [g, sede]);
  await q(adm, `update public.cajas set activa = false where gimnasio_id = $1 and id <> $2`, [g, caja]);   // el gimnasio nuevo trae su caja: queda una sola
  await q(adm, `insert into public.configuracion_caja (gimnasio_id, abrir_sola) values ($1, true) on conflict (gimnasio_id) do update set abrir_sola = true`, [g]);
  for (const [i, rol] of [[1, "recepcion"], [2, "encargado"]]) {
    const [{ id }] = await q(adm, `insert into auth.users (email) values ($1) returning id`, [`carrera-caja-${i}-${s}@ejemplo.invalid`]);
    await q(adm, `insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [g, id, `Persona ${i}`, rol]);
    if (i === 1) u1 = id; else u2 = id;
  }
});
after(async () => adm && adm.end());

const abiertas = async () => (await q(adm, `select count(*)::int n from public.turnos_caja where caja_id = $1 and cerrado_en is null`, [caja]))[0].n;
const cerrarTodo = () => q(adm, `update public.turnos_caja set cerrado_en = now(), sin_contar = true, sin_contar_en = now(), monto_esperado = monto_inicial where caja_id = $1 and cerrado_en is null`, [caja]);

test("dos aperturas automáticas a la vez (la misma persona) = una caja", async () => {
  await cerrarTodo();
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, u1); await comoUsuario(B, u1);
    const [ra, rb] = await Promise.all([q(A, `select public.abrir_caja_sola($1) r`, [sede]), q(B, `select public.abrir_caja_sola($1) r`, [sede])]);
    assert.equal(ra[0].r.turno_id, rb[0].r.turno_id, "las dos devuelven el mismo turno");
    assert.equal([ra[0].r.abierta, rb[0].r.abierta].filter(Boolean).length, 1, "una sola la abrió");
    assert.equal(await abiertas(), 1);
  } finally { await A.end(); await B.end(); }
});

test("dos personas abren solas a la vez con una sola caja libre = una caja; la otra recibe el motivo", async () => {
  await cerrarTodo();
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, u1); await comoUsuario(B, u2);
    const [ra, rb] = await Promise.all([q(A, `select public.abrir_caja_sola($1) r`, [sede]), q(B, `select public.abrir_caja_sola($1) r`, [sede])]);
    const r = [ra[0].r, rb[0].r];
    assert.equal(r.filter((x) => x.turno_id).length, 1, "una sola persona quedó con caja");
    assert.match(r.find((x) => !x.turno_id).motivo, /caja libre|otra persona/);
    assert.equal(await abiertas(), 1);
  } finally { await A.end(); await B.end(); }
});

test("dos cierres del mismo turno a la vez = uno solo", async () => {
  await cerrarTodo();
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, u1); await comoUsuario(B, u1);
    const [{ r }] = await q(A, `select public.abrir_caja_sola($1) r`, [sede]);
    const intentos = await Promise.allSettled([q(A, `select public.cerrar_caja($1, 0)`, [r.turno_id]), q(B, `select public.cerrar_caja($1, 0)`, [r.turno_id])]);
    assert.equal(intentos.filter((x) => x.status === "fulfilled").length, 1, "un cierre pasa");
    assert.equal(intentos.filter((x) => x.status === "rejected").length, 1, "el otro se rechaza");
    const [{ n }] = await q(adm, `select count(*)::int n from public.turnos_caja where id = $1 and cerrado_en is not null and monto_contado = 0`, [r.turno_id]);
    assert.equal(n, 1);
  } finally { await A.end(); await B.end(); }
});
