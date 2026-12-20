// Rutinas 5 (etapa 15 · C11c): «Mandar a…» por grupo, clase y plan.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, rid, et, act, plan, s = {};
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
const tel = () => "+54387555" + Math.floor(Math.random() * 9000 + 1000);
const socio = async (g, n) => (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono) values ($1,$2,$3) returning id`, [g, n, tel()]))[0].id;

before(async () => {
  t = await abrir("prueba-rutinas-5");
  u.duena = await persona("dueno"); u.rec = await persona("recepcion"); u.profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'rutinas_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'rutinas_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [g2]);
  s.a = await socio(t.g, "Ana"); s.b = await socio(t.g, "Beto"); s.c = await socio(t.g, "Caro"); s.x = await socio(g2, "Otro club");
  const [{ id: ejid }] = await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1,'Press T5','pecho') returning id`, [t.g]);
  [{ id: rid }] = await t.q(`insert into public.rutinas (gimnasio_id, nombre) values ($1,'Rutina T5') returning id`, [t.g]);
  await t.q(`insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones) values ($1,$2,1,1,$3,3,'10')`, [t.g, rid, ejid]);
  [{ id: et }] = await t.q(`insert into public.etiquetas (gimnasio_id, nombre) values ($1,'Mañana T5') returning id`, [t.g]);
  await t.q(`insert into public.socio_etiquetas (gimnasio_id, socio_id, etiqueta_id) values ($1,$2,$3), ($1,$4,$3)`, [t.g, s.a, et, s.b]);
});
after(async () => t && t.cerrar());

test("grupo: se ve a quiénes les llega y se les asigna; los demás no", async () => {
  const l = (await como(u.profe.id, () => t.q(`select public.destinos_rutina($1,'grupo',$2) r`, [t.g, et])))[0].r;
  assert.deepEqual(l.map((x) => x.nombre), ["Ana", "Beto"]);
  const r = (await como(u.profe.id, () => t.q(`select public.mandar_rutina($1,'grupo',$2,null) r`, [rid, et])))[0].r;
  assert.equal(r.asignados, 2);
  assert.equal((await t.q(`select count(*)::int c from public.rutinas_socio where rutina_id = $1 and quitada_en is null`, [rid]))[0].c, 2);
  assert.equal((await t.q(`select count(*)::int c from public.rutinas_socio where socio_id = $1`, [s.c]))[0].c, 0, "Caro no estaba en el grupo");
});

test("plan y clase", async () => {
  [{ id: plan }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia','Plan T5',1,'continua') returning id`, [t.g]);
  {
    await t.q(`insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) values ($1,$2,$3,current_date)`, [t.g, s.c, plan]);
    const l = (await como(u.duena.id, () => t.q(`select public.destinos_rutina($1,'plan',$2) r`, [t.g, plan])))[0].r;
    assert.deepEqual(l.map((x) => x.nombre), ["Caro"]);
  }
  const [{ id: sede }] = await t.q(`select id from public.sedes where gimnasio_id = $1 limit 1`, [t.g]);
  [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1,'Funcional T5') returning id`, [t.g]);
  const [{ id: clase }] = await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) values ($1,$2,$3, now() - interval '3 days', now() - interval '3 days' + interval '1 hour', 10) returning id`, [t.g, sede, act]);
  await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [t.g, clase, s.b]);
  const l = (await como(u.duena.id, () => t.q(`select public.destinos_rutina($1,'clase',$2) r`, [t.g, act])))[0].r;
  assert.deepEqual(l.map((x) => x.nombre), ["Beto"]);
});

test("permisos: recepción, otro gimnasio, valor ajeno y vacío dan error", async () => {
  await como(u.rec.id, () => t.falla(() => t.q(`select public.destinos_rutina($1,'grupo',$2)`, [t.g, et]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.mandar_rutina($1,'grupo',$2,null)`, [rid, et]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.destinos_rutina($1,'grupo',$2)`, [g2, et]), /no es de este gimnasio/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.destinos_rutina($1,'cosa',$2)`, [t.g, et]), /Elegí grupo/));
  const [{ id: vacia }] = await t.q(`insert into public.etiquetas (gimnasio_id, nombre) values ($1,'Vacía T5') returning id`, [t.g]);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.mandar_rutina($1,'grupo',$2,null)`, [rid, vacia]), /No hay socios/));
  await t.q(`update public.funciones_nuevas_gimnasio set activa = false where gimnasio_id = $1 and clave = 'rutinas_2'`, [t.g]);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.destinos_rutina($1,'grupo',$2)`, [t.g, et]), /no está prendida/));
});
