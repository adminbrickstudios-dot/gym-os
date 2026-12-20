// Rutinas 8 (etapa 15 · C11f): «A este ritmo llegás en…» — proyección de los objetivos con lo que el socio anotó.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, socio, socio2, ej;
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const uid = async () => (await t.q(`insert into auth.users (email) values ($1) returning id`, [`u${Math.random()}@ejemplo.invalid`]))[0].id;
const tel = () => "+54387555" + Math.floor(Math.random() * 9000 + 1000);
const marca = (peso, dias) => t.q(`insert into public.registros_ejercicio (gimnasio_id, socio_id, ejercicio_id, peso, repeticiones, anotado_por, momento) values ($1,$2,$3,$4,5,$5, now() - $6::interval)`, [t.g, socio, ej, peso, u.us, `${dias} days`]);

before(async () => {
  t = await abrir("prueba-rutinas-8");
  u.us = await uid(); u.us2 = await uid();
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'rutinas_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  socio = (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, usuario_id) values ($1,'Ana',$2,$3) returning id`, [t.g, tel(), u.us]))[0].id;
  socio2 = (await t.q(`insert into public.socios (gimnasio_id, nombre, telefono, usuario_id) values ($1,'Otro',$2,$3) returning id`, [g2, tel(), u.us2]))[0].id;
  [{ id: ej }] = await t.q(`insert into public.ejercicios (gimnasio_id, nombre, grupo) values ($1,'Sentadilla T8','piernas') returning id`, [t.g]);
  await t.q(`insert into public.objetivos_socio (gimnasio_id, socio_id, tipo, ejercicio_id, meta) values ($1,$2,'fuerza',$3,100)`, [t.g, socio, ej]);
  await t.q(`insert into public.objetivos_socio (gimnasio_id, socio_id, tipo, meta) values ($1,$2,'asistencia',3)`, [t.g, socio]);
  await t.q(`insert into public.objetivos_socio (gimnasio_id, socio_id, tipo, texto) values ($1,$2,'texto','Sentirme mejor')`, [t.g, socio]);
});
after(async () => t && t.cerrar());

test("sin datos no inventa nada; el objetivo en texto no entra", async () => {
  const r = await como(u.us, async () => (await t.q(`select public.ritmo_objetivos($1) r`, [socio]))[0].r);
  assert.deepEqual(r, [], "sin marcas ni asistencias no hay proyección");
});

test("con marcas de varias semanas proyecta cuántas semanas faltan", async () => {
  await marca(60, 21); await marca(65, 14); await marca(70, 7);   // sube ~5 kg por semana → faltan ~6 semanas para 100
  const r = await como(u.us, async () => (await t.q(`select public.ritmo_objetivos($1) r`, [socio]))[0].r);
  const f = r.find((x) => x.tipo === "fuerza");
  assert.ok(f, "hay proyección de fuerza");
  assert.ok(f.semanas >= 5 && f.semanas <= 8, `semanas razonables: ${f.semanas}`);
  assert.match(f.texto, /A este ritmo llegás a 100 kg en Sentadilla T8 en unas \d+ semanas/);
  assert.ok(!r.some((x) => x.tipo === "texto"));
});

test("si ya llegó lo dice, y si no sube no promete una fecha", async () => {
  await marca(105, 1);
  let r = await como(u.us, async () => (await t.q(`select public.ritmo_objetivos($1) r`, [socio]))[0].r);
  assert.match(r.find((x) => x.tipo === "fuerza").texto, /Ya llegaste/);
  await t.q(`update public.registros_ejercicio set anulado_en = now() where socio_id = $1`, [socio]);
  await marca(70, 21); await marca(70, 14); await marca(70, 7);
  r = await como(u.us, async () => (await t.q(`select public.ritmo_objetivos($1) r`, [socio]))[0].r);
  const f = r.find((x) => x.tipo === "fuerza");
  assert.equal(f.semanas, null); assert.match(f.texto, /se mantiene igual/);
});

test("permisos: otro socio, otro gimnasio y sin llave dan error", async () => {
  await como(u.us2, () => t.falla(() => t.q(`select public.ritmo_objetivos($1)`, [socio]), /./));
  await t.q(`update public.funciones_nuevas_gimnasio set activa = false where gimnasio_id = $1 and clave = 'rutinas_2'`, [t.g]);
  await como(u.us, () => t.falla(() => t.q(`select public.ritmo_objetivos($1)`, [socio]), /no está prendida/));
});
