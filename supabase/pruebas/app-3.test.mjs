// App del socio 3 (etapa 15 · C14): avisos con los tiempos del gimnasio. Llave app_2, dos clubes, roles.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, socio, socio2;
async function usuario(gym, rol) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`u${Math.random()}@ejemplo.invalid`]);
  if (rol) await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Eq',$3)`, [gym, id, rol]);
  return id;
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'app_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const mk = async (g, nom, uid) => (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, usuario_id) values ($1,$2,$3,$4) returning id`, [g, nom, "+5438755" + Math.floor(Math.random() * 9e6 + 1e6), uid]))[0].id;
const avisos = (uid, s) => como(uid, async () => (await t.q(`select public.avisos_app_socio_2($1) r`, [s]))[0].r);

before(async () => {
  t = await abrir("prueba-app-3");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.ana = await usuario(t.g); u.cami = await usuario(g2); u.duena = await usuario(t.g, "dueno"); u.rec = await usuario(t.g, "recepcion"); u.duena2 = await usuario(g2, "dueno");
  socio = await mk(t.g, "Ana", u.ana); socio2 = await mk(g2, "Cami", u.cami);
  await prender(true); await prender(true, g2);
});
after(async () => t && t.cerrar());

test("permisos: config solo el dueño (leer también el encargado), otro club y sin llave dan error", async () => {
  await como(u.rec, () => t.falla(() => t.q(`select public.avisos_app_config($1)`, [t.g]), /Sin permiso/));
  await como(u.duena2, () => t.falla(() => t.q(`select public.avisos_app_config($1)`, [t.g]), /Sin permiso/));
  await como(u.duena2, () => t.falla(() => t.q(`select public.guardar_avisos_app_config($1, 5, 30, true)`, [t.g]), /Sin permiso/));
  await como(u.rec, () => t.falla(() => t.q(`select public.guardar_avisos_app_config($1, 5, 30, true)`, [t.g]), /Sin permiso/));
  await como(u.duena, () => t.falla(() => t.q(`select public.guardar_avisos_app_config($1, 0, 30, true)`, [t.g]), /1 a 15/));
  await como(u.duena, () => t.falla(() => t.q(`select public.guardar_avisos_app_config($1, 5, 5, true)`, [t.g]), /10 a 240/));
  await como(u.cami, () => t.falla(() => t.q(`select public.avisos_app_socio_2($1)`, [socio]), /Sin permiso/));
  await como(u.duena, () => t.falla(() => t.q(`select public.avisos_app_socio_2($1)`, [socio]), /Sin permiso/));
  await prender(false);
  await como(u.duena, () => t.falla(() => t.q(`select public.avisos_app_config($1)`, [t.g]), /no está prendida/));
  await como(u.ana, () => t.falla(() => t.q(`select public.avisos_app_socio_2($1)`, [socio]), /no está prendida/));
  await prender(true);
});

test("la config tiene valores de fábrica y se guarda; el otro club no se entera", async () => {
  let c = (await como(u.duena, () => t.q(`select public.avisos_app_config($1) r`, [t.g])))[0].r;
  assert.deepEqual([c.vence_dias, c.clase_minutos, c.racha_activa], [3, 60, true]);
  await como(u.duena, () => t.q(`select public.guardar_avisos_app_config($1, 7, 120, false)`, [t.g]));
  c = (await como(u.duena, () => t.q(`select public.avisos_app_config($1) r`, [t.g])))[0].r;
  assert.deepEqual([c.vence_dias, c.clase_minutos, c.racha_activa], [7, 120, false]);
  const c2 = (await como(u.duena2, () => t.q(`select public.avisos_app_config($1) r`, [g2])))[0].r;
  assert.deepEqual([c2.vence_dias, c2.clase_minutos], [3, 60]);
});

test("«vence» avisa según los días que eligió el gimnasio", async () => {
  await t.q(`update public.socios set cubierto_hasta = now() + interval '5 days 3 hours' where id = $1`, [socio]);
  await como(u.duena, () => t.q(`select public.guardar_avisos_app_config($1, 3, 60, true)`, [t.g]));
  assert.equal((await avisos(u.ana, socio)).filter((x) => x.tipo === "vence_pronto").length, 0, "a 5 días con aviso de 3: nada");
  await como(u.duena, () => t.q(`select public.guardar_avisos_app_config($1, 7, 60, true)`, [t.g]));
  const a = (await avisos(u.ana, socio)).filter((x) => x.tipo === "vence_pronto");
  assert.equal(a.length, 1); assert.match(a[0].texto, /Te quedan 5 días/);
  assert.equal((await avisos(u.cami, socio2)).filter((x) => x.tipo === "vence_pronto").length, 0, "el otro club no recibe el de este");
});
