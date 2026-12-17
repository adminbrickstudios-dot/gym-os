// La planilla (planilla_caja): dueña y encargado ven ventas y movimientos del período; la recepción, el profe y otro gimnasio, no.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {};
async function persona(rol, nombre) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  const [{ id: eid }] = await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4) returning id`, [t.g, id, nombre, rol]);
  return { id, eid };
}
async function como(usuario, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: usuario, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role"); await t.q(`select set_config('request.jwt.claims', '', false)`); }
}
const planilla = async (usuario, desde = null) => (await como(usuario, () => t.q(`select public.planilla_caja($1, $2) v`, [t.sede, desde])))[0].v.filas;

before(async () => {
  t = await abrir("prueba-planilla");
  u.duena = await persona("dueno", "Dueña"); u.ana = await persona("recepcion", "Ana"); u.profe = await persona("profe", "Diego");
  const [{ id: caja }] = await t.q(`select id from public.cajas where gimnasio_id = $1 and sede_id = $2 limit 1`, [t.g, t.sede]);
  const [{ id: turno }] = await como(u.ana.id, () => t.q(`select public.abrir_caja($1, 100) id`, [caja]));
  await como(u.ana.id, () => t.q(`select public.movimiento_caja($1, 'retiro', 30, 'Gasto · limpieza')`, [turno]));
  await como(u.ana.id, () => t.q(`select public.vender($1, $2::jsonb, $3::jsonb, null, $4)`,
    [t.sede, JSON.stringify([{ tipo: "otro", cantidad: 1, descripcion: "Toalla", precio_unitario: 500 }]), JSON.stringify([{ medio: "efectivo", monto: 500 }]), turno]));
});
after(async () => t && t.cerrar());

test("la dueña ve la venta y el retiro de hoy, con signo; un período al revés es un error", async () => {
  const filas = await planilla(u.duena.id);
  assert.deepEqual(filas.map((f) => [f.tipo, Number(f.monto), f.medio, f.cuenta]).sort(), [["otro", 500, "efectivo", true], ["retiro", -30, "efectivo", true]]);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.planilla_caja($1, '2027-01-02', '2027-01-01')`, [t.sede]), /al revés/));
});

test("la recepción, el profe y la gente de otro gimnasio no la ven", async () => {
  for (const quien of [u.ana.id, u.profe.id]) await como(quien, () => t.falla(() => t.q(`select public.planilla_caja($1)`, [t.sede]), /permiso/i));
  const [{ id: ajeno }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`ajeno${Math.random()}@ejemplo.invalid`]);
  await como(ajeno, () => t.falla(() => t.q(`select public.planilla_caja($1)`, [t.sede]), /permiso/i));
});

test("los números suman lo mismo que la planilla y solo para dueño y encargado", async () => {
  const [{ v }] = await como(u.duena.id, () => t.q(`select public.numeros_caja($1) v`, [t.sede]));
  assert.equal(Number(v.entro), 500);
  assert.equal(Number(v.salio), 30);
  assert.deepEqual(v.por_medio.map((x) => [x.clave, Number(x.monto)]), [["efectivo", 500]]);
  assert.deepEqual(v.por_tipo.map((x) => [x.clave, Number(x.monto)]), [["otro", 500]]);
  assert.equal(v.paso, "hora");
  for (const quien of [u.ana.id, u.profe.id]) await como(quien, () => t.falla(() => t.q(`select public.numeros_caja($1)`, [t.sede]), /permiso/i));
});

test("una nota sobre un movimiento la ve la planilla; la recepción no puede anotar; de otra cosa, no", async () => {
  await t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'caja_2', true, now(), now())
             on conflict (gimnasio_id, clave) do update set activa = true`, [t.g]);
  const retiro = (await planilla(u.duena.id)).find((f) => f.tipo === "retiro").id;
  await como(u.duena.id, () => t.q(`select public.agregar_nota_sobre($1, 'movimiento_caja', $2, 'Era lavandina')`, [t.g, retiro]));
  assert.deepEqual((await planilla(u.duena.id)).find((f) => f.id === retiro).notas, ["Era lavandina"]);
  await como(u.ana.id, () => t.falla(() => t.q(`select public.agregar_nota_sobre($1, 'movimiento_caja', $2, 'x')`, [t.g, retiro]), /permiso/i));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.agregar_nota_sobre($1, 'venta', $2, 'x')`, [t.g, retiro]), /permiso/i));
});

test("un gasto de caja sale del cajón y entra UNA vez en los gastos; deshacerlo anula los dos", async () => {
  const gastos = async () => (await t.q(`select coalesce(sum(monto), 0)::numeric as s, count(*)::int as n from public.gastos where gimnasio_id = $1 and anulado_en is null`, [t.g]))[0];
  const antes = await gastos();
  const [{ turno }] = await t.q(`select id as turno from public.turnos_caja where gimnasio_id = $1 and cerrado_en is null limit 1`, [t.g]);
  const [{ mov }] = await como(u.duena.id, () => t.q(`select public.gasto_de_caja($1, 350, 'lavandina') as mov`, [turno]));
  assert.equal(Number((await gastos()).s), Number(antes.s) + 350);
  await como(u.duena.id, () => t.q(`select public.deshacer_gasto_de_caja($1)`, [mov]));
  assert.equal(Number((await gastos()).s), Number(antes.s));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.deshacer_gasto_de_caja($1)`, [mov]), /ya se había deshecho/));
  const movs = await t.q(`select tipo from public.movimientos_caja where gimnasio_id = $1 and motivo like '%lavandina%' order by creado_en`, [t.g]);
  assert.deepEqual(movs.map((x) => x.tipo), ["retiro", "ingreso"]);
});
