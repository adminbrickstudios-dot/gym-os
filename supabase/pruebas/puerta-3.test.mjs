// Puerta 3 (etapa 15 · C15): chips sin plata ni plan, reposo/sonido, el rojo de la recepción, la espera, y otro club.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, host, host2, socio, sede2;
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eq }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gym ?? t.g, id, nombre, rol]);
  return { id, eq };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
async function anonimo(fn) { await t.db.query("set role anon"); try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); } }
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'puerta_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const nueva = (h) => anonimo(async () => (await t.q(`select public.puerta_pantalla_nueva($1) r`, [h]))[0].r);
const estado = (tok) => anonimo(async () => (await t.q(`select public.puerta_pantalla_estado_2($1) r`, [tok]))[0].r);
const entrada = (color, resultado = "entro", hace = "0 seconds") => t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto) values ($1,$2,$3, now() - $4::interval, 'recepcion', $5, $6, 'deuda de $ 55.000', 'Debe $ 55.000') returning id`, [t.g, t.sede, socio, hace, resultado, color]);

before(async () => {
  t = await abrir("prueba-puerta-3");
  u.duena = await persona("dueno", "Dueña"); u.rec = await persona("recepcion", "Rec"); u.profe = await persona("profe", "Profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  host = `e3-${Math.random().toString(36).slice(2, 8)}.localhost`; host2 = `e3b-${Math.random().toString(36).slice(2, 8)}.localhost`;
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [t.g, host]);
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [g2, host2]);
  [{ id: sede2 }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'Sede del otro') returning id`, [g2]);
  socio = (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono) values ($1,'Lucía Gómez','+54387555' || floor(random()*9000+1000)::int) returning id`, [t.g]))[0].id;
  await prender(true); await prender(true, g2);
});
after(async () => t && t.cerrar());

async function vinculada(h = host, g = t.g, sede = t.sede, quien = u.rec) {
  const a = await nueva(h);
  await como(quien.id, () => t.q(`select public.vincular_pantalla_puerta($1, $2, $3, 'Monitor')`, [g, a.codigo, sede]));
  return a.token;
}

test("reposo y sonido: los cambia el equipo de la sede, se validan y el otro club no puede", async () => {
  const tok = await vinculada();
  const id = (await t.q(`select id from public.pantallas_puerta where gimnasio_id = $1 and vinculada_en is not null limit 1`, [t.g]))[0].id;
  await como(u.profe.id, () => t.falla(() => t.q(`select public.ajustar_pantalla_puerta($1, $2, 5, false)`, [t.g, id]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.ajustar_pantalla_puerta($1, $2, 5, false)`, [t.g, id]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.ajustar_pantalla_puerta($1, $2, 5, false)`, [g2, id]), /no existe o ya estaba desvinculada/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.ajustar_pantalla_puerta($1, $2, 2, false)`, [t.g, id]), /3 a 60/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.ajustar_pantalla_puerta($1, $2, 5, null)`, [t.g, id]), /Elegí/));
  await como(u.rec.id, () => t.q(`select public.ajustar_pantalla_puerta($1, $2, 20, false)`, [t.g, id]));
  const l = (await como(u.rec.id, () => t.q(`select public.pantallas_puerta_gimnasio_2($1) r`, [t.g])))[0].r;
  assert.deepEqual([l[0].reposo_segundos, l[0].sonido], [20, false]);
  const e = await estado(tok);
  assert.deepEqual([e.reposo_segundos, e.sonido], [20, false]);
  // con 20 s de reposo, una entrada de hace 15 s sigue en pantalla
  await entrada("verde", "entro", "15 seconds");
  assert.ok((await estado(tok)).ultimo, "dentro de la ventana de reposo elegida");
  await t.q(`update public.ingresos set anulado_en = now(), anulado_motivo = 'prueba' where socio_id = $1 and anulado_en is null`, [socio]);
});

test("chips verdes: racha y clase de hoy; nunca fecha de cuota, plata ni plan", async () => {
  const tok = await vinculada();
  await t.q(`update public.ingresos set anulado_en = now(), anulado_motivo = 'prueba' where socio_id = $1 and anulado_en is null`, [socio]);
  // racha: entradas en 3 semanas seguidas
  for (const d of ["0 days", "7 days", "14 days"]) await entrada("verde", "entro", d === "0 days" ? "0 seconds" : d).then(async (r) => t.q(`update public.ingresos set momento = now() - $2::interval where id = $1`, [r[0].id, d]));
  await t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto) values ($1,$2,$3, now(), 'recepcion', 'entro', 'verde', 'ok', 'ok')`, [t.g, t.sede, socio]);
  const e = await estado(tok);
  assert.equal(e.ultimo.estado, "pasa");
  assert.ok(e.ultimo.chips.some((c) => c.tipo === "racha" && /semanas seguidas/.test(c.texto)), "la racha aparece");
  assert.equal("hasta" in e.ultimo, false, "ya no se manda hasta cuándo está al día");
  const texto = JSON.stringify(e);
  assert.ok(!/55\.000|deuda|Debe|\$|cuota|plan|vence/i.test(texto), "ningún chip habla de plata ni de plan");
  await t.q(`update public.ingresos set anulado_en = now(), anulado_motivo = 'prueba' where socio_id = $1 and anulado_en is null`, [socio]);
});

test("el rojo también cuando la recepción busca a alguien que no puede pasar; solo si de verdad no puede", async () => {
  const tok = await vinculada();
  await t.q(`update public.ingresos set anulado_en = now(), anulado_motivo = 'prueba' where socio_id = $1 and anulado_en is null`, [socio]);
  assert.equal((await estado(tok)).ultimo, null);
  // un socio sin cobertura no puede pasar
  await como(u.rec.id, () => t.q(`select public.avisar_puerta_rojo($1, $2, $3)`, [t.g, t.sede, socio]));
  const e = await estado(tok);
  assert.equal(e.ultimo?.estado, "no_pasa"); assert.equal(e.ultimo.nombre, null);
  assert.ok(!/55\.000|deuda|Debe|\$/i.test(JSON.stringify(e)), "el rojo no dice por qué");
  // otro club y roles sin permiso: error
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.avisar_puerta_rojo($1, $2, $3)`, [t.g, t.sede, socio]), /Sin permiso/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.avisar_puerta_rojo($1, $2, $3)`, [t.g, t.sede, socio]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.avisar_puerta_rojo($1, $2, $3)`, [g2, sede2, socio]), /Sin permiso o socio/));
  // la pantalla de otro club no lo ve
  const tok2 = await vinculada(host2, g2, sede2, u.duena2);
  assert.equal((await estado(tok2)).ultimo, null);
});

test("la espera contesta enseguida cuando ya hay algo nuevo y al tope de tiempo si no", async () => {
  const tok = await vinculada();
  await t.q(`update public.ingresos set anulado_en = now(), anulado_motivo = 'prueba' where socio_id = $1 and anulado_en is null`, [socio]);
  const a = Date.now();
  const e = await anonimo(async () => (await t.q(`select public.puerta_pantalla_esperar($1, 'otro-id', 5000) r`, [tok]))[0].r);
  assert.ok(Date.now() - a < 1000, "con algo distinto de lo visto contesta al instante");
  assert.equal(e.vinculada, true);
  const b = Date.now();
  const visto = e.ultimo?.id ?? null;
  await anonimo(async () => t.q(`select public.puerta_pantalla_esperar($1, $2, 300) r`, [tok, visto]));
  assert.ok(Date.now() - b >= 250 && Date.now() - b < 1500, "sin cambios espera hasta el tope y contesta");
  await anonimo(() => t.falla(() => t.q(`select public.puerta_pantalla_esperar('token-inventado', null, 200)`), /ya no está vinculada/));
});

test("sin la llave nada funciona", async () => {
  await prender(false);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.pantallas_puerta_gimnasio_2($1)`, [t.g]), /no está prendida/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.avisar_puerta_rojo($1, $2, $3)`, [t.g, t.sede, socio]), /no está prendida/));
  await prender(true);
});
