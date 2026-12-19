// TV 3 (etapa 15 · C17): vincular con código de 6 dígitos (y el link viejo sigue), promos propias, ranking por días distintos, otro gimnasio y roles.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, host, host2, sede2, socio, socio2;
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, nombre, rol]);
  return id;
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
async function anonimo(fn) { await t.db.query("set role anon"); try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); } }
const llave = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'tv_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const nuevo = (h) => anonimo(async () => (await t.q(`select public.tv_codigo_nuevo($1) r`, [h]))[0].r);
const cestado = (tok) => anonimo(async () => (await t.q(`select public.tv_codigo_estado($1) r`, [tok]))[0].r);
const bloques = (tok) => anonimo(async () => (await t.q(`select public.tv_bloques_2($1) r`, [tok]))[0].r);

before(async () => {
  t = await abrir("prueba-tv-3");
  u.duena = await persona("dueno", "Dueña"); u.enc = await persona("encargado", "Enc"); u.rec = await persona("recepcion", "Rec"); u.profe = await persona("profe", "Profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  host = `t3-${Math.random().toString(36).slice(2, 8)}.localhost`; host2 = `t3b-${Math.random().toString(36).slice(2, 8)}.localhost`;
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [t.g, host]);
  await t.q(`insert into public.dominios_gimnasio (gimnasio_id, host, tipo) values ($1,$2,'subdominio')`, [g2, host2]);
  [{ id: sede2 }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'Sede del otro') returning id`, [g2]);
  socio = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,'Lucía','Gómez','+54387555' || floor(random()*9000+1000)::int) returning id`, [t.g]))[0].id;
  socio2 = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,'Pedro','Rojas','+54387556' || floor(random()*9000+1000)::int) returning id`, [t.g]))[0].id;
  await llave(true); await llave(true, g2);
});
after(async () => t && t.cerrar());

test("código de 6 dígitos: la TV lo pide, el equipo lo vincula una sola vez y solo en su gimnasio; sin la llave no hay código", async () => {
  await llave(false);
  await anonimo(() => t.falla(() => t.q(`select public.tv_codigo_nuevo($1)`, [host]), /no está disponible/));
  await llave(true);
  await anonimo(() => t.falla(() => t.q(`select public.tv_codigo_nuevo('no-existe.localhost')`), /no está disponible/));
  const a = await nuevo(host);
  assert.match(a.codigo, /^\d{6}$/);
  assert.deepEqual(await cestado(a.token), { vinculada: false });
  await como(u.rec, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Sala')`, [t.g, a.codigo, t.sede]), /Sin permiso/));
  await como(u.profe, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Sala')`, [t.g, a.codigo, t.sede]), /Sin permiso/));
  await como(u.duena2, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Sala')`, [t.g, a.codigo, t.sede]), /Sin permiso/));
  await como(u.duena2, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Sala')`, [g2, a.codigo, sede2]), /no existe o ya venció/));
  await como(u.enc, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Sala')`, [t.g, a.codigo, sede2]), /sede no es de este gimnasio/));
  await como(u.enc, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, '  ')`, [t.g, a.codigo, t.sede]), /nombre/));
  await como(u.enc, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, '000000x', $2, 'Sala')`, [t.g, t.sede]), /no existe o ya venció/));
  const id = (await como(u.enc, () => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Sala de spinning') r`, [t.g, a.codigo, t.sede])))[0].r;
  assert.ok(id);
  await como(u.enc, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Otra')`, [t.g, a.codigo, t.sede]), /no existe o ya venció/));
  assert.deepEqual(await cestado(a.token), { vinculada: true });
  // la TV ya vinculada recibe sus bloques con el MISMO token (como la del link viejo)
  const b = await bloques(a.token);
  assert.equal(b.activa, true);
  await anonimo(() => t.falla(() => t.q(`select public.tv_codigo_estado('inventado')`), /venció/));
  // un código vencido no se puede vincular
  const v = await nuevo(host);
  await t.q(`update public.tv_codigos set creado_en = now() - interval '20 minutes' where token_hash = encode(extensions.digest($1, 'sha256'), 'hex')`, [v.token]);
  await como(u.enc, () => t.falla(() => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Tarde')`, [t.g, v.codigo, t.sede]), /no existe o ya venció/));
  // el link de siempre (crear_tv) sigue andando y da bloques igual
  const viejo = await como(u.enc, async () => (await t.q(`select public.crear_tv($1, $2, 'Con link') r`, [t.g, t.sede]))[0].r);
  assert.equal((await bloques(viejo.token)).activa, true);
  assert.equal((await t.q(`select count(*)::int n from public.pantallas_tv where gimnasio_id = $1 and revocada_en is null`, [g2]))[0].n, 0, "el otro club no recibió nada");
});

test("promos: título, precio, hasta cuándo e imagen; solo vigentes; vacío no se dibuja; roles y otro club", async () => {
  const a = await nuevo(host);
  const tvid = (await como(u.enc, () => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Hall') r`, [t.g, a.codigo, t.sede])))[0].r;
  await como(u.enc, () => t.q(`select public.configurar_tv_bloques_2($1, $2, array['clase','promos'], null, null, 10)`, [t.g, tvid]));
  assert.deepEqual((await bloques(a.token)).promos, [], "sin promos, el bloque viene vacío");
  await como(u.rec, () => t.falla(() => t.q(`select public.guardar_tv_promo($1, null, 'Promo', 1000, null, null)`, [t.g]), /Sin permiso/));
  await como(u.duena2, () => t.falla(() => t.q(`select public.guardar_tv_promo($1, null, 'Promo', 1000, null, null)`, [t.g]), /Sin permiso/));
  await como(u.enc, () => t.falla(() => t.q(`select public.guardar_tv_promo($1, null, '', 1000, null, null)`, [t.g]), /título/));
  await como(u.enc, () => t.falla(() => t.q(`select public.guardar_tv_promo($1, null, 'Promo', -5, null, null)`, [t.g]), /negativo/));
  await como(u.enc, () => t.falla(() => t.q(`select public.guardar_tv_promo($1, null, 'Promo', 1000, null, 'javascript:alert(1)')`, [t.g]), /https/));
  const p1 = (await como(u.enc, () => t.q(`select public.guardar_tv_promo($1, null, '2x1 en pilates', 18000, (now() + interval '3 days')::date, 'https://ejemplo.invalid/pilates.jpg') r`, [t.g])))[0].r;
  const p2 = (await como(u.enc, () => t.q(`select public.guardar_tv_promo($1, null, 'Vencida', 5000, (now() - interval '3 days')::date, null) r`, [t.g])))[0].r;
  const hoy = (await bloques(a.token)).promos;
  assert.equal(hoy.length, 1, "la vencida no aparece");
  assert.equal(hoy[0].titulo, "2x1 en pilates"); assert.equal(Number(hoy[0].precio), 18000); assert.ok(hoy[0].hasta); assert.match(hoy[0].imagen_url, /^https:/);
  // el panel (también el profe) las ve, con la vencida marcada
  const panel = (await como(u.profe, () => t.q(`select public.tv_promos_panel($1) r`, [t.g])))[0].r;
  assert.equal(panel.length, 2); assert.equal(panel.find((x) => x.id === p2).vencida, true);
  await como(u.duena2, () => t.falla(() => t.q(`select public.tv_promos_panel($1)`, [t.g]), /Sin permiso/));
  // editar y quitar con filas afectadas
  await como(u.enc, () => t.q(`select public.guardar_tv_promo($1, $2, '2x1 en pilates y yoga', 18000, null, null)`, [t.g, p1]));
  assert.equal((await bloques(a.token)).promos[0].titulo, "2x1 en pilates y yoga");
  await como(u.duena2, () => t.falla(() => t.q(`select public.quitar_tv_promo($1, $2)`, [g2, p1]), /no existe o ya se sacó/));
  await como(u.enc, () => t.q(`select public.quitar_tv_promo($1, $2)`, [t.g, p1]));
  await como(u.enc, () => t.falla(() => t.q(`select public.quitar_tv_promo($1, $2)`, [t.g, p1]), /no existe o ya se sacó/));
  assert.deepEqual((await bloques(a.token)).promos, []);
  // otro club: nunca ve las promos de éste
  const a2 = await nuevo(host2);
  await como(u.duena2, () => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Otra')`, [g2, a2.codigo, sede2]));
  assert.deepEqual((await bloques(a2.token)).promos ?? [], []);
  // sin elegir el bloque, no se manda
  await como(u.enc, () => t.q(`select public.guardar_tv_promo($1, null, 'Otra promo', 100, null, null)`, [t.g]));
  await como(u.enc, () => t.q(`select public.configurar_tv_bloques_2($1, $2, array['clase'], null, null, 10)`, [t.g, tvid]));
  assert.deepEqual((await bloques(a.token)).promos, []);
  await como(u.enc, () => t.falla(() => t.q(`select public.configurar_tv_bloques_2($1, $2, array['inventado'], null, null, 10)`, [t.g, tvid]), /bloque válido/));
  await como(u.enc, () => t.falla(() => t.q(`select public.configurar_tv_bloques_2($1, $2, array['clase'], null, null, 2)`, [t.g, tvid]), /5 a 60/));
});

test("el ranking cuenta días DISTINTOS, no entradas", async () => {
  const a = await nuevo(host);
  const tvid = (await como(u.enc, () => t.q(`select public.tv_vincular_codigo($1, $2, $3, 'Rank') r`, [t.g, a.codigo, t.sede])))[0].r;
  await como(u.enc, () => t.q(`select public.configurar_tv_bloques_2($1, $2, array['clase','constantes'], null, null, 10)`, [t.g, tvid]));
  const ing = (s, horas) => t.q(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto) values ($1,$2,$3, date_trunc('month', now()) + $4 * interval '1 hour', 'recepcion', 'entro', 'verde', 'ok', 'ok')`, [t.g, t.sede, s, horas]);
  // Lucía: 4 entradas el mismo día (1 día). Pedro: 2 entradas en 2 días distintos (2 días).
  for (const h of [12, 13, 14, 15]) await ing(socio, h);
  await ing(socio2, 12); await ing(socio2, 36);
  const r = (await bloques(a.token)).constantes;
  const lu = r.find((x) => x.nombre.startsWith("Lucía")), pe = r.find((x) => x.nombre.startsWith("Pedro"));
  assert.equal(lu.veces, 1, "cuatro entradas el mismo día cuentan 1 día");
  assert.equal(pe.veces, 2);
  assert.ok(r.findIndex((x) => x.nombre.startsWith("Pedro")) < r.findIndex((x) => x.nombre.startsWith("Lucía")), "Pedro (2 días) va antes que Lucía (1 día)");
});
