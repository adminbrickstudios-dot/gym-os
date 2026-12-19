// Interesados (etapa 9): campañas con código, link público /i/{codigo}, inversión y costo por socio; llave, permisos y dos clubes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, host, host2;
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, nombre, rol]);
  return { id };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
async function anonimo(fn) {
  await t.db.query("set role anon");
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); }
}
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'interesados_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const lead = (h, cod, nom, tel) => t.q(`select public.interesado_por_campana($1,$2,$3,$4) r`, [h, cod, nom, tel]);

before(async () => {
  t = await abrir("prueba-interesados-2");
  u.duena = await persona("dueno", "Dueña"); u.enc = await persona("encargado", "Enc"); u.rec = await persona("recepcion", "Rec");
  host = `e9-${Math.random().toString(36).slice(2, 8)}.localhost`; host2 = `e9b-${Math.random().toString(36).slice(2, 8)}.localhost`;
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [t.g, host]);
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [g2, host2]);
});
after(async () => t && t.cerrar());

test("sin la llave nada funciona; con la llave, la recepción tampoco administra", async () => {
  await prender(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_campana_interesados($1, null, 'IG bio', 'instagram')`, [t.g]), /no está prendida|llave|función/i));
  await prender(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_campana_interesados($1, null, 'IG bio', 'instagram')`, [t.g]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.campanas_interesados_resumen($1)`, [t.g]), /./));
  await como(u.enc.id, () => t.falla(() => t.q(`select public.guardar_inversion_campana($1, 'A1', current_date, 1000)`, [t.g]), /Sin permiso/));
});

test("campañas: código solo, código propio, validaciones y dos clubes", async () => {
  await prender(true);
  const [{ c: c1 }] = await como(u.enc.id, () => t.q(`select public.guardar_campana_interesados($1, null, 'Bio de Instagram', 'instagram') c`, [t.g]));
  const [{ c: c2 }] = await como(u.enc.id, () => t.q(`select public.guardar_campana_interesados($1, null, 'Anuncio verano', 'anuncio') c`, [t.g]));
  assert.equal(c1, "A1"); assert.equal(c2, "A2");
  const [{ c: c3 }] = await como(u.duena.id, () => t.q(`select public.guardar_campana_interesados($1, ' verano26 ', 'Flyer', 'otro') c`, [t.g]));
  assert.equal(c3, "VERANO26");
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_campana_interesados($1, 'a b', 'X', 'otro')`, [t.g]), /sin espacios/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_campana_interesados($1, null, '', 'otro')`, [t.g]), /nombre/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_campana_interesados($1, null, 'X', 'tiktok')`, [t.g]), /por dónde/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_campana_interesados($1, null, 'X', 'otro')`, [g2]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.campanas_interesados_resumen($1)`, [g2]), /./));
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.campanas_interesados`), /permission denied/));
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.inversion_campana`), /permission denied/));
});

test("link público: crea el interesado con su campaña, no duplica, respeta el club y la llave", async () => {
  await prender(true);
  assert.equal((await anonimo(() => lead(host, "a1", "Lucía Pérez", "387 555 1234")))[0].r.ok, true);
  const [p] = await t.q(`select campana, origen, estado, nombre from public.prospectos where gimnasio_id = $1 and nombre = 'Lucía Pérez'`, [t.g]);
  assert.equal(p.campana, "A1"); assert.equal(p.origen, "instagram"); assert.equal(p.estado, "nuevo");
  const rep = (await anonimo(() => lead(host, "A2", "Lucía P.", "+54 9 387 555 1234")))[0].r;
  assert.equal(rep.repetido, true);
  assert.equal((await t.q(`select count(*)::int c from public.prospectos where gimnasio_id = $1 and nombre like 'Luc%'`, [t.g]))[0].c, 1, "el mismo teléfono no se duplica");
  assert.equal((await t.q(`select campana from public.prospectos where gimnasio_id = $1 and nombre like 'Luc%'`, [t.g]))[0].campana, "A1", "la primera campaña no se pisa");
  await anonimo(() => t.falla(() => lead(host, "ZZZ", "Ana", "387 555 9999"), /no está disponible/));
  await anonimo(() => t.falla(() => lead(host, "A1", "", "387 555 9999"), /nombre/));
  await anonimo(() => t.falla(() => lead(host, "A1", "Ana", "abc"), /WhatsApp/));
  await anonimo(() => t.falla(() => lead("no-existe.localhost", "A1", "Ana", "387 555 9999"), /gimnasio/));
  // La campaña A1 es de este club: usarla desde el dominio de otro club (que ni la tiene ni tiene la llave) no funciona.
  await anonimo(() => t.falla(() => lead(host2, "A1", "Ana", "387 555 9999"), /no está disponible/));
  await prender(false);
  await anonimo(() => t.falla(() => lead(host, "A1", "Ana", "387 555 9999"), /no está disponible/));
  await prender(true);
  await como(u.duena.id, () => t.q(`select public.guardar_campana_interesados($1, 'A2', 'Anuncio verano', 'anuncio', false)`, [t.g]));
  await anonimo(() => t.falla(() => lead(host, "A2", "Ana", "387 555 9999"), /no está disponible/));
  await como(u.duena.id, () => t.q(`select public.guardar_campana_interesados($1, 'A2', 'Anuncio verano', 'anuncio', true)`, [t.g]));
});

test("inversión y costo por socio: solo la dueña carga; el costo sale de lo invertido sobre los socios", async () => {
  await prender(true);
  await como(u.duena.id, () => t.q(`select public.guardar_inversion_campana($1, 'A2', '2026-11-17', 50000)`, [t.g]));   // cae en el 1° del mes
  await como(u.duena.id, () => t.q(`select public.guardar_inversion_campana($1, 'A2', '2026-12-05', 30000)`, [t.g]));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_inversion_campana($1, 'NOEXISTE', '2026-12-01', 1)`, [t.g]), /no existe/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_inversion_campana($1, 'A2', '2026-12-01', 999999999999)`, [t.g]), /grande/));
  for (const [i, est] of ["socio", "socio", "vino", "nuevo"].entries())
    await t.q(`insert into public.prospectos (gimnasio_id, nombre, telefono, origen, campana, estado) values ($1,$2,$3,'anuncio','A2',$4)`, [t.g, `Lead ${i}`, `+5438755500${i}0`, est]);
  const r = (await como(u.enc.id, () => t.q(`select public.campanas_interesados_resumen($1) r`, [t.g])))[0].r;
  const a2 = r.find((x) => x.codigo === "A2");
  assert.equal(a2.consultas, 4); assert.equal(a2.vinieron, 3); assert.equal(a2.socios, 2);
  assert.equal(Number(a2.invertido), 80000); assert.equal(Number(a2.costo_por_socio), 40000);
  assert.equal(Number(a2.meses["2026-11"]), 50000);
  const a1 = r.find((x) => x.codigo === "A1");
  assert.equal(a1.costo_por_socio, null, "sin socios o sin inversión no se inventa un costo");
  await como(u.duena.id, () => t.q(`select public.guardar_inversion_campana($1, 'A2', '2026-11-01', 0)`, [t.g]));
  const r2 = (await como(u.duena.id, () => t.q(`select public.campanas_interesados_resumen($1) r`, [t.g])))[0].r;
  assert.equal(Number(r2.find((x) => x.codigo === "A2").invertido), 30000);
});
