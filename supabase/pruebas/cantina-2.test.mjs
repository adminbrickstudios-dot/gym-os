// Cantina (etapa 15 · C6): combos que descuentan stock, precio por cantidad, vencimientos y mermas en el Resultado.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, g2, agua, gaseosa, combo, comboOtro, otroProd;
async function persona(rol, nombre, gym) {
  const [{ id }] = await t.q(`insert into auth.users (email) values ($1) returning id`, [`${rol}${Math.random()}@ejemplo.invalid`]);
  await t.q(`insert into public.equipo (gimnasio_id, usuario_id, nombre, rol) values ($1,$2,$3,$4)`, [gym ?? t.g, id, nombre, rol]);
  return { id };
}
async function como(uid, fn) {
  await t.db.query("set role authenticated");
  await t.q(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: uid, role: "authenticated" })]);
  try { return await fn(); } finally { await t.db.query("reset role").catch(() => {}); await t.q(`select set_config('request.jwt.claims', '', false)`).catch(() => {}); }
}
const llave = (clave, si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1,$2,$3,now(),now()) on conflict (gimnasio_id, clave) do update set activa = excluded.activa`, [gym ?? t.g, clave, si]);
const producto = async (gym, nombre, precio, stock) => {
  const [{ id }] = await t.q(`insert into public.productos (gimnasio_id, nombre, precio, controla_stock, costo) values ($1,$2,$3,$4,300) returning id`, [gym, nombre, precio, stock != null]);
  if (stock != null) await t.q(`insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, motivo, creado_por) values ($1,$2,$3,'entrada','prueba',(select id from public.equipo where gimnasio_id = $1 limit 1))`, [gym, id, stock]);
  return id;
};
const stock = async (id) => (await t.q(`select privado.stock_producto($1) s`, [id]))[0].s;
const vender = async (prod, cant, estado = "confirmada") => {
  const [{ id }] = await t.q(`insert into public.ventas (gimnasio_id, sede_id, estado, origen, confirmada_en) values ($1,$2,$3,'recepcion', now()) returning id`, [t.g, t.sede, estado]);
  await t.q(`insert into public.venta_items (gimnasio_id, venta_id, tipo, producto_id, descripcion, cantidad, precio_unitario) values ($1,$2,'producto',$3,'x',$4,1000)`, [t.g, id, prod, cant]);
  return id;
};

before(async () => {
  t = await abrir("prueba-cantina-2");
  u.duena = await persona("dueno", "Dueña"); u.rec = await persona("recepcion", "Rec"); u.profe = await persona("profe", "Profe");
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  u.duena2 = await persona("dueno", "Dueña 2", g2);
  agua = await producto(t.g, "Agua", 1000, 20); gaseosa = await producto(t.g, "Gaseosa", 1500, 10); otroProd = await producto(g2, "Ajeno", 500, 5);
  combo = await producto(t.g, "Combo merienda", 2000, null);
  await llave("cantina_2", true); await llave("cantina", true);
});
after(async () => t && t.cerrar());

test("combo: arma, descuenta el stock de cada producto, se devuelve al anular, y los permisos cierran", async () => {
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_combo($1, $2)`, [combo, JSON.stringify([{ producto_id: agua, cantidad: 1 }])]), /Sin permiso|rol/i));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.guardar_combo($1, $2)`, [combo, JSON.stringify([{ producto_id: agua, cantidad: 1 }])]), /Sin permiso|rol|equipo/i));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_combo($1, $2)`, [combo, JSON.stringify([{ producto_id: otroProd, cantidad: 1 }])]), /no es de este gimnasio/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_combo($1, $2)`, [combo, JSON.stringify([{ producto_id: agua, cantidad: 0 }])]), /mayor a cero/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_combo($1, $2)`, [combo, JSON.stringify([{ producto_id: agua, cantidad: 1 }, { producto_id: agua, cantidad: 1 }])]), /dos veces/));
  await como(u.duena.id, () => t.q(`select public.guardar_combo($1, $2)`, [combo, JSON.stringify([{ producto_id: agua, cantidad: 2 }, { producto_id: gaseosa, cantidad: 1 }])]));
  const lista = await como(u.rec.id, async () => (await t.q(`select public.combos_gimnasio($1) r`, [t.g]))[0].r);
  assert.equal(lista.length, 1); assert.equal(lista[0].componentes.length, 2);
  const v = await vender(combo, 3);
  assert.equal(await stock(agua), 20 - 6); assert.equal(await stock(gaseosa), 10 - 3);
  await t.q(`update public.ventas set estado = 'anulada', anulada_en = now(), anulada_motivo = 'prueba', anulada_origen = 'mercadopago' where id = $1`, [v]);
  assert.equal(await stock(agua), 20, "al anular, el stock vuelve"); assert.equal(await stock(gaseosa), 10);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_combo($1, $2)`, [gaseosa, JSON.stringify([{ producto_id: agua, cantidad: 1 }])]), /no lleva stock propio|stock propio/));
});

test("sin la llave nada de lo nuevo anda y el stock de siempre no cambia", async () => {
  await llave("cantina_2", false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_precio_cantidad($1, 3, 800)`, [agua]), /./));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.productos_vencen_semana($1)`, [t.g]), /./));
  assert.equal(await stock(agua), 20);
  await llave("cantina_2", true);
});

test("precio por cantidad: tiene que ser menor y va de a pares; el mostrador lo lee", async () => {
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_precio_cantidad($1, 3, null)`, [agua]), /desde cuántas/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_precio_cantidad($1, 3, 1000)`, [agua]), /menor/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_precio_cantidad($1, 1, 500)`, [agua]), /Desde 2/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.guardar_precio_cantidad($1, 3, 800)`, [agua]), /Sin permiso|rol/i));
  await como(u.duena.id, () => t.q(`select public.guardar_precio_cantidad($1, 3, 800)`, [agua]));
  const p = await como(u.rec.id, async () => (await t.q(`select public.precios_cantidad($1) r`, [t.g]))[0].r);
  assert.equal(p[agua].desde, 3); assert.equal(Number(p[agua].precio), 800);
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.precios_cantidad($1)`, [t.g]), /Sin permiso|rol|equipo/i));
  await como(u.duena.id, () => t.q(`select public.guardar_precio_cantidad($1, null, null)`, [agua]));
});

test("vencimientos: aparece 7 días antes y solo con stock; recepción no lo ve", async () => {
  await como(u.duena.id, () => t.q(`select public.guardar_vencimiento_producto($1, (current_date + 5))`, [gaseosa]));
  await como(u.duena.id, () => t.q(`select public.guardar_vencimiento_producto($1, (current_date + 30))`, [agua]));
  const l = await como(u.duena.id, async () => (await t.q(`select public.productos_vencen_semana($1) r`, [t.g]))[0].r);
  assert.equal(l.length, 1); assert.equal(l[0].nombre, "Gaseosa");
  await como(u.rec.id, () => t.falla(() => t.q(`select public.productos_vencen_semana($1)`, [t.g]), /Sin permiso|rol/i));
  await como(u.duena2.id, () => t.falla(() => t.q(`select public.productos_vencen_semana($1)`, [t.g]), /Sin permiso|rol|equipo/i));
});

test("mermas: suman una sola vez al Resultado como «Mermas»", async () => {
  const antes = await como(u.duena.id, async () => (await t.q(`select public.ganancia_mes($1) r`, [t.g]))[0].r);
  await como(u.duena.id, () => t.q(`select public.registrar_merma($1, 4, 'roto', 'se cayó')`, [agua]));
  const igual = await como(u.duena.id, async () => (await t.q(`select public.ganancia_mes($1) r`, [t.g]))[0].r);
  assert.equal(Number(igual.total), Number(antes.total), "la ganancia de siempre no las cuenta");
  const m = await como(u.duena.id, async () => (await t.q(`select public.ganancia_mes_2($1) r`, [t.g]))[0].r);
  assert.equal(Number(m.mermas), 4 * 300); assert.equal(m.mermas_unidades, 4);
  assert.equal(Number(m.total), Number(antes.total) + 1200); assert.equal(Number(m.ganancia), Number(antes.ganancia) - 1200);
  const m2 = await como(u.duena.id, async () => (await t.q(`select public.ganancia_mes_2($1) r`, [t.g]))[0].r);
  assert.equal(Number(m2.mermas), 1200, "llamarla dos veces no suma dos veces");
  await llave("cantina_2", false);
  const off = await como(u.duena.id, async () => (await t.q(`select public.ganancia_mes_2($1) r`, [t.g]))[0].r);
  assert.equal(off.mermas, undefined); assert.equal(Number(off.total), Number(antes.total));
  await llave("cantina_2", true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.ganancia_mes_2($1)`, [t.g]), /./));
});
