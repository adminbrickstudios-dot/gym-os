// Vuelta 3: dos "cambiar solo esta" a la vez sobre la misma clase dejan UNA sola nueva, con las reservas una vez. Dos conexiones reales.
// Crea un gimnasio "prueba-carrera-clase-*" que queda en la base local. Se niega a correr contra Supabase.
import { test } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";

const URL = process.env.DB_PRUEBAS_URL;
const conectar = async () => { const c = new pg.Client({ connectionString: URL }); await c.connect(); return c; };
const q = async (c, s, p) => (await c.query(s, p)).rows;

test("dos cambios a la vez: gana uno solo", async () => {
  if (!URL || /supabase\.(co|com)/.test(URL)) throw new Error("Falta DB_PRUEBAS_URL local");
  const adm = await conectar(), A = await conectar(), B = await conectar();
  try {
    const [{ id: g }] = await q(adm, `insert into public.gimnasios (slug, nombre) values ($1,'Carrera clases') returning id`, [`prueba-carrera-clase-${Date.now()}`]);
    const [{ id: sede }] = await q(adm, `select id from public.sedes where gimnasio_id = $1`, [g]);
    const [{ id: u }] = await q(adm, `insert into auth.users (email) values ($1) returning id`, [`carrera-clase${Date.now()}@ejemplo.invalid`]);
    await q(adm, `insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,'Dueña','dueno')`, [g, u]);
    await q(adm, `insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,'mejoras_listas',true,now(),now())`, [g]);
    const [{ id: act }] = await q(adm, `insert into public.actividades (gimnasio_id, nombre) values ($1,'Carrera') returning id`, [g]);
    const [{ id: c }] = await q(adm, `insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) values ($1,$2,$3, now() + interval '2 days', now() + interval '2 days 1 hour', 5) returning id`, [g, sede, act]);
    const [{ id: s }] = await q(adm, `insert into public.socios (gimnasio_id, nombre, apellido) values ($1,'Uno','Carrera') returning id`, [g]);
    await q(adm, `insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) values ($1,$2,$3,'confirmada')`, [g, c, s]);
    for (const x of [A, B]) { await x.query("set role authenticated"); await q(x, `select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: u, role: "authenticated" })]); }
    const r = await Promise.all([A, B].map((x) => q(x, `select public.cambiar_clase($1, now() + interval '3 days', 60, 5, null)`, [c]).then(() => "ok", (e) => e.message)));
    assert.equal(r.filter((x) => x === "ok").length, 1, `resultados: ${r.join(" · ")}`);
    const [x] = await q(adm, `select (select count(*)::int from public.clases where reemplaza_a=$1) nuevas, (select count(*)::int from public.reservas where gimnasio_id=$2 and estado='confirmada') reservas`, [c, g]);
    assert.deepEqual(x, { nuevas: 1, reservas: 1 });
  } finally { await adm.end(); await A.end(); await B.end(); }
});
