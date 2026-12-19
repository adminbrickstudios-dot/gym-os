// Rutinas 7 (etapa 15 · C11e): la biblioteca de Pase de 60 rutinas — todas se pueden traer, sin duplicar, sin videos, y sin cruzar gimnasios.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, duena, g2;
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
before(async () => {
  t = await abrir("prueba-rutinas-7");
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`dueno${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Dueña','dueno')`, [t.g, id]);
  duena = id;
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'rutinas_2',true,now(),now()) on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
});
after(async () => t && t.cerrar());

test("la biblioteca tiene 60 rutinas con nombres distintos y las de antes siguen", async () => {
  const l = (await como(duena, () => t.q(`select public.biblioteca_pase($1) r`, [t.g])))[0].r;
  assert.equal(l.length, 60);
  assert.equal(new Set(l.map((x) => x.nombre)).size, 60);
  assert.equal(l.find((x) => x.clave === "fuerza5x5").dias, 2, "las de antes no cambiaron");
  assert.ok(l.every((x) => x.ejercicios >= 1 && x.dias >= 1 && x.dias <= 7));
});

test("se traen las 60 sin error; los ejercicios no se duplican y no tienen video", async () => {
  const l = (await como(duena, () => t.q(`select public.biblioteca_pase($1) r`, [t.g])))[0].r;
  for (const p of l) await como(duena, () => t.q(`select public.traer_plantilla_pase($1, $2)`, [t.g, p.clave]));
  assert.equal((await t.q(`select count(*)::int c from public.rutinas where gimnasio_id = $1`, [t.g]))[0].c, 60);
  assert.equal((await t.q(`select count(*)::int c from (select lower(nombre) from public.ejercicios where gimnasio_id = $1 group by 1 having count(*) > 1) x`, [t.g]))[0].c, 0, "sin ejercicios repetidos");
  assert.equal((await t.q(`select count(*)::int c from public.ejercicios where gimnasio_id = $1 and video_url is not null`, [t.g]))[0].c, 0, "ninguno trae un video de terceros");
  assert.equal((await t.q(`select count(*)::int c from public.rutinas where gimnasio_id = $1`, [g2]))[0].c, 0, "el otro club no recibió nada");
  await como(duena, () => t.falla(() => t.q(`select public.traer_plantilla_pase($1, 'ppl3')`, [t.g]), /Ya trajiste/));
});
