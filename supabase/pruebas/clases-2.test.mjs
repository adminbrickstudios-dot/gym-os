// Clases 2 (etapa 15 · C9): mover con Deshacer, cancelar un día/feriado aunque haya cierres, y clases por avisar.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, act, clase, s1, s2, sedeId;
async function persona(rol, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eid }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gym ?? t.g, id, rol, rol]);
  return { id, eid };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const llave = (clave, si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,$2,$3,now(),now()) on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [gym ?? t.g, clave, si]);
const socio = async (n) => (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,$2,'Prueba','+54387' || floor(random()*9000000+1000000)::int) returning id`, [t.g, n]))[0].id;
const nuevaClase = async (dias, hora = 19) => (await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) values ($1,$2,$3, date_trunc('day', now()) + make_interval(days => $4, hours => $5), date_trunc('day', now()) + make_interval(days => $4, hours => $5 + 1), 10) returning id`, [t.g, sedeId, act, dias, hora]))[0].id;

before(async () => {
  t = await abrir("prueba-clases-2");
  sedeId = t.sede;
  u.duena = await persona("dueno"); u.rec = await persona("recepcion"); u.profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1,'Funcional') returning id`, [t.g]);
  await llave("clases_2", true); await llave("mejoras_listas", true);
  s1 = await socio("Ana"); s2 = await socio("Beto");
  clase = await nuevaClase(3);
  for (const s of [s1, s2]) await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [t.g, clase, s]);
});
after(async () => t && t.cerrar());

test("permisos: sin llave, recepción, profe y otro gimnasio dan error", async () => {
  const nuevo = new Date(Date.now() + 4 * 86400000).toISOString();
  await llave("clases_2", false);
  await llave("clases_2", true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.mover_clase_2($1,$2)`, [clase, nuevo]), /Sin permiso/));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.cancelar_dia_clases($1,current_date + 3,'x')`, [t.g]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.mover_clase_2($1,$2)`, [clase, nuevo]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.clases_por_avisar($1)`, [t.g]), /Sin permiso/));
});

test("mover y deshacer: los anotados viajan y vuelven; el deshacer no se repite", async () => {
  const nuevo = new Date(Date.now() + 5 * 86400000).toISOString();
  const r = await como(u.duena.id, async () => (await t.q(`select public.mover_clase_2($1,$2) r`, [clase, nuevo]))[0].r);
  let [{ n }] = await t.q(`select count(*)::int n from public.reservas where clase_id = $1 and estado = 'confirmada'`, [r.clase_id]);
  assert.equal(n, 2);
  const por = await como(u.rec.id, async () => (await t.q(`select public.clases_por_avisar($1) r`, [t.g]))[0].r);
  assert.ok(por.some((x) => x.clase_id === r.clase_id && x.anotados === 2), "la clase movida aparece para avisar");
  await como(u.duena.id, () => t.q(`select public.deshacer_mover_clase_2($1)`, [r.movimiento_id]));
  [{ n }] = await t.q(`select count(*)::int n from public.reservas where clase_id = $1 and estado = 'confirmada'`, [clase]);
  assert.equal(n, 2, "volvieron a la clase original");
  const [{ c }] = await t.q(`select cancelada_en is null c from public.clases where id = $1`, [clase]);
  assert.equal(c, true);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.deshacer_mover_clase_2($1)`, [r.movimiento_id]), /ya se deshizo/));
});

test("cancelar un día aunque haya un cierre; los anotados quedan para avisar y se les arma el mensaje", async () => {
  await como(u.duena.id, () => t.q(`select public.crear_cierre($1, current_date + 20, current_date + 23, 'Vacaciones')`, [t.g]));
  const clase = await nuevaClase(21);   // una clase que quedó cargada dentro del cierre
  for (const s of [s1, s2]) await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [t.g, clase, s]);
  const r = await como(u.duena.id, async () => (await t.q(`select public.cancelar_dia_clases($1, current_date + 21, 'Feriado', true) r`, [t.g]))[0].r);
  assert.equal(r.cierre_existente, true); assert.equal(r.cierre_creado, false);
  assert.equal(r.canceladas, 1); assert.equal(r.anotados, 2);
  const por = await como(u.rec.id, async () => (await t.q(`select public.clases_por_avisar($1) r`, [t.g]))[0].r);
  const item = por.find((x) => x.clase_id === clase);
  assert.ok(item && item.cancelada && item.anotados === 2);
  const av = await como(u.rec.id, async () => (await t.q(`select public.avisar_anotados_clase($1,'Hola {nombre}, no hay {clase} el {dia}') r`, [clase]))[0].r);
  assert.equal(av.mensajes.length, 2);
  const por2 = await como(u.rec.id, async () => (await t.q(`select public.clases_por_avisar($1) r`, [t.g]))[0].r);
  assert.ok(!por2.some((x) => x.clase_id === clase), "después de avisar, sale de la lista");
  await como(u.rec.id, () => t.falla(() => t.q(`select public.cancelar_dia_clases($1, current_date + 8, 'x')`, [t.g]), /Sin permiso/));
});

test("feriado sin cierre previo crea el cierre y cancela las clases", async () => {
  const c2 = await nuevaClase(10);
  const r = await como(u.duena.id, async () => (await t.q(`select public.cancelar_dia_clases($1, current_date + 10, 'Feriado nacional', true) r`, [t.g]))[0].r);
  assert.equal(r.cierre_creado, true); assert.ok(r.canceladas >= 0);
  const [{ x }] = await t.q(`select cancelada_en is not null x from public.clases where id = $1`, [c2]);
  assert.equal(x, true);
});

test("con una prueba gratis anotada se puede mover y deshacer, y la prueba viaja con la clase; sigue sin editarse a mano", async () => {
  const c = await nuevaClase(9);
  const [{ id: pr }] = await t.q(`insert into public.pruebas_gratis (gimnasio_id, dni, nombre, modo, sede_id, clase_id, desde, hasta, origen) select $1, '31555777', 'Dani Prueba', 'clase', $2, id, inicio, fin, 'pagina' from public.clases where id = $3 returning id`, [t.g, sedeId, c]);
  const donde = async () => (await t.q(`select clase_id from public.pruebas_gratis where id = $1`, [pr]))[0].clase_id;
  const nuevo = new Date(Date.now() + 11 * 86400000).toISOString();
  const r = await como(u.duena.id, async () => (await t.q(`select public.mover_clase_2($1,$2) r`, [c, nuevo]))[0].r);
  assert.equal(await donde(), r.clase_id);
  await como(u.duena.id, () => t.q(`select public.deshacer_mover_clase_2($1)`, [r.movimiento_id]));
  assert.equal(await donde(), c);
  for (const quien of [u.duena, u.rec, u.duena2]) await como(quien.id, () => t.falla(() => t.q(`update public.pruebas_gratis set clase_id = null where id = $1`, [pr]), /permission denied|permiso/));
  await t.falla(() => t.q(`update public.pruebas_gratis set dni = '31555778' where id = $1`, [pr]), /solo se puede cambiar/);
});
