// Vuelta grande · ítem 22 · Reglamento firmado con fecha, versión y dispositivo. Caracterización: con dos argumentos (el código anterior)
// sigue andando. Versión vieja: error. Versión nueva: se vuelve a pedir. Permisos en negativo: otro socio y la recepción no aceptan por él.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uSocio, uOtro, uRec, uDueno, socio, otro;
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const uno = async (u, sql, a) => como(u, async () => (await t.q(`select ${sql} as r`, a))[0].r);
before(async () => {
  t = await abrir("prueba-reglamento-dispositivo");
  const crear = async (rol) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [t.g, u, rol, rol]);
    return u;
  };
  uRec = await crear("recepcion"); uDueno = await crear("dueno");
  [{ id: uSocio }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  [{ id: uOtro }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id) values ($1, 'Rita', 'Reglamento', $2) returning id`, [t.g, uSocio]);
  [{ id: otro }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id) values ($1, 'Otro', 'Socio', $2) returning id`, [t.g, uOtro]);
  await t.q(`insert into public.reglamentos (gimnasio_id, version, texto) values ($1, 1, 'Respetar los horarios y guardar las pesas.')`, [t.g]);
});
after(async () => t && t.cerrar());

test("caracterización: con dos argumentos (código anterior) sigue andando, sin dispositivo", async () => {
  await como(uOtro, () => t.q(`select public.aceptar_reglamento(p_socio_id => $1, p_version => 1)`, [otro]));
  const r = await uno(uDueno, `public.reglamento_aceptado($1)`, [otro]);
  assert.equal(r.version, 1);
  assert.equal(r.dispositivo, null);
});

test("acepta con el dispositivo; la ficha muestra versión, fecha y dispositivo", async () => {
  await como(uSocio, () => t.q(`select public.aceptar_reglamento($1, 1, 'Android · Chrome')`, [socio]));
  const r = await uno(uRec, `public.reglamento_aceptado($1)`, [socio]);
  assert.equal(r.version, 1);
  assert.equal(r.dispositivo, "Android · Chrome");
  assert.equal(r.via, "app");
  assert.ok(r.aceptado_en);
});

test("si cambia, se vuelve a pedir; la versión vieja da error", async () => {
  // En una transacción now() es uno solo: la aceptación anterior pasa a ayer para que el orden sea el de la vida real.
  await t.q(`update public.aceptaciones_reglamento set aceptado_en = aceptado_en - interval '1 day' where socio_id = $1`, [socio]);
  await t.q(`insert into public.reglamentos (gimnasio_id, version, texto) values ($1, 2, 'Respetar los horarios, guardar las pesas y traer toalla.')`, [t.g]);
  const d = await uno(uSocio, `public.documentos_socio($1)`, [socio]);
  assert.equal(d.reglamento_nuevo.version, 2);
  await como(uSocio, () => t.falla(() => t.q(`select public.aceptar_reglamento($1, 1, 'Android · Chrome')`, [socio]), /cambió/));
  await como(uSocio, () => t.q(`select public.aceptar_reglamento($1, 2, 'iPhone · Safari')`, [socio]));
  assert.equal((await uno(uRec, `public.reglamento_aceptado($1)`, [socio])).dispositivo, "iPhone · Safari");
});

test("permisos en negativo: otro socio y la recepción no aceptan por él", async () => {
  await como(uOtro, () => t.falla(() => t.q(`select public.aceptar_reglamento($1, 2, 'x')`, [socio]), /no es tuya/));
  await como(uRec, () => t.falla(() => t.q(`select public.aceptar_reglamento($1, 2, 'x')`, [socio]), /no es tuya/));
});
