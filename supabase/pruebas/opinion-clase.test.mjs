// Vuelta grande · ítem 20 · Opinión después de la clase. Con la llave apagada no se pregunta; prendida, la app pregunta por la clase a la
// que vino (terminada, últimas 24 h), una sola vez; con 5 devuelve el link de reseña; de 1 a 3 aparece en Para hacer hoy hasta "Ya hablé".
// Permisos en negativo: otro socio, profe y otro gimnasio dan error (nunca una lista vacía).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uRec, uProfe, otroDueno, uSocio, uOtroSocio, socio, clase, clase2;
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const uno = async (u, sql, a) => como(u, async () => (await t.q(`select ${sql} as r`, a))[0].r);
before(async () => {
  t = await abrir("prueba-opinion-clase");
  const crear = async (g, rol) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [g, u, rol, rol]);
    return u;
  };
  uRec = await crear(t.g, "recepcion"); uProfe = await crear(t.g, "profe");
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-opinion-otro', 'Otro') returning id`);
  otroDueno = await crear(g2, "dueno");
  [{ id: uSocio }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  [{ id: uOtroSocio }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id, telefono) values ($1, 'Olga', 'Opina', $2, '+5490001110000') returning id`, [t.g, uSocio]);
  await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id) values ($1, 'Otro', 'Socio', $2)`, [t.g, uOtroSocio]);
  await t.q(`update public.configuracion_gimnasio set link_resena = 'https://g.page/r/ejemplo' where gimnasio_id = $1`, [t.g]);
  const [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre, emoji) values ($1, 'Funcional', '🏋️') returning id`, [t.g]);
  [{ id: clase }] = await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) values ($1, $2, $3, now() - interval '3 hours', now() - interval '2 hours', 10) returning id`, [t.g, t.sede, act]);
  [{ id: clase2 }] = await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) values ($1, $2, $3, now() - interval '6 hours', now() - interval '5 hours', 10) returning id`, [t.g, t.sede, act]);
  for (const c of [clase, clase2]) await t.q(`insert into public.asistencias (gimnasio_id, clase_id, socio_id) values ($1, $2, $3)`, [t.g, c, socio]);
});
after(async () => t && t.cerrar());

test("llave apagada: no se pregunta y opinar da error", async () => {
  assert.equal(await uno(uSocio, `public.clase_para_opinar($1)`, [socio]), null);
  await como(uSocio, () => t.falla(() => t.q(`select public.opinar_clase($1, $2, 5)`, [socio, clase]), /no está prendida/));
});

test("prendida: pregunta por la última, una sola vez; 5 trae el link de reseña", async () => {
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en) values ($1, 'opinion_clase', true, now())
             on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  assert.equal((await uno(uSocio, `public.clase_para_opinar($1)`, [socio])).clase_id, clase);
  const r = await uno(uSocio, `public.opinar_clase($1, $2, 5)`, [socio, clase]);
  assert.equal(r.link_resena, "https://g.page/r/ejemplo");
  await como(uSocio, () => t.falla(() => t.q(`select public.opinar_clase($1, $2, 4)`, [socio, clase]), /Ya contaste/));
  assert.equal((await uno(uSocio, `public.clase_para_opinar($1)`, [socio])).clase_id, clase2);
  await como(uSocio, () => t.falla(() => t.q(`select public.opinar_clase($1, $2, 9)`, [socio, clase2]), /1 al 5/));
});

test("de 1 a 3: en Para hacer hoy hasta 'Ya hablé'", async () => {
  await uno(uSocio, `public.opinar_clase($1, $2, 2)`, [socio, clase2]);
  const l = await uno(uRec, `public.opiniones_bajas($1)`, [t.g]);
  assert.equal(l.length, 1);
  assert.equal(l[0].puntaje, 2);
  await como(uRec, () => t.q(`select public.hablado_opinion($1)`, [l[0].id]));
  assert.equal((await uno(uRec, `public.opiniones_bajas($1)`, [t.g])).length, 0);
  await como(uRec, () => t.falla(() => t.q(`select public.hablado_opinion($1)`, [l[0].id]), /Ya estaba/));
});

test("permisos en negativo: otro socio, profe y otro gimnasio dan error", async () => {
  await como(uOtroSocio, () => t.falla(() => t.q(`select public.opinar_clase($1, $2, 1)`, [socio, clase]), /Sin permiso/));
  await como(uOtroSocio, () => t.falla(() => t.q(`select public.clase_para_opinar($1)`, [socio]), /Sin permiso/));
  await como(uProfe, () => t.falla(() => t.q(`select public.opiniones_bajas($1)`, [t.g]), /permiso|rol/i));
  await como(otroDueno, () => t.falla(() => t.q(`select public.opiniones_bajas($1)`, [t.g]), /permiso|equipo|gimnasio/i));
});
