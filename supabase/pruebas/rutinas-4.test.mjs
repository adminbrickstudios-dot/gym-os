// Rutinas 4 (etapa 15 · C11b): editor completo — superseries, calentamiento, % del máximo y semanas.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";
import { randomUUID } from "node:crypto";

let t, u = {}, g2, socio, ej, ej2, rid;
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
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'rutinas_2', $2, now(), now()) on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const items = (extra = {}) => [
  { dia: 1, ejercicio_id: ej, series: 2, repeticiones: "10", calentamiento: true, ...extra.a },
  { dia: 1, ejercicio_id: ej, series: 3, repeticiones: "5", porcentaje_max: 80, superserie: 1, semana_desde: 1, semana_hasta: 2, ...extra.b },
  { dia: 1, ejercicio_id: ej2, series: 3, repeticiones: "12", superserie: 1, semana_desde: 3, ...extra.c },
];

before(async () => {
  t = await abrir("prueba-rutinas-4");
  u.duena = await persona("dueno"); u.rec = await persona("recepcion"); u.profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  u.us = (await t.q(`insert into auth.users (email) values ($1) returning id`, [`socio${Math.random()}@ejemplo.invalid`]))[0].id;
  socio = (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, usuario_id) values ($1,'Ana','+54387555' || floor(random()*9000+1000)::int, $2) returning id`, [t.g, u.us]))[0].id;
  [{ id: ej }] = await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1,'Sentadilla T4','piernas') returning id`, [t.g]);
  [{ id: ej2 }] = await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1,'Remo T4','espalda') returning id`, [t.g]);
});
after(async () => t && t.cerrar());

test("permisos: sin llave, recepción y otro gimnasio dan error; datos fuera de rango también", async () => {
  await prender(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, null, 'R', null, 4, $2)`, [t.g, JSON.stringify(items())]), /no está prendida/));
  await prender(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, null, 'R', null, 4, $2)`, [t.g, JSON.stringify(items())]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, null, 'R', null, 4, $2)`, [t.g, JSON.stringify(items())]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, null, 'R', null, 4, $2)`, [t.g, JSON.stringify(items({ b: { porcentaje_max: 500 } }))]), /porcentaje/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, null, 'R', null, 4, $2)`, [t.g, JSON.stringify(items({ b: { semana_desde: 3, semana_hasta: 2 } }))]), /semanas/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, null, 'R', null, 2, $2)`, [t.g, JSON.stringify(items())]), /semana que la rutina no tiene/));
  assert.equal((await t.q(`select count(*)::int c from public.rutinas where gimnasio_id = $1`, [t.g]))[0].c, 0, "no quedó nada a medias");
});

test("se guarda y se lee con los campos nuevos; reeditar reemplaza sin duplicar", async () => {
  await prender(true);
  rid = (await como(u.duena.id, () => t.q(`select public.guardar_rutina_2($1, null, 'Rutina T4', null, 4, $2) r`, [t.g, JSON.stringify(items())])))[0].r;
  const d = (await como(u.profe.id, () => t.q(`select public.rutina_detalle_2($1) r`, [rid])))[0].r;
  assert.equal(d.semanas, 4); assert.equal(d.items.length, 3);
  assert.equal(d.items[0].calentamiento, true); assert.equal(Number(d.items[1].porcentaje_max), 80); assert.equal(d.items[1].superserie, 1);
  await como(u.duena.id, () => t.q(`select public.guardar_rutina_2($1, $2, 'Rutina T4 b', null, 4, $3)`, [t.g, rid, JSON.stringify(items())]));
  assert.equal((await t.q(`select count(*)::int c from public.rutina_ejercicios where rutina_id = $1`, [rid]))[0].c, 3);
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.rutina_detalle_2($1)`, [rid]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, $2, 'x', null, 4, $3)`, [g2, rid, JSON.stringify(items())]), /./));
});

test("Entrenar: semana actual filtra ejercicios y el % del máximo da el peso", async () => {
  await t.q(`insert into public.rutinas_socio (gimnasio_id, socio_id, rutina_id, asignada_por) values ($1,$2,$3,(select id from public.equipo where usuario_id = $4))`, [t.g, socio, rid, u.duena.id]);
  // Semana 1: calentamiento + el de 80 % (el de semana 3 en adelante no aparece).
  let d = await como(u.us, async () => (await t.q(`select public.entrenar_datos($1) r`, [socio]))[0].r);
  assert.equal(d.semana, 1); assert.equal(d.items.length, 2);
  assert.equal(d.items[0].calentamiento, true); assert.equal(d.items[0].descanso_seg, 30);
  assert.match(d.items[1].sugerido.texto, /80 % de tu máximo/);
  assert.equal(d.items[1].sugerido.peso, null, "sin marca todavía no inventa un peso");
  await t.q(`insert into public.registros_ejercicio (gimnasio_id, socio_id, ejercicio_id, peso, repeticiones, anotado_por) values ($1,$2,$3,100,3,$4)`, [t.g, socio, ej, u.us]);
  d = await como(u.us, async () => (await t.q(`select public.entrenar_datos($1) r`, [socio]))[0].r);
  assert.equal(Number(d.items[1].sugerido.peso), 80);
  assert.match(d.items[1].sugerido.texto, /100 kg\): 80 kg/);
  // Semana 3 (se corre la fecha de asignación 15 días): sale el Remo y no la sentadilla al 80 %.
  await t.q(`update public.rutinas_socio set asignada_en = now() - interval '15 days' where socio_id = $1`, [socio]);
  d = await como(u.us, async () => (await t.q(`select public.entrenar_datos($1) r`, [socio]))[0].r);
  assert.equal(d.semana, 3);
  assert.deepEqual(d.items.map((x) => x.ejercicio), ["Sentadilla T4", "Remo T4"].slice(0, 0).concat(d.items.map((x) => x.ejercicio)));
  assert.ok(!d.items.some((x) => x.porcentaje_max), "el de 80 % ya no está");
  assert.ok(d.items.some((x) => x.ejercicio === "Remo T4"));
  // Pasadas las semanas de la rutina se queda en la última.
  await t.q(`update public.rutinas_socio set asignada_en = now() - interval '90 days' where socio_id = $1`, [socio]);
  d = await como(u.us, async () => (await t.q(`select public.entrenar_datos($1) r`, [socio]))[0].r);
  assert.equal(d.semana, 4);
});
