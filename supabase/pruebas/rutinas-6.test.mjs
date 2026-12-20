// Rutinas 6 (etapa 15 · C11d): app del profe — la clase de ahora con su lista y las del mes; cada profe ve solo las suyas.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, sede, act, clases = {}, s = {};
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
const tel = () => "+54387555" + Math.floor(Math.random() * 9000 + 1000);
const clase = async (profe, desde, hasta) => (await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo, profe_id) values ($1,$2,$3, now() + $4::interval, now() + $5::interval, 10, $6) returning id`, [t.g, sede, act, desde, hasta, profe]))[0].id;

before(async () => {
  t = await abrir("prueba-rutinas-6");
  u.p1 = await persona("profe"); u.p2 = await persona("profe"); u.rec = await persona("recepcion");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", g2);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'rutinas_2',true,now(),now()), ($2,'rutinas_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g, g2]);
  [{ id: sede }] = await t.q(`select id from public.sedes where gimnasio_id = $1 limit 1`, [t.g]);
  [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1,'Funcional T6') returning id`, [t.g]);
  clases.ahora = await clase(u.p1.eid, "-10 minutes", "50 minutes");
  clases.ajena = await clase(u.p2.eid, "-10 minutes", "50 minutes");
  clases.cancelada = await clase(u.p1.eid, "-1 hour", "0 minutes");
  await t.q(`update public.clases set cancelada_en = now(), cancelada_motivo = 'prueba' where id = $1`, [clases.cancelada]);
  for (const n of ["Ana", "Beto"]) s[n] = (await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1,$2,'T6',$3) returning id`, [t.g, n, tel()]))[0].id;
  await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada'), ($1,$2,$4,'confirmada')`, [t.g, clases.ahora, s.Ana, s.Beto]);
});
after(async () => t && t.cerrar());

test("el profe ve la clase de ahora con su lista y solo las suyas en el mes", async () => {
  const r = (await como(u.p1.id, () => t.q(`select public.mis_clases_profe($1) r`, [t.g])))[0].r;
  assert.equal(r.actual.id, clases.ahora);
  assert.deepEqual(r.actual.lista.map((x) => x.nombre).sort(), ["Ana T6", "Beto T6"]);
  const ids = r.mes.map((x) => x.id);
  assert.ok(ids.includes(clases.ahora) && ids.includes(clases.cancelada), "están las suyas (incluida la cancelada, marcada)");
  assert.ok(!ids.includes(clases.ajena), "la de otro profe no está");
  assert.equal(r.mes.find((x) => x.id === clases.cancelada).cancelada, true);
  assert.equal(r.mes.find((x) => x.id === clases.ahora).anotados, 2);
  const r2 = (await como(u.p2.id, () => t.q(`select public.mis_clases_profe($1) r`, [t.g])))[0].r;
  assert.equal(r2.actual.id, clases.ajena);
  assert.deepEqual(r2.actual.lista, [], "la lista de otra clase queda vacía, no se cruza");
});

test("permisos: recepción, otro gimnasio y sin llave dan error", async () => {
  await como(u.rec.id, () => t.falla(() => t.q(`select public.mis_clases_profe($1)`, [t.g]), /Sin permiso/));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.mis_clases_profe($1)`, [t.g]), /Sin permiso/));
  await t.q(`update public.funciones_nuevas_gimnasio set activa = false where gimnasio_id = $1 and clave = 'rutinas_2'`, [t.g]);
  await como(u.p1.id, () => t.falla(() => t.q(`select public.mis_clases_profe($1)`, [t.g]), /no está prendida/));
});
