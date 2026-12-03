// Vuelta grande · ítem 11 · "Algo especial" y planes privados.
//   · Caracterización: sin acuerdo, el convenio sigue aplicándose igual (lo fija convenios.test.mjs; acá, que precios_venta lo sigue dando).
//   · Precio acordado: la cuota sale a ese precio en cualquier medio (la base lo aplica aunque el navegador no lo mande); vencido o anulado,
//     ya no; con la llave apagada no se puede dar. Dueño y encargado; la recepción, el profe y otro gimnasio: error.
//   · Plan privado: solo los socios elegidos lo pueden tener o pagar; Vender no lo ofrece a los demás.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, uDueno, uRec, uProfe, otroDueno, socio, otro, packId;
before(async () => {
  t = await abrir("prueba-algo-especial");
  const crear = async (g, rol) => {
    const [{ id: u }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
    await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [g, u, rol, rol]);
    return u;
  };
  uDueno = await crear(t.g, "dueno"); uRec = await crear(t.g, "recepcion"); uProfe = await crear(t.g, "profe");
  const [{ id: g2 }] = await t.q(`insert into public.gimnasios (slug, nombre) values ('prueba-algo-especial-otro', 'Otro') returning id`);
  otroDueno = await crear(g2, "dueno");
  socio = t.ctx.socios.vencida;
  await t.q(`update public.configuracion_gimnasio set cobra_pack = true where gimnasio_id = $1`, [t.g]);
  otro = t.ctx.socios.al_dia;
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en) values ($1, 'algo_especial', true, now())
             on conflict (gimnasio_id, clave) do update set activa = true, prendida_en = now()`, [t.g]);
});
after(async () => t && t.cerrar());
// Como el usuario, SIN revertir lo que escribe (t.comoUsuario revierte todo al salir).
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const precios = async (s = socio) => (await t.q(`select public.precios_venta($1, $2) as p`, [t.sede, s]))[0].p;
const hoy = async () => (await t.q(`select privado.dia_local(now(), g.zona_horaria)::text as d from public.gimnasios g where g.id = $1`, [t.g]))[0].d;

test("caracterización: sin acuerdo, precios_venta sigue dando el convenio (null si no tiene)", async () => {
  await como(uRec, async () => assert.equal((await precios()).convenio, null));
});

test("permisos en negativo: recepción, profe y otro gimnasio no acuerdan precios; con la llave apagada, nadie", async () => {
  const d = await hoy();
  for (const [u, patron] of [[uRec, /permiso|rol/i], [uProfe, /permiso|rol/i], [otroDueno, /permiso|equipo|gimnasio/i]]) {
    await como(u, () => t.falla(() => t.q(`select public.dar_precio_acordado($1, 1000, $2::date)`, [socio, d]), patron));
  }
  await como(uProfe, () => t.falla(() => t.q(`select public.algo_especial_socio($1)`, [socio]), /permiso|rol/i));
  await como(otroDueno, () => t.falla(() => t.q(`select public.algo_especial_socio($1)`, [socio]), /permiso|equipo|gimnasio/i));
  await t.q(`savepoint llave`);
  await t.q(`update public.funciones_nuevas_gimnasio set activa = false where gimnasio_id = $1 and clave = 'algo_especial'`, [t.g]);
  await como(uDueno, () => t.falla(() => t.q(`select public.dar_precio_acordado($1, 1000, $2::date)`, [socio, d]), /no está prendida/));
  await t.q(`rollback to savepoint llave`);
});

test("precio acordado: la cuota sale a ese precio en cualquier medio, la base lo aplica sola", async () => {
  const d = await hoy();
  await como(uDueno, async () => {
    await t.falla(() => t.q(`select public.dar_precio_acordado($1, -1, $2::date)`, [socio, d]), /negativo/);
    await t.q(`select public.dar_precio_acordado($1, 15000, $2::date, ($2::date + 30), 'Le cuesta este mes')`, [socio, d]);
  });
  const r = await como(uRec, async () => {
    const p = await precios();
    assert.equal(p.convenio.tipo, "precio");
    assert.equal(Number(p.convenio.valor), 15000);
    const [{ r }] = await t.q(`select public.vender($1, $2, $3, $4, null) as r`, [t.sede, JSON.stringify([{ tipo: "cuota" }]),
      JSON.stringify([{ medio: "transferencia", monto: 15000 }]), socio]);
    assert.equal(Number(r.total), 15000);
    return r;
  });
  const [{ m }] = await t.q(`select descuento_motivo as m from public.venta_items where venta_id = $1`, [r.venta_id]);
  assert.equal(m, "Precio acordado");
  const e = await como(uDueno, async () => (await t.q(`select public.algo_especial_socio($1) as r`, [socio]))[0].r);
  assert.equal(e.acuerdos.length, 1);
  assert.equal(e.vigente.tipo, "precio");
});

test("anulado o vencido, ya no aplica; la recepción no lo anula", async () => {
  const [{ id }] = await t.q(`select id from public.precios_acordados where socio_id = $1 and anulado_en is null`, [socio]);
  await como(uRec, () => t.falla(() => t.q(`select public.anular_precio_acordado($1)`, [id]), /permiso|rol/i));
  await como(uDueno, () => t.q(`select public.anular_precio_acordado($1)`, [id]));
  await como(uDueno, () => t.falla(() => t.q(`select public.anular_precio_acordado($1)`, [id]), /Ya estaba anulado/));
  await como(uRec, async () => assert.equal((await precios()).convenio, null));
  const [{ id: e }] = await t.q(`select id from public.equipo where usuario_id = $1`, [uDueno]);
  await t.q(`insert into public.precios_acordados (gimnasio_id, socio_id, monto, desde, hasta, creado_por) values ($1,$2,1,now() - interval '40 days', now() - interval '1 day',$3)`, [t.g, socio, e]);
  await como(uRec, async () => assert.equal((await precios()).convenio, null));
});

test("plan privado: solo los elegidos lo tienen o lo pagan; Vender no se lo ofrece a los demás", async () => {
  [{ id: packId }] = await t.q(`insert into public.planes (gimnasio_id, tipo, nombre, cantidad_clases, consume_en, validez_dias) values ($1, 'pack', 'Pack a medida', 4, 'asistencia', 30) returning id`, [t.g]);
  await t.q(`insert into public.precios_plan (gimnasio_id, plan_id, monto, vigente_desde) values ($1, $2, 8000, now() - interval '1 day')`, [t.g, packId]);
  await como(uRec, () => t.falla(() => t.q(`select public.guardar_plan_privado($1, true, $2::uuid[])`, [packId, [socio]]), /permiso|rol/i));
  await como(otroDueno, () => t.falla(() => t.q(`select public.guardar_plan_privado($1, true, $2::uuid[])`, [packId, [socio]]), /permiso|equipo|gimnasio/i));
  const r = await como(uDueno, async () => (await t.q(`select public.guardar_plan_privado($1, true, $2::uuid[]) as r`, [packId, [socio]]))[0].r);
  assert.equal(r.socios, 1);
  await como(uRec, async () => {
    assert.ok((await precios(socio)).packs.some((p) => p.plan_id === packId), "el elegido lo ve");
    assert.ok(!(await precios(otro)).packs.some((p) => p.plan_id === packId), "otro socio no lo ve");
    await t.falla(() => t.q(`select public.vender($1, $2, $3, $4, null)`, [t.sede, JSON.stringify([{ tipo: "pack", plan_id: packId }]),
      JSON.stringify([{ medio: "transferencia", monto: 8000 }]), otro]), /privado/);
  });
  const p = await como(uDueno, async () => (await t.q(`select public.plan_privado($1) as r`, [packId]))[0].r);
  const todos = await como(uDueno, async () => (await t.q(`select public.planes_privados($1, $2) as r`, [t.g, socio]))[0].r);
  assert.equal(todos.socio.socio_id, socio);
  assert.ok(todos.planes.find((x) => x.plan_id === packId).privado);
  await como(uRec, () => t.falla(() => t.q(`select public.planes_privados($1)`, [t.g]), /permiso|rol/i));
  await como(otroDueno, () => t.falla(() => t.q(`select public.planes_privados($1)`, [t.g]), /permiso|equipo|gimnasio/i));
  assert.deepEqual(p.socios.map((x) => x.socio_id), [socio]);
  // Sacarlo de la lista no borra la fila: queda con quitado_en.
  await como(uDueno, () => t.q(`select public.guardar_plan_privado($1, true, '{}'::uuid[])`, [packId]));
  const [{ n }] = await t.q(`select count(*)::int n from public.planes_socios where plan_id = $1 and quitado_en is not null`, [packId]);
  assert.equal(n, 1);
});
