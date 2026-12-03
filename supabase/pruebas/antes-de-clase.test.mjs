// Vuelta grande · ítem 19 · Lo que el profe ve antes de la clase: primera vez, cumple, hito cerca, vuelve después de mucho y la nota del
// equipo. Permisos en negativo: un profe que no da la clase, otro gimnasio y un socio dan error (nunca una lista vacía).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uProfe, uOtroProfe, otroDueno, uSocio, clase, nuevo, vuelve;
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
before(async () => {
  t = await abrir("prueba-antes-de-clase");
  const crear = async (g, rol) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    const [{ id: e }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [g, u, rol, rol]);
    return [u, e];
  };
  let profe;
  [uProfe, profe] = await crear(t.g, "profe");
  [uOtroProfe] = await crear(t.g, "profe");
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-antes-otro', 'Otro') returning id`);
  [otroDueno] = await crear(g2, "dueno");
  [{ id: uSocio }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`s${Math.random()}@ejemplo.invalid`]);
  const [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre, emoji) values ($1, 'Funcional', '🏋️') returning id`, [t.g]);
  [{ id: clase }] = await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, profe_id, cupo)
    values ($1, $2, $4, now() + interval '2 hours', now() + interval '3 hours', $3, 10) returning id`, [t.g, t.sede, profe, act]);
  [{ id: nuevo }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, usuario_id, fecha_nacimiento)
    values ($1, 'Nora', 'Nueva', $2, (privado.dia_local(now() + interval '2 hours', 'America/Argentina/Buenos_Aires') - interval '25 years')::date) returning id`, [t.g, uSocio]);
  [{ id: vuelve }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido) values ($1, 'Vito', 'Vuelve') returning id`, [t.g]);
  // Vito: 9 días con entrada, el último hace 40 días → con esta llega a 10 y vuelve después de 40.
  await t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, resultado, via_acceso, color, motivo, texto)
             select $1, $2, $3, now() - ((40 + d) || ' days')::interval, 'entro', 'recepcion', 'verde', 'al_dia', 'Al día' from generate_series(0, 8) d`, [t.g, t.sede, vuelve]);
  await t.q(`insert into public.notas_socio (gimnasio_id, socio_id, texto) values ($1, $2, 'Prefiere la barra de 15')`, [t.g, vuelve]);
  for (const s of [nuevo, vuelve]) await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1, $2, $3, 'confirmada')`, [t.g, clase, s]);
});
after(async () => t && t.cerrar());

test("el profe de la clase ve primera vez, cumple, hito, vuelve y la nota", async () => {
  const r = await como(uProfe, async () => (await t.q(`select public.antes_de_clase($1) r`, [clase]))[0].r);
  const n = r.find((x) => x.socio_id === nuevo), v = r.find((x) => x.socio_id === vuelve);
  assert.equal(n.primera_vez, true);
  assert.equal(n.cumple, true);
  assert.equal(v.primera_vez, false);
  assert.equal(v.hito, 10);
  assert.ok(v.vuelve_dias >= 39);
  assert.equal(v.nota, "Prefiere la barra de 15");
});

test("permisos en negativo: otro profe, otro gimnasio y un socio dan error", async () => {
  await como(uOtroProfe, () => t.falla(() => t.q(`select public.antes_de_clase($1)`, [clase]), /tus clases/));
  await como(otroDueno, () => t.falla(() => t.q(`select public.antes_de_clase($1)`, [clase]), /permiso|equipo|gimnasio/i));
  await como(uSocio, () => t.falla(() => t.q(`select public.antes_de_clase($1)`, [clase]), /permiso|equipo|rol/i));
});
