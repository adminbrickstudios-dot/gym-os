// Vuelta grande · ítem 21 · Avisos que controla el socio. Por defecto todo prendido (caracterización: como hasta hoy). Apagar "clases" lo
// saca de sus dispositivos y no lo puede volver a elegir; apagar "novedades" vacía las novedades de la app; prenderlo vuelve a sumar.
// Permisos en negativo: otro socio, la recepción y otro gimnasio no cambian lo del socio (error, nunca vacío).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uSocio, uOtro, uRec, otroDueno, socio;
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const uno = async (u, sql, a) => como(u, async () => (await t.q(`select ${sql} as r`, a))[0].r);
before(async () => {
  t = await abrir("prueba-avisos-socio");
  const crear = async (g, rol) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [g, u, rol, rol]);
    return u;
  };
  uRec = await crear(t.g, "recepcion");
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-avisos-otro', 'Otro') returning id`);
  otroDueno = await crear(g2, "dueno");
  [{ id: uSocio }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  [{ id: uOtro }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id) values ($1, 'Ana', 'Avisos', $2) returning id`, [t.g, uSocio]);
  await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id) values ($1, 'Otro', 'Socio', $2)`, [t.g, uOtro]);
  await t.q(`insert into public.novedades_gimnasio (gimnasio_id, texto, desde, hasta, creado_por)
             select $1, 'Feriado: abrimos de 9 a 13', now() - interval '1 hour', now() + interval '1 day', e.id from public.equipo e where e.usuario_id = $2`, [t.g, uRec]);
  await t.q(`insert into public.suscripciones_push (gimnasio_id, usuario_id, endpoint, p256dh, auth, tipos)
             values ($1, $2, 'https://push.ejemplo.invalid/1', repeat('a', 40), repeat('b', 16), array['pagos','clases'])`, [t.g, uSocio]);
});
after(async () => t && t.cerrar());

test("caracterización: sin elegir nada, todo prendido y las novedades se ven", async () => {
  assert.deepEqual(await uno(uSocio, `public.mis_avisos_preferencias($1)`, [socio]), { clases: true, vencimiento: true, novedades: true });
  assert.equal((await uno(uSocio, `public.novedades_socio($1)`, [socio])).length, 1);
});

test("apagar clases y novedades: sale de sus dispositivos, no lo puede elegir y no ve novedades; prenderlo vuelve", async () => {
  await uno(uSocio, `public.guardar_avisos_preferencias($1, false, true, false)`, [socio]);
  const [{ tipos }] = await t.q(`select tipos from public.suscripciones_push where usuario_id = $1`, [uSocio]);
  assert.deepEqual(tipos, ["pagos"]);
  // tipos_push es privada: se llama como el dueño de la base, con la sesión del socio (auth.uid()).
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uSocio, role: "authenticated" })]);
  const [{ puede }] = await t.q(`select privado.tipos_push($1) as puede`, [t.g]);
  await t.q(`select set_config('request.jwt.claims', '', false)`);
  assert.ok(!puede.includes("clases"));
  assert.equal((await uno(uSocio, `public.novedades_socio($1)`, [socio])).length, 0);
  await uno(uSocio, `public.guardar_avisos_preferencias($1, true, true, true)`, [socio]);
  const [{ tipos: t2 }] = await t.q(`select tipos from public.suscripciones_push where usuario_id = $1`, [uSocio]);
  assert.ok(t2.includes("clases"));
});

test("permisos en negativo: otro socio, la recepción y otro gimnasio dan error", async () => {
  for (const u of [uOtro, uRec, otroDueno]) {
    await como(u, () => t.falla(() => t.q(`select public.guardar_avisos_preferencias($1, false, false, false)`, [socio]), /Sin permiso/));
    await como(u, () => t.falla(() => t.q(`select public.mis_avisos_preferencias($1)`, [socio]), /Sin permiso/));
  }
});
