// Etapa 19 · 1b.1: la recepción manda rutinas (ver, asignar, quitar, «Mandar a…») pero no las crea, edita, archiva ni copia.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, rid, et, s = {};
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
  t = await abrir("prueba-rutinas-recepcion");
  u.rec = await persona("recepcion"); u.profe = await persona("profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.rec2 = await persona("recepcion", g2);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'rutinas_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  s.a = await socio(t.g, "Ana RR"); s.b = await socio(t.g, "Beto RR"); s.x = await socio(g2, "Otro RR");
  const [{ id: ejid }] = await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1,'Press RR','pecho') returning id`, [t.g]);
  [{ id: rid }] = await t.q(`insert into public.rutinas (gimnasio_id, nombre) values ($1,'Rutina RR') returning id`, [t.g]);
  await t.q(`insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones) values ($1,$2,1,1,$3,3,'10')`, [t.g, rid, ejid]);
  [{ id: et }] = await t.q(`insert into public.etiquetas (gimnasio_id, nombre) values ($1,'Grupo RR') returning id`, [t.g]);
  await t.q(`insert into public.socio_etiquetas (gimnasio_id, socio_id, etiqueta_id) values ($1,$2,$3), ($1,$4,$3)`, [t.g, s.a, et, s.b]);
});
after(async () => t && t.cerrar());

test("la recepción ve las rutinas y se las manda a un grupo y a un socio", async () => {
  const lista = (await como(u.rec.id, () => t.q(`select public.rutinas_gimnasio($1) r`, [t.g])))[0].r;
  assert.ok(lista.some((x) => x.id === rid), "ve la rutina");
  const det = (await como(u.rec.id, () => t.q(`select public.rutina_detalle_2($1) r`, [rid])))[0].r;
  assert.equal(det.items.length, 1);
  const r = (await como(u.rec.id, () => t.q(`select public.mandar_rutina($1,'grupo',$2,null) r`, [rid, et])))[0].r;
  assert.equal(r.asignados, 2);
  await como(u.rec.id, () => t.q(`select public.quitar_rutina_socio($1)`, [s.a]));
  assert.equal((await t.q(`select count(*)::int c from public.rutinas_socio where socio_id = $1 and quitada_en is null`, [s.a]))[0].c, 0);
  await como(u.rec.id, () => t.q(`select public.asignar_rutina($1,$2)`, [s.a, rid]));
  assert.equal((await t.q(`select count(*)::int c from public.rutinas_socio where socio_id = $1 and quitada_en is null`, [s.a]))[0].c, 1);
});

test("permisos en negativo: la recepción no crea, edita, archiva, copia ni ve la biblioteca ni el seguimiento", async () => {
  const items = JSON.stringify([]);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_rutina_2($1, null, 'Nueva', null, 4, $2)`, [t.g, items]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.archivar_rutina($1)`, [rid]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.copiar_rutina($1,'x')`, [rid]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.marcar_plantilla($1, true)`, [rid]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_ejercicio($1, null, 'Sentadilla', 'piernas', null, true, 'barra')`, [t.g]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.biblioteca_pase($1)`, [t.g]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.rutinas_progreso_equipo($1)`, [t.g]), /Sin permiso/));
});

test("permisos en negativo: la recepción de otro gimnasio y quien no es del equipo reciben error, nunca una lista vacía", async () => {
  await como(u.rec2.id, () => t.falla(() => t.q(`select public.rutinas_gimnasio($1)`, [t.g]), /Sin permiso/));
  await como(u.rec2.id, () => t.falla(() => t.q(`select public.mandar_rutina($1,'grupo',$2,null)`, [rid, et]), /Sin permiso/));
  await como(u.rec2.id, () => t.falla(() => t.q(`select public.asignar_rutina($1,$2)`, [s.a, rid]), /Sin permiso/));
  await como(u.rec2.id, () => t.falla(() => t.q(`select public.rutina_detalle_2($1)`, [rid]), /Sin permiso/));
  const ajeno = (await t.q(`insert into auth.users (email) values ($1) returning id`, [`ajeno${Math.random()}@ejemplo.invalid`]))[0].id;
  await como(ajeno, () => t.falla(() => t.q(`select public.opciones_mandar_rutina($1)`, [t.g]), /Sin permiso/));
});

test("asignar dos veces al mismo socio deja UNA rutina activa", async () => {
  await como(u.rec.id, () => t.q(`select public.asignar_rutina($1,$2)`, [s.b, rid]));
  await como(u.rec.id, () => t.q(`select public.asignar_rutina($1,$2)`, [s.b, rid]));
  assert.equal((await t.q(`select count(*)::int c from public.rutinas_socio where socio_id = $1 and quitada_en is null`, [s.b]))[0].c, 1);
});
