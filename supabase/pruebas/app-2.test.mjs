// App del socio (etapa 12): contacto de emergencia y consentimiento de WhatsApp; llave, solo el propio socio, dos clubes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, socio, otro, socio2;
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

before(async () => {
  t = await abrir("prueba-app-2");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.ana = await usuario(t.g); u.beto = await usuario(t.g); u.cami = await usuario(g2); u.duena = await usuario(t.g, "dueno");
  socio = await mk(t.g, "Ana", u.ana); otro = await mk(t.g, "Beto", u.beto); socio2 = await mk(g2, "Cami", u.cami);
});
after(async () => t && t.cerrar());

test("sin la llave no funciona; solo el propio socio, ni el equipo ni otro club", async () => {
  await prender(false);
  await como(u.ana, () => t.falla(() => t.q(`select public.mis_preferencias($1)`, [socio]), /no está prendida/));
  await prender(true);
  await como(u.beto, () => t.falla(() => t.q(`select public.mis_preferencias($1)`, [socio]), /Sin permiso/));
  await como(u.duena, () => t.falla(() => t.q(`select public.mis_preferencias($1)`, [socio]), /Sin permiso/));
  await como(u.cami, () => t.falla(() => t.q(`select public.guardar_consentimiento_whatsapp($1, true)`, [socio]), /Sin permiso/));
  await como(u.ana, () => t.falla(() => t.q(`select public.guardar_contacto_emergencia($1, 'X', '387 555 1234')`, [socio2]), /Sin permiso/));
  await como(u.ana, () => t.falla(() => t.q(`select * from public.preferencias_socio`), /permission denied/));
});

test("contacto de emergencia: se guarda normalizado, se valida y se borra", async () => {
  await prender(true);
  let p = (await como(u.ana, () => t.q(`select public.mis_preferencias($1) r`, [socio])))[0].r;
  assert.equal(p.emergencia_nombre, null); assert.equal(p.whatsapp_acepta, null);
  await como(u.ana, () => t.q(`select public.guardar_contacto_emergencia($1, ' Marta ', '387 555 1234')`, [socio]));
  p = (await como(u.ana, () => t.q(`select public.mis_preferencias($1) r`, [socio])))[0].r;
  assert.equal(p.emergencia_nombre, "Marta"); assert.match(p.emergencia_telefono, /^\+54.*3875551234$/);
  await como(u.ana, () => t.falla(() => t.q(`select public.guardar_contacto_emergencia($1, '', '387 555 1234')`, [socio]), /nombre/));
  await como(u.ana, () => t.falla(() => t.q(`select public.guardar_contacto_emergencia($1, 'Marta', 'abc')`, [socio]), /teléfono/));
  await como(u.ana, () => t.falla(() => t.q(`select public.guardar_contacto_emergencia($1, 'Marta', '')`, [socio]), /teléfono/));
  await como(u.ana, () => t.q(`select public.guardar_contacto_emergencia($1, '', '')`, [socio]));
  p = (await como(u.ana, () => t.q(`select public.mis_preferencias($1) r`, [socio])))[0].r;
  assert.equal(p.emergencia_nombre, null);
  assert.equal((await t.q(`select count(*)::int c from public.preferencias_socio where socio_id = $1`, [otro]))[0].c, 0, "lo de Ana no toca a Beto");
});

test("consentimiento de WhatsApp: se puede aceptar y retirar, y queda cuándo", async () => {
  await prender(true);
  await como(u.ana, () => t.q(`select public.guardar_consentimiento_whatsapp($1, true)`, [socio]));
  let p = (await como(u.ana, () => t.q(`select public.mis_preferencias($1) r`, [socio])))[0].r;
  assert.equal(p.whatsapp_acepta, true); assert.ok(p.whatsapp_cambiado_en);
  await como(u.ana, () => t.q(`select public.guardar_consentimiento_whatsapp($1, false)`, [socio]));
  p = (await como(u.ana, () => t.q(`select public.mis_preferencias($1) r`, [socio])))[0].r;
  assert.equal(p.whatsapp_acepta, false);
  await como(u.ana, () => t.falla(() => t.q(`select public.guardar_consentimiento_whatsapp($1, null)`, [socio]), /Elegí/));
  const otroP = (await como(u.beto, () => t.q(`select public.mis_preferencias($1) r`, [otro])))[0].r;
  assert.equal(otroP.whatsapp_acepta, null, "la elección de Ana no es la de Beto");
});
