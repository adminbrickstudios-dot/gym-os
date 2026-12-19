// Clases (etapa 8): estadísticas y copiar semana; llave, permisos y dos clubes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, act, g2, actAjena, sede2, socios = [];
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eq }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [gym ?? t.g, id, nombre, rol]);
  return { id, eq };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'clases_2', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const clase = async (dias, hora, cupo, profe) => (await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo, profe_id)
  values ($1,$2,$3, date_trunc('day', now()) + make_interval(days => $4) + make_interval(hours => $5), date_trunc('day', now()) + make_interval(days => $4) + make_interval(hours => $5 + 1), $6, $7) returning id`, [t.g, t.sede, act, dias, hora, cupo, profe]))[0].id;

before(async () => {
  t = await abrir("prueba-clases-2");
  u.duena = await persona("dueno", "Dueña"); u.rec = await persona("recepcion", "Rec"); u.profe = await persona("profe", "Profe Ana");
  [{ id: act }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1,'Funcional E8') returning id`, [t.g]);
  for (let i = 0; i < 4; i++) [{ id: socios[i] }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, dni) values ($1,'S','${i}','5000000${i}') returning id`, [t.g]);
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  [{ id: actAjena }] = await t.q(`insert into public.actividades (gimnasio_id, nombre) values ($1,'Ajena') returning id`, [g2]);
  [{ id: sede2 }] = await t.q(`insert into public.sedes (gimnasio_id, nombre) values ($1,'Sede ajena') returning id`, [g2]);
});
after(async () => t && t.cerrar());

test("sin la llave no se lee ni se copia; con la llave, la recepción y la profe tampoco", async () => {
  await prender(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.estadisticas_clases($1, current_date - 30, current_date)`, [t.g]), /no está prendida|llave|función/i));
  await prender(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.estadisticas_clases($1, current_date - 30, current_date)`, [t.g]), /./));
  await como(u.profe.id, () => t.falla(() => t.q(`select public.estadisticas_clases($1, current_date - 30, current_date)`, [t.g]), /./));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.copiar_semana_clases($1, $2, date_trunc('week', now())::date, (date_trunc('week', now()) + interval '7 days')::date)`, [t.g, t.sede]), /Sin permiso/));
});

test("dos clubes: ni estadísticas ni copiar sobre otro club", async () => {
  await prender(true);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.estadisticas_clases($1, current_date - 30, current_date)`, [g2]), /./));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.copiar_semana_clases($1, $2, date_trunc('week', now())::date, (date_trunc('week', now()) + interval '7 days')::date)`, [g2, sede2]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.copiar_semana_clases($1, $2, date_trunc('week', now())::date, (date_trunc('week', now()) + interval '7 days')::date)`, [t.g, sede2]), /Sede inexistente|sede inexistente/i));
});

test("estadísticas: ocupación, faltas, presentes por profe y sugerencias", async () => {
  await prender(true);
  // Tres clases ya dadas, a la misma hora en días distintos: cupo 4, anotados 4/4/4 y un presente cada una → llena; faltas = 3 por clase.
  const ids = [];
  for (const d of [-21, -14, -7]) ids.push(await clase(d, 12, 4, u.profe.eq));
  for (const c of ids) {
    for (const s of socios) await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [t.g, c, s]);
    await t.q(`insert into public.asistencias (gimnasio_id, clase_id, socio_id, registrado_por) values ($1,$2,$3,$4)`, [t.g, c, socios[0], u.duena.eq]);
  }
  // Otra franja con tres clases casi vacías (1 de 10) → sugiere mover.
  for (const d of [-21, -14, -7]) { const c = await clase(d, 23, 10, null); await t.q(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [t.g, c, socios[1]]); }
  const r = (await como(u.duena.id, () => t.q(`select public.estadisticas_clases($1, current_date - 30, current_date) r`, [t.g])))[0].r;
  const llena = r.horarios.find((h) => h.hora === "09:00"), vacia = r.horarios.find((h) => h.hora === "20:00");
  assert.equal(Number(llena.ocupacion), 100); assert.equal(llena.sugerencia, "llena"); assert.equal(llena.clases, 3);
  assert.equal(Number(llena.presentes), 3); assert.equal(Number(llena.faltas), 9);
  assert.equal(Number(vacia.ocupacion), 10); assert.equal(vacia.sugerencia, "mover");
  const ana = r.profes.find((p) => p.profe === "Profe Ana");
  assert.equal(Number(ana.presentes), 3); assert.equal(Number(ana.clases), 3);
  assert.ok(r.profes.find((p) => p.profe === "Sin profe"), "las clases sin profe aparecen aparte");
  await como(u.duena.id, () => t.falla(() => t.q(`select public.estadisticas_clases($1, current_date, current_date - 3)`, [t.g]), /período/));
});

test("copiar semana: pasan las clases únicas, no las canceladas, y no se duplica", async () => {
  await prender(true);
  const lunes = (await t.q(`select (date_trunc('week', now()) + interval '14 days')::date d`))[0].d;   // dos semanas adelante
  const lunesStr = new Date(lunes).toISOString().slice(0, 10);
  const prox = (await t.q(`select ($1::date + interval '7 days')::date d`, [lunesStr]))[0].d;
  const proxStr = new Date(prox).toISOString().slice(0, 10);
  const c1 = (await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) values ($1,$2,$3, $4::date + interval '10 hours', $4::date + interval '11 hours', 8) returning id`, [t.g, t.sede, act, lunesStr]))[0].id;
  await t.q(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo, cancelada_en, cancelada_motivo) values ($1,$2,$3, $4::date + interval '1 day 12 hours', $4::date + interval '1 day 13 hours', 8, now(), 'feriado')`, [t.g, t.sede, act, lunesStr]);
  const n = (await como(u.duena.id, () => t.q(`select public.copiar_semana_clases($1,$2,$3,$4) n`, [t.g, t.sede, lunesStr, proxStr])))[0].n;
  assert.equal(n, 1);
  const [{ c }] = await t.q(`select count(*)::int c from public.clases where gimnasio_id = $1 and actividad_id = $2 and inicio::date >= $3::date and inicio::date < $3::date + 7`, [t.g, act, proxStr]);
  assert.equal(c, 1);
  assert.equal((await como(u.duena.id, () => t.q(`select public.copiar_semana_clases($1,$2,$3,$4) n`, [t.g, t.sede, lunesStr, proxStr])))[0].n, 0, "una segunda copia no duplica");
  await como(u.duena.id, () => t.falla(() => t.q(`select public.copiar_semana_clases($1,$2,$3,$3)`, [t.g, t.sede, lunesStr]), /distintas/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.copiar_semana_clases($1,$2,$3,$4)`, [t.g, t.sede, lunesStr, "2026-12-23"]), /lunes/));
  assert.ok(c1);
});
