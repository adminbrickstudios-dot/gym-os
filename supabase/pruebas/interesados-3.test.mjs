// Interesados 3 (etapa 15 · C10): código [A12] en el mensaje pegado y los que no vinieron / no volvieron a los 3 días.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, p1, p2, p3;
async function persona(rol, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, rol, rol]);
  return { id };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const llave = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'interesados_2',$2,now(),now()) on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [gym ?? t.g, si]);
const prosp = async (nombre, estado) => (await t.q(`insert into public.prospectos (gimnasio_id, nombre, telefono, origen, estado) values ($1,$2,'+5438' || floor(random()*90000000+10000000)::int,'recepcion',$3) returning id`, [t.g, nombre, estado]))[0].id;
const evento = (p, tipo, dias) => t.q(`insert into public.prospectos_eventos (gimnasio_id, prospecto_id, tipo, momento) values ($1,$2,$3, now() - make_interval(days => $4))`, [t.g, p, tipo, dias]);

before(async () => {
  t = await abrir("prueba-interesados-3");
  u.duena = await persona("dueno"); u.rec = await persona("recepcion"); u.profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  await llave(true);
  await t.q(`insert into public.campanas_interesados (gimnasio_id, codigo, nombre, canal) values ($1,'A12','Anuncio verano','instagram')`, [t.g]);
  p1 = await prosp("Contactado viejo", "contactado"); await evento(p1, "contactado", 5);
  p2 = await prosp("Vino y no volvió", "vino"); await evento(p2, "vino", 4);
  p3 = await prosp("Contactado reciente", "contactado"); await evento(p3, "contactado", 1);
});
after(async () => t && t.cerrar());

test("permisos: sin llave, profe y otro gimnasio dan error", async () => {
  await llave(false);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.campana_de_mensaje($1,'[A12]')`, [t.g]), /./));
  await llave(true);
  await como(u.profe.id, () => t.falla(() => t.q(`select public.interesados_sin_seguimiento($1)`, [t.g]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.campana_de_mensaje($1,'[A12]')`, [t.g]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.interesados_sin_seguimiento($1)`, [t.g]), /Sin permiso/));
});

test("detecta el código en el mensaje pegado (con espacios, minúsculas) y no inventa", async () => {
  const q = (txt) => como(u.rec.id, async () => (await t.q(`select public.campana_de_mensaje($1,$2) r`, [t.g, txt]))[0].r);
  const a = await q("Hola, vengo por [A12] quiero info");
  assert.equal(a.codigo, "A12"); assert.equal(a.origen, "instagram");
  assert.equal((await q("hola vengo por [ a12 ]")).codigo, "A12");
  assert.equal(await q("hola [ZZ9] y [B1]"), null, "un código que no es de este gimnasio no cuenta");
  assert.equal(await q("sin código acá"), null);
});

test("sin seguimiento: no vino y no volvió a los 3 días; los recientes no", async () => {
  const r = await como(u.rec.id, async () => (await t.q(`select public.interesados_sin_seguimiento($1) r`, [t.g]))[0].r);
  const por = Object.fromEntries(r.map((x) => [x.prospecto_id, x.motivo]));
  const ev = JSON.stringify(await t.q(`select prospecto_id = $1 as es1, tipo, momento from public.prospectos_eventos order by momento`, [p1]));
  if (por[p1] !== "no_vino") throw new Error(ev + " R=" + JSON.stringify(r)); assert.equal(por[p2], "no_volvio"); assert.equal(por[p3], undefined);
  await evento(p1, "contactado", 0);
  const r2 = await como(u.rec.id, async () => (await t.q(`select public.interesados_sin_seguimiento($1) r`, [t.g]))[0].r);
  assert.ok(!r2.some((x) => x.prospecto_id === p1), "si se le vuelve a escribir, sale de la lista");
});
