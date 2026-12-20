// TV del gimnasio (etapa 13): bloques rotativos, privacidad, salir del ranking, modo noche, elegir bloques, otro club sin acceso.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, sede2, socio, socio2, tv, tokTv, tv2, tokTv2;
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
const llave = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'tv_2',$2,now(),now()) on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const bloques = (tok) => anonimo(async () => (await t.q(`select public.tv_bloques($1) r`, [tok]))[0].r);
async function nuevaTv(gym, sede, nombre) {
  const tok = `tok-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
  const [{ id }] = await t.q(`insert into public.pantallas_tv (gimnasio_id, sede_id, nombre, token_hash, modo, creado_por) values ($1,$2,$3, encode(extensions.digest($4,'sha256'),'hex'), 'clases', $5) returning id`, [gym, sede, nombre, tok, (gym === t.g ? u.duena : u.duena2).eq]);
  return { id, tok };
}
const entrada = (sid, dias) => t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto)
  select $1,$2,$3, (now() at time zone 'America/Argentina/Buenos_Aires')::date::timestamp at time zone 'America/Argentina/Buenos_Aires' + make_interval(hours => 8 + n), 'recepcion','entro','verde','deuda de $ 9.999','Debe $ 9.999' from generate_series(0, $4 - 1) n`, [t.g, t.sede, sid, dias]);

before(async () => {
  t = await abrir("prueba-tv-2");
  u.duena = await persona("dueno", "Dueña"); u.rec = await persona("recepcion", "Rec"); u.duena2 = null;
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  [{ id: sede2 }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'Sede del otro') returning id`, [g2]);
  ({ id: tv, tok: tokTv } = await nuevaTv(t.g, t.sede, "TV sala")); ({ id: tv2, tok: tokTv2 } = await nuevaTv(g2, sede2, "TV otro"));
  const [{ id: uid }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`socio${Math.random()}@ejemplo.invalid`]);
  socio = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono, usuario_id, fecha_nacimiento) values ($1,'Lucía','Gómez','+54387444' || floor(random()*9000+1000)::int, $2, (now() at time zone 'America/Argentina/Buenos_Aires')::date - interval '30 years') returning id`, [t.g, uid]))[0].id;
  socio2 = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,'Pedro','Ruiz','+54387333' || floor(random()*9000+1000)::int) returning id`, [t.g]))[0].id;
  await t.q(`insert into public.socios (gimnasio_id, nombre, telefono) select $1, 'Ajeno', '+54387222' || floor(random()*9000+1000)::int where false`, [g2]);
  u.socio = { id: uid };
  await entrada(socio, 2); await entrada(socio2, 1);
  await t.q(`insert into public.novedades_gimnasio (gimnasio_id, texto, desde, hasta, creado_por) values ($1, 'Promo de verano: 2x1 en pases', now() - interval '1 day', now() + interval '5 days', $2)`, [t.g, u.duena.eq]);
});
after(async () => t && t.cerrar());

test("sin la llave no manda nada; con la llave rota constantes, cumpleaños y novedades sin plata ni deuda", async () => {
  await llave(false); assert.deepEqual(await bloques(tokTv), { activa: false });
  await llave(true);
  await anonimo(() => t.falla(() => t.q(`select public.tv_bloques('token-inventado')`), /no está autorizada/));
  const b = await bloques(tokTv);
  assert.equal(b.activa, true); assert.equal(b.noche, false);
  // (Los socios de prueba de la base traen entradas propias del mes: se mira a los de este test, no el primer lugar de toda la lista.)
  const lu = b.constantes.find((c) => c.nombre === "Lucía G."), pe = b.constantes.find((c) => c.nombre === "Pedro R.");
  assert.ok(lu && pe, "con nombre e inicial");
  assert.equal(lu.veces, 1, "cuenta días distintos, no entradas");
  assert.equal(pe.veces, 1);
  assert.deepEqual(b.cumples, ["Lucía G."]);
  assert.equal(b.novedades[0], "Promo de verano: 2x1 en pases");
  const texto = JSON.stringify(b);
  assert.ok(!/9\.999|deuda|debe|\$/i.test(texto.replace(/Promo de verano: 2x1 en pases/, "")), "nada de plata ni deuda");
  assert.ok(!/Gómez|Ruiz/.test(texto), "solo la inicial del apellido");
});

test("el socio puede salir del ranking y solo él; el modo noche y los bloques elegidos se respetan", async () => {
  await llave(true);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'app_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_salir_ranking($1, true)`, [socio]), /./));
  await como(u.socio.id, () => t.q(`select public.guardar_salir_ranking($1, true)`, [socio]));
  const b = await bloques(tokTv);
  assert.ok(!b.constantes.some((x) => x.nombre === "Lucía G."), "quien sale del ranking no aparece");
  await como(u.socio.id, () => t.q(`select public.guardar_salir_ranking($1, false)`, [socio]));
  assert.ok((await bloques(tokTv)).constantes.some((x) => x.nombre === "Lucía G."), "puede volver");
  await como(u.rec.id, () => t.falla(() => t.q(`select public.configurar_tv_bloques($1,$2,array['clase'])`, [t.g, tv]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.configurar_tv_bloques($1,$2,array['inventado'])`, [t.g, tv]), /bloque válido/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.configurar_tv_bloques($1,$2,array['clase'], '22:00')`, [t.g, tv]), /desde y hasta/));
  await como(u.duena.id, () => t.q(`select public.configurar_tv_bloques($1,$2,array['clase','novedades'])`, [t.g, tv]));
  const solo = await bloques(tokTv);
  assert.deepEqual(solo.bloques, ["clase", "novedades"]); assert.deepEqual(solo.constantes, []); assert.deepEqual(solo.cumples, []);
  await como(u.duena.id, () => t.q(`select public.configurar_tv_bloques($1,$2,array['clase'], '00:00', '23:59:59', 20)`, [t.g, tv]));
  assert.equal((await bloques(tokTv)).noche, true, "en horario de noche la TV lo dice");
  await como(u.duena.id, () => t.q(`select public.configurar_tv_bloques($1,$2,array['clase'], '00:00', '00:00:01', 20)`, [t.g, tv]));
  assert.equal((await bloques(tokTv)).noche, false, "fuera del horario de noche, no");
});

test("dos clubes: la TV de otro club no ve nada de este y no se puede configurar desde afuera", async () => {
  await llave(true); await llave(true, g2);
  const b2 = await bloques(tokTv2);
  assert.deepEqual(b2.constantes, []); assert.deepEqual(b2.novedades, []); assert.deepEqual(b2.cumples, []);
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.configurar_tv_bloques($1,$2,array['clase'])`, [t.g, tv]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.configurar_tv_bloques($1,$2,array['clase'])`, [g2, tv]), /no existe/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.ajustes_tv_gimnasio($1)`, [t.g]), /Sin permiso/));
  const lista = (await como(u.duena.id, () => t.q(`select public.ajustes_tv_gimnasio($1) r`, [t.g])))[0].r;
  assert.ok(lista.some((x) => x.tv_id === tv) && !lista.some((x) => x.tv_id === tv2));
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.tv_ajustes`), /permission denied/));
});
