// Etapa 19 · 1b.4 y 1b.5: papelera de 30 días, archivar y restaurar en lote, lista para exportar e importar con vista previa.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, ids = {};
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
const rpc = (uid, sql, params) => como(uid, async () => (await t.q(sql, params))[0].r);

before(async () => {
  t = await abrir("prueba-papelera-listas");
  u.duena = await persona("dueno"); u.enc = await persona("encargado"); u.rec = await persona("recepcion");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  const ins = async (sql, p) => (await t.q(sql, p))[0].id;
  ids.plan = await ins(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia','Plan PL1',1,'continua') returning id`, [t.g]);
  ids.plan2 = await ins(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia','Plan PL2',1,'continua') returning id`, [t.g]);
  ids.planAjeno = await ins(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia','Plan ajeno',1,'continua') returning id`, [g2]);
  ids.prod = await ins(`insert into public.productos (gimnasio_id, nombre, precio) values ($1,'Agua PL',1500) returning id`, [t.g]);
  ids.rut = await ins(`insert into public.rutinas (gimnasio_id, nombre) values ($1,'Rutina PL') returning id`, [t.g]);
  ids.act = await ins(`insert into public.actividades (gimnasio_id, nombre) values ($1,'Yoga PL') returning id`, [t.g]);
  ids.pro = await ins(`insert into public.prospectos (gimnasio_id, nombre, telefono) values ($1,'Pru PL','+5493875550001') returning id`, [t.g]);
});
after(async () => t && t.cerrar());

test("archivar y restaurar en lote, en los cinco tipos: la papelera lo muestra y la fila vuelve", async () => {
  const caso = [["planes", ids.plan, "activo"], ["productos", ids.prod, "activo"], ["rutinas", ids.rut, "activa"], ["clases", ids.act, "activa"], ["interesados", ids.pro, "estado"]];
  for (const [tipo, id] of caso) {
    assert.equal(await rpc(u.duena.id, `select public.archivar_lote($1,$2,$3::uuid[]) r`, [t.g, tipo, [id]]), 1, `${tipo}: archiva uno`);
    const pap = await rpc(u.enc.id, `select public.lista_gimnasio($1,$2,true) r`, [t.g, tipo]);
    assert.ok(pap.filas.some((f) => f.id === id), `${tipo}: está en la papelera`);
    const viva = await rpc(u.enc.id, `select public.lista_gimnasio($1,$2,false) r`, [t.g, tipo]);
    assert.ok(!viva.filas.some((f) => f.id === id), `${tipo}: ya no está en la lista`);
    assert.equal(await rpc(u.enc.id, `select public.restaurar_lote($1,$2,$3::uuid[]) r`, [t.g, tipo, [id]]), 1, `${tipo}: restaura`);
    const vuelta = await rpc(u.duena.id, `select public.lista_gimnasio($1,$2,false) r`, [t.g, tipo]);
    assert.ok(vuelta.filas.some((f) => f.id === id), `${tipo}: volvió a la lista`);
  }
  assert.equal((await t.q(`select archivado_en from public.planes where id = $1`, [ids.plan]))[0].archivado_en, null, "al restaurar se borra la marca");
});

test("pasados los 30 días ya no se ofrece ni se restaura; archivar de nuevo vuelve a contar desde hoy", async () => {
  await rpc(u.duena.id, `select public.archivar_lote($1,'planes',$2::uuid[]) r`, [t.g, [ids.plan]]);
  await t.q(`update public.planes set archivado_en = now() - interval '31 days' where id = $1`, [ids.plan]);
  const pap = await rpc(u.duena.id, `select public.lista_gimnasio($1,'planes',true) r`, [t.g]);
  assert.ok(!pap.filas.some((f) => f.id === ids.plan), "no aparece en la papelera");
  await como(u.duena.id, () => t.falla(() => t.q(`select public.restaurar_lote($1,'planes',$2::uuid[])`, [t.g, [ids.plan]]), /30 días/));
  await t.q(`update public.planes set activo = true where id = $1`, [ids.plan]);
});

test("todo o nada: un id ajeno o ya archivado frena el lote y no cambia nada", async () => {
  await como(u.duena.id, () => t.falla(() => t.q(`select public.archivar_lote($1,'planes',$2::uuid[])`, [t.g, [ids.plan, ids.planAjeno]]), /no se archivó nada/));
  assert.equal((await t.q(`select activo from public.planes where id = $1`, [ids.plan]))[0].activo, true, "el plan propio quedó como estaba");
  assert.equal((await t.q(`select activo from public.planes where id = $1`, [ids.planAjeno]))[0].activo, true, "el ajeno no se tocó");
  await rpc(u.duena.id, `select public.archivar_lote($1,'planes',$2::uuid[]) r`, [t.g, [ids.plan2]]);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.archivar_lote($1,'planes',$2::uuid[])`, [t.g, [ids.plan2]]), /no se archivó nada/));   // dos veces seguidas: la segunda no pasa
  await rpc(u.duena.id, `select public.restaurar_lote($1,'planes',$2::uuid[]) r`, [t.g, [ids.plan2]]);
});

test("permisos en negativo: recepción, otro gimnasio y listas que no existen dan error, nunca una lista vacía", async () => {
  for (const sql of [`select public.lista_gimnasio($1,'planes',false)`, `select public.lista_gimnasio($1,'planes',true)`]) {
    await como(u.rec.id, () => t.falla(() => t.q(sql, [t.g]), /Sin permiso/));
    await como(u.duena2.id, () => t.falla(() => t.q(sql, [t.g]), /Sin permiso/));
  }
  await como(u.rec.id, () => t.falla(() => t.q(`select public.archivar_lote($1,'planes',$2::uuid[])`, [t.g, [ids.plan]]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.restaurar_lote($1,'planes',$2::uuid[])`, [t.g, [ids.plan]]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.importar_vista_previa($1,'productos',$2::jsonb)`, [t.g, JSON.stringify([{ nombre: "x", precio: "1" }])]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.importar_confirmar($1,'productos',$2::jsonb)`, [t.g, JSON.stringify([{ nombre: "x", precio: "1" }])]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.lista_gimnasio($1,'socios',false)`, [t.g]), /no existe/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.archivar_lote($1,'planes',$2::uuid[])`, [t.g, []]), /al menos uno/));
});

test("importar interesados: la vista previa marca las malas con su motivo y no guarda; confirmar guarda las buenas; deshacer las archiva", async () => {
  const filas = [
    { nombre: "Ana Imp", telefono: "387 555-1111", interes: "Funcional" },
    { nombre: "", telefono: "387 555-2222" },
    { nombre: "Sin teléfono", telefono: "" },
    { nombre: "Repetida", telefono: "+54 9 387 555 1111" },
    { nombre: "Ya existe", telefono: "+5493875550001" },
    { nombre: "Beto Imp", telefono: "3875553333", nota: "vino por Instagram" },
  ];
  const antes = (await t.q(`select count(*)::int c from public.prospectos where gimnasio_id = $1`, [t.g]))[0].c;
  const prev = await rpc(u.duena.id, `select public.importar_vista_previa($1,'interesados',$2::jsonb) r`, [t.g, JSON.stringify(filas)]);
  assert.deepEqual(prev.map((x) => x.ok), [true, false, false, false, false, true]);
  assert.match(prev[1].motivo, /nombre/); assert.match(prev[2].motivo, /teléfono/); assert.match(prev[3].motivo, /repetida/i); assert.match(prev[4].motivo, /ya está/i);
  assert.equal((await t.q(`select count(*)::int c from public.prospectos where gimnasio_id = $1`, [t.g]))[0].c, antes, "la vista previa no guarda nada");
  const r = await rpc(u.duena.id, `select public.importar_confirmar($1,'interesados',$2::jsonb) r`, [t.g, JSON.stringify(filas)]);
  assert.equal(r.importadas, 2); assert.equal(r.omitidas, 4); assert.equal(r.ids.length, 2);
  assert.equal((await t.q(`select count(*)::int c from public.prospectos where gimnasio_id = $1`, [t.g]))[0].c, antes + 2);
  assert.equal(await rpc(u.duena.id, `select public.archivar_lote($1,'interesados',$2::uuid[]) r`, [t.g, r.ids]), 2, "deshacer = archivar lo importado");
  assert.equal((await t.q(`select count(*)::int c from public.prospectos where gimnasio_id = $1 and estado = 'no'`, [t.g]))[0].c, 2);
});

test("importar productos: precios en formato argentino, nombre repetido y sin importar nada si todas están mal", async () => {
  const filas = [{ nombre: "Barra PL", precio: "1.250,50", categoria: "Snacks" }, { nombre: "Proteína PL", precio: "18000" }, { nombre: "Agua PL", precio: "100" }, { nombre: "Mala", precio: "abc" }];
  const prev = await rpc(u.duena.id, `select public.importar_vista_previa($1,'productos',$2::jsonb) r`, [t.g, JSON.stringify(filas)]);
  assert.deepEqual(prev.map((x) => x.ok), [true, true, false, false]);
  assert.equal(Number(prev[0].valores.precio), 1250.5);
  const r = await rpc(u.duena.id, `select public.importar_confirmar($1,'productos',$2::jsonb) r`, [t.g, JSON.stringify(filas)]);
  assert.equal(r.importadas, 2);
  assert.equal(Number((await t.q(`select precio from public.productos where gimnasio_id = $1 and nombre = 'Barra PL'`, [t.g]))[0].precio), 1250.5);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.importar_confirmar($1,'productos',$2::jsonb)`, [t.g, JSON.stringify([{ nombre: "x", precio: "z" }])]), /Ninguna fila/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.importar_vista_previa($1,'rutinas',$2::jsonb)`, [t.g, JSON.stringify([{ nombre: "x" }])]), /no se importa/));
});
