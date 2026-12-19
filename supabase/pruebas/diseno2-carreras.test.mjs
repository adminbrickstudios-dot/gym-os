// Diseño 2 (16/12) · carreras de la Entrada, con dos conexiones reales a la vez (no el mismo hilo):
//  1. "Cobrar y que pase": cobrada la cuota, dos anotaciones de la entrada al mismo tiempo (el toque doble, o dos compus) dejan UNA sola entrada.
//  2. Emergencia de la puerta: dos activaciones a la vez dejan UNA sola emergencia activa; la otra falla con su porqué.
// Y en negativo: la recepción y un usuario de otro gimnasio reciben error (nunca un vacío) al activar y al cerrar.
// Crea un gimnasio "prueba-d2-carreras-*" en la base local. Se niega a correr contra Supabase.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { sembrarCasos } from "../../scripts/datos/casos-testigo.mjs";
import { HOY } from "./_comun.mjs";

const URL = process.env.DB_PRUEBAS_URL;
const conectar = async () => { const c = new pg.Client({ connectionString: URL }); await c.connect(); return c; };
const q = async (c, s, p) => (await c.query(s, p)).rows;
const comoUsuario = async (c, u) => {
  await c.query("set role authenticated");
  await q(c, `select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: u, role: "authenticated" })]);
};

let adm, g, sede, socio, uDueno, uEnc, uRec, uOtro;
before(async () => {
  if (!URL || /supabase\.(co|com)/.test(URL)) throw new Error("Falta DB_PRUEBAS_URL local");
  adm = await conectar();
  [{ id: g }] = await q(adm, `insert into public.gimnasios (slug, nombre) values ($1,'Carreras Diseño 2') returning id`, [`prueba-d2-carreras-${Date.now()}`]);
  [{ id: sede }] = await q(adm, `select id from public.sedes where gimnasio_id = $1`, [g]);
  const ctx = await sembrarCasos(adm, { gimnasioId: g, sedeId: sede, hoy: HOY });
  socio = ctx.socios.sin_pago;
  const usuario = async (rol, gim) => {
    const [{ id: u }] = await q(adm, `insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await q(adm, `insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gim, u, rol, rol]);
    return u;
  };
  uDueno = await usuario("dueno", g); uEnc = await usuario("encargado", g); uRec = await usuario("recepcion", g);
  const [{ id: g2 }] = await q(adm, `insert into public.gimnasios (slug, nombre) values ($1,'Otro gimnasio') returning id`, [`prueba-d2-otro-${Date.now()}`]);
  uOtro = await usuario("dueno", g2);
});
after(async () => adm && adm.end());

test("cobrar y que pase: dos anotaciones a la vez de la misma entrada dejan una sola", async () => {
  const A = await conectar(), B = await conectar(), C = await conectar();
  try {
    await comoUsuario(C, uRec);
    await q(C, `select public.vender($1, $2, $3, $4, null, $5) as r`, [sede, JSON.stringify([{ tipo: "cuota" }]), JSON.stringify([{ medio: "transferencia", monto: 25000 }]), socio, crypto.randomUUID()]);
    await comoUsuario(A, uRec); await comoUsuario(B, uRec);
    const anotar = (c) => q(c, `select public.registrar_ingreso($1, $2) r`, [socio, sede]).then((r) => r[0].r, (e) => e);
    const [a, b] = await Promise.all([anotar(A), anotar(B)]);
    const buenas = [a, b].filter((x) => !(x instanceof Error));
    assert.ok(buenas.length >= 1, `al menos una anotación tenía que andar: ${[a, b].map((x) => x?.message ?? x?.resultado).join(" / ")}`);
    const [{ n }] = await q(adm, `select count(*)::int n from public.ingresos where socio_id = $1 and anulado_en is null and resultado in ('entro','entro_modo_aviso')`, [socio]);
    assert.equal(n, 1, "una sola entrada anotada, no dos");
  } finally { await A.end(); await B.end(); await C.end(); }
});

test("emergencia: dos activaciones a la vez dejan una sola; recepción y otro gimnasio reciben error", async () => {
  const D = await conectar();
  await comoUsuario(D, uDueno);
  await q(D, `select public.habilitar_emergencia_puerta($1, true)`, [g]);
  const A = await conectar(), B = await conectar();
  try {
    await comoUsuario(A, uDueno); await comoUsuario(B, uEnc);
    const activar = (c) => q(c, `select public.activar_emergencia_puerta($1, $2, 'Corte de luz en la puerta', 2) e`, [g, sede]).then((r) => r[0].e, (e) => e);
    const [a, b] = await Promise.all([activar(A), activar(B)]);
    const errores = [a, b].filter((x) => x instanceof Error);
    assert.equal(errores.length, 1, "una activó y la otra falló");
    assert.match(errores[0].message, /Ya hay una emergencia activa/);
    const [{ n }] = await q(adm, `select count(*)::int n from public.emergencias_puerta where gimnasio_id = $1 and cerrada_en is null and vence_en > now()`, [g]);
    assert.equal(n, 1, "una sola emergencia activa");
    // Negativos: error, nunca vacío.
    const R = await conectar(), O = await conectar();
    try {
      await comoUsuario(R, uRec); await comoUsuario(O, uOtro);
      await assert.rejects(() => q(R, `select public.activar_emergencia_puerta($1, $2, 'Corte de luz en la puerta', 2)`, [g, sede]), /Sin permiso|Ya hay/);
      await assert.rejects(() => q(O, `select public.activar_emergencia_puerta($1, $2, 'Corte de luz en la puerta', 2)`, [g, sede]));
      await assert.rejects(() => q(O, `select public.estado_emergencia_puerta($1, $2)`, [g, sede]));
      const [{ e: viva }] = await q(adm, `select id e from public.emergencias_puerta where gimnasio_id = $1 and cerrada_en is null limit 1`, [g]);
      await assert.rejects(() => q(R, `select public.cerrar_emergencia_puerta($1, $2)`, [g, viva]), /Sin permiso/);
      await assert.rejects(() => q(O, `select public.cerrar_emergencia_puerta($1, $2)`, [g, viva]));
    } finally { await R.end(); await O.end(); }
  } finally { await A.end(); await B.end(); await D.end(); }
});
