// Pantalla de la puerta (etapa 2): vincular con código, los 4 estados, privacidad del rojo, revocar y pantalla de otro club.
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
const estado = (tok) => anonimo(async () => (await t.q(`select public.puerta_pantalla_estado($1) r`, [tok]))[0].r);
const anular = () => t.q(`update public.ingresos set anulado_en = now(), anulado_motivo = 'prueba' where socio_id = $1 and anulado_en is null`, [socio]);
const entrada = (color, resultado = "entro", hace = "0 seconds") => t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto) values ($1,$2,$3, now() - $6::interval, 'recepcion', $4, $5, 'deuda de $ 55.000', 'Debe $ 55.000') returning id`, [t.g, t.sede, socio, resultado, color, hace]);

before(async () => {
  t = await abrir("prueba-puerta-2");
  u.duena = await persona("dueno", "Dueña"); u.rec = await persona("recepcion", "Rec"); u.profe = await persona("profe", "Profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  host = `e2-${Math.random().toString(36).slice(2, 8)}.localhost`; host2 = `e2b-${Math.random().toString(36).slice(2, 8)}.localhost`;
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [t.g, host]);
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [g2, host2]);
  [{ id: sede2 }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'Sede del otro') returning id`, [g2]);
  socio = (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono) values ($1,'Lucía Gómez','+54387555' || floor(random()*9000+1000)::int) returning id`, [t.g]))[0].id;
  await t.q(`insert into public.coberturas (gimnasio_id, socio_id, desde, hasta, origen) select $1, $2, now() - interval '5 days', now() + interval '20 days', 'manual' where exists (select 1) and false`, [t.g, socio]).catch(() => {});
});
after(async () => t && t.cerrar());

test("sin la llave no hay pantalla; el código se vincula una sola vez y solo desde el propio club", async () => {
  await prender(true, g2);
  await prender(false);
  await anonimo(() => t.falla(() => t.q(`select public.puerta_pantalla_nueva($1)`, [host]), /no está disponible/));
  await prender(true);
  await anonimo(() => t.falla(() => t.q(`select public.puerta_pantalla_nueva($1)`, ["no-existe.localhost"]), /no está disponible/));
  const a = await nueva(host);
  assert.match(a.codigo, /^\d{6}$/);
  assert.deepEqual(await estado(a.token), { vinculada: false });
  await como(u.profe.id, () => t.falla(() => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [t.g, a.codigo, t.sede]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [t.g, a.codigo, t.sede]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [g2, a.codigo, sede2]), /no existe o ya venció/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [t.g, a.codigo, sede2]), /sede de este gimnasio/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.vincular_pantalla_puerta($1, '000000x', $2)`, [t.g, t.sede]), /no existe o ya venció/));
  await como(u.rec.id, () => t.q(`select public.vincular_pantalla_puerta($1, $2, $3, 'Monitor de la puerta')`, [t.g, a.codigo, t.sede]));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [t.g, a.codigo, t.sede]), /no existe o ya venció/));
  const e = await estado(a.token);
  assert.equal(e.vinculada, true); assert.equal(e.ultimo, null);
  assert.equal(e.sede.length > 0, true);
  await anonimo(() => t.falla(() => t.q(`select public.puerta_pantalla_estado('token-inventado')`), /ya no está vinculada/));
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.pantallas_puerta`), /permission denied/));
});

test("los estados: verde, amarillo, rojo (sin motivo ni plata), congelado y vuelta al reposo", async () => {
  await prender(true);
  const a = await nueva(host); await como(u.rec.id, () => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [t.g, a.codigo, t.sede]));
  const casos = [["verde", "entro", "pasa"], ["amarillo", "entro_modo_aviso", "pasa_aviso"], ["rojo", "rechazado", "no_pasa"], ["gris", "rechazado", "no_pasa"]];
  for (const [color, res, esperado] of casos) {
    await anular();
    await entrada(color, res);
    const e = await estado(a.token);
    const quedo = color === "gris" ? ["congelado", "no_pasa"] : [esperado];
    assert.ok(quedo.includes(e.ultimo.estado), `${color}/${res} dio ${e.ultimo.estado}`);
    if (e.ultimo.estado === "no_pasa" || e.ultimo.estado === "congelado") {
      assert.equal(e.ultimo.nombre, null, "el rojo no dice el nombre");
      const texto = JSON.stringify(e);
      assert.ok(!/55\.000|deuda|Debe|\$/i.test(texto), "el rojo nunca incluye motivos ni montos");
    } else assert.equal(e.ultimo.nombre, "Lucía");
  }
  // Vuelve sola al reposo: una entrada de hace un minuto ya no se muestra.
  await anular(); await entrada("verde", "entro", "1 minute");
  const reposo = await estado(a.token);
  assert.equal(reposo.ultimo, null);
  assert.ok(reposo.entrenando >= 1, "el reposo cuenta cuántos entrenan");
});

test("dos clubes: la pantalla de otro club no ve esta puerta, y desvincular corta el acceso", async () => {
  await prender(true); await prender(true, g2);
  const a = await nueva(host); await como(u.rec.id, () => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [t.g, a.codigo, t.sede]));
  const b = await nueva(host2); await como(u.duena2.id, () => t.q(`select public.vincular_pantalla_puerta($1, $2, $3)`, [g2, b.codigo, sede2]));
  await anular(); await entrada("verde");
  assert.equal((await estado(a.token)).ultimo.estado, "pasa");
  assert.equal((await estado(b.token)).ultimo, null, "la pantalla del otro club no ve entradas de este");
  const lista = (await como(u.rec.id, () => t.q(`select public.pantallas_puerta_gimnasio($1) r`, [t.g])))[0].r;
  assert.ok(lista.length >= 1 && lista.every((x) => x.sede));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.desvincular_pantalla_puerta($1, $2)`, [t.g, lista[0].id]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.desvincular_pantalla_puerta($1, $2)`, [g2, lista[0].id]), /no existe o ya estaba/));
  for (const x of lista) await como(u.duena.id, () => t.q(`select public.desvincular_pantalla_puerta($1, $2)`, [t.g, x.id]));
  assert.equal((await como(u.rec.id, () => t.q(`select public.pantallas_puerta_gimnasio($1) r`, [t.g])))[0].r.length, 0);
  await anonimo(() => t.falla(() => t.q(`select public.puerta_pantalla_estado($1)`, [a.token]), /ya no está vinculada/));
});
