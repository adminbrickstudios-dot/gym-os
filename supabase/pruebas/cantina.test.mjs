// Cantina (etapa 4): llave, permisos con dos clubes, merma (nunca bajo cero), llegó mercadería con costo promedio,
// pedido sugerido, reporte de ventas y la lista de precios del proveedor con deshacer.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { abrir } from "./_comun.mjs";

let t, u = {}, agua, alfajor, g2, productoAjeno;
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
const prender = (si, gym) => t.q(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) values ($1, 'cantina', $2, now(), now())
  on conflict (gimnasio_id, clave) do update set activa = $2`, [gym ?? t.g, si]);
const stock = async (p) => (await t.q(`select privado.stock_producto($1) n`, [p]))[0].n;
const producto = async (p) => (await t.q(`select precio::numeric, costo::numeric from public.productos where id = $1`, [p]))[0];

before(async () => {
  t = await abrir("prueba-cantina");
  u.duena = await persona("dueno", "Dueña"); u.enc = await persona("encargado", "Enc"); u.rec = await persona("recepcion", "Rec");
  [{ id: agua }] = await t.q(`insert into public.productos (gimnasio_id, nombre, precio, costo, controla_stock, stock_minimo) values ($1,'Agua',1000,600,true,5) returning id`, [t.g]);
  [{ id: alfajor }] = await t.q(`insert into public.productos (gimnasio_id, nombre, precio, costo, controla_stock, stock_minimo) values ($1,'Alfajor',500,250,true,2) returning id`, [t.g]);
  [{ id: g2 }] = await t.q(`insert into public.gimnasios (nombre, slug, zona_horaria) values ('Otro club', $1, 'America/Argentina/Buenos_Aires') returning id`, [`otro-${Math.random().toString(36).slice(2, 8)}`]);
  [{ id: productoAjeno }] = await t.q(`insert into public.productos (gimnasio_id, nombre, precio, costo, controla_stock) values ($1,'Ajeno',900,500,true) returning id`, [g2]);
  await t.q(`insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, creado_por) values ($1,$2,10,'entrada',$3)`, [t.g, agua, u.duena.eq]);
  await t.q(`insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, creado_por) values ($1,$2,10,'entrada',$3)`, [t.g, alfajor, u.duena.eq]);
});
after(async () => t && t.cerrar());

test("sin la llave nada funciona; con la llave, la recepción tampoco", async () => {
  await prender(false);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.registrar_merma($1, 1, 'roto')`, [agua]), /no está prendida|llave|función/i));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.cantina_resumen($1, current_date - 7, current_date)`, [t.g]), /no está prendida|llave|función/i));
  await prender(true);
  await como(u.rec.id, () => t.falla(() => t.q(`select public.registrar_merma($1, 1, 'roto')`, [agua]), /Sin permiso/));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.lista_proveedores_cantina($1)`, [t.g]), /./));
  await como(u.rec.id, () => t.falla(() => t.q(`select public.llego_mercaderia($1, 1, 100)`, [agua]), /Sin permiso/));
});

test("dos clubes: ni producto ni proveedor ni lista de otro club", async () => {
  await prender(true);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.registrar_merma($1, 1, 'roto')`, [productoAjeno]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.lista_proveedores_cantina($1)`, [g2]), /./));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.aplicar_lista_precios($1, $2)`, [t.g, JSON.stringify([{ producto_id: productoAjeno, costo: 600 }])]), /no es de este gimnasio/));
  const [{ p }] = await como(u.duena.id, () => t.q(`select public.guardar_proveedor_cantina($1, null, 'Distribuidora Sur', '+54 9 387 000 0000', null, 'Bebidas', 2) p`, [t.g]));
  const otro = await persona("dueno", "Dueño 2", g2);
  await prender(true, g2);
  await como(otro.id, () => t.falla(() => t.q(`select public.llego_mercaderia($1, 1, 100, $2)`, [productoAjeno, p]), /Ese proveedor no existe/));
  await como(otro.id, () => t.falla(() => t.q(`select public.guardar_proveedor_cantina($1, $2, 'Robado', null, null, null, 1)`, [g2, p]), /no existe/));
  assert.equal((await t.q(`select nombre from public.proveedores_cantina where id = $1`, [p]))[0].nombre, "Distribuidora Sur");
  // Las tablas están cerradas: ni siquiera con permiso de equipo se leen directo.
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.proveedores_cantina`), /permission denied/));
  await como(u.duena.id, () => t.falla(() => t.q(`select * from public.cambios_precio_lote`), /permission denied/));
  // Un nombre repetido en el mismo club avisa; en otro club se puede.
  await como(u.duena.id, () => t.falla(() => t.q(`select public.guardar_proveedor_cantina($1, null, 'distribuidora sur', null, null, null, 1)`, [t.g]), /Ya tenés un proveedor/));
  await como(otro.id, () => t.q(`select public.guardar_proveedor_cantina($1, null, 'Distribuidora Sur', null, null, null, 1)`, [g2]));
});

test("merma: baja el stock, guarda causa y costo, y nunca deja negativo", async () => {
  await prender(true);
  const antes = await stock(agua);
  await como(u.enc.id, async () => {
    assert.equal((await t.q(`select public.registrar_merma($1, 3, 'vencido', 'Se pasó la fecha') n`, [agua]))[0].n, antes - 3);
    await t.falla(() => t.q(`select public.registrar_merma($1, 1, 'robado')`, [agua]), /Elegí la causa/);
    await t.falla(() => t.q(`select public.registrar_merma($1, 0, 'roto')`, [agua]), /mayor a cero/);
    await t.falla(() => t.q(`select public.registrar_merma($1, 999, 'roto')`, [agua]), /No hay tantas/);
  });
  const [m] = await t.q(`select cantidad, causa, costo_unitario::numeric c, tipo from public.movimientos_stock where producto_id = $1 and tipo = 'merma'`, [agua]);
  assert.equal(m.cantidad, -3); assert.equal(m.causa, "vencido"); assert.equal(Number(m.c), 600);
  assert.equal(await stock(agua), antes - 3);
  // Si el producto permite negativo, sí.
  await t.q(`update public.productos set permite_stock_negativo = true where id = $1`, [alfajor]);
  await como(u.duena.id, () => t.q(`select public.registrar_merma($1, 15, 'consumo_interno')`, [alfajor]));
  assert.equal(await stock(alfajor), -5);
  await t.q(`update public.productos set permite_stock_negativo = false where id = $1`, [alfajor]);
  await t.q(`insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, creado_por) values ($1,$2,5,'entrada',$3)`, [t.g, alfajor, u.duena.eq]);
});

test("llegó mercadería: costo promedio ponderado, historial y proveedor", async () => {
  await prender(true);
  const [{ p }] = await como(u.duena.id, () => t.q(`select public.guardar_proveedor_cantina($1, null, 'Mayorista Norte', null, null, 'Golosinas', 3) p`, [t.g]));
  const s0 = await stock(agua);               // 7
  const r = await como(u.enc.id, () => t.q(`select public.llego_mercaderia($1, 14, 900, $2) r`, [agua, p]));
  const costo = Number(r[0].r.costo);
  assert.equal(costo, Math.round(((s0 * 600 + 14 * 900) / (s0 + 14)) * 100) / 100);   // (7*600+14*900)/21 = 800
  assert.equal(costo, 800);
  assert.equal(r[0].r.stock, s0 + 14);
  assert.equal(Number((await producto(agua)).costo), 800);
  const [h] = await t.q(`select cantidad, costo_unitario::numeric c, proveedor_id, tipo from public.movimientos_stock where producto_id = $1 and tipo = 'llegada'`, [agua]);
  assert.equal(h.cantidad, 14); assert.equal(Number(h.c), 900); assert.equal(h.proveedor_id, p);
  await como(u.duena.id, () => t.falla(() => t.q(`select public.llego_mercaderia($1, 1, -5)`, [agua]), /costo/));
  const lista = (await como(u.duena.id, () => t.q(`select public.lista_proveedores_cantina($1) l`, [t.g])))[0].l;
  assert.ok(lista.find((x) => x.id === p).ultimo_pedido, "el proveedor muestra su último pedido");
});

test("pedido sugerido: lo que bajó del mínimo, con el último proveedor", async () => {
  await prender(true);
  await t.q(`insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, creado_por) values ($1,$2,2,'conteo',$3)`, [t.g, alfajor, u.duena.eq]);   // queda en 2 (mínimo 2)
  const ped = (await como(u.duena.id, () => t.q(`select public.pedido_sugerido_cantina($1) p`, [t.g])))[0].p;
  const a = ped.find((x) => x.producto_id === alfajor);
  assert.ok(a, "el alfajor está en el pedido");
  assert.equal(a.faltan, 2 * 2 - 2);
  assert.ok(!ped.find((x) => x.producto_id === agua), "el agua tiene de sobra");
  await como(u.rec.id, () => t.falla(() => t.q(`select public.pedido_sugerido_cantina($1)`, [t.g]), /./));
});

test("reporte: vendido, ganado, margen, plata en stock y lo que no se mueve", async () => {
  await prender(true);
  const [{ id: socio }] = await t.q(`insert into public.socios (gimnasio_id, nombre, apellido, dni) values ($1,'Cli','Ente','31000111') returning id`, [t.g]);
  const [{ id: venta }] = await t.q(`insert into public.ventas (gimnasio_id, sede_id, socio_id, estado, origen, creado_por, confirmada_en) values ($1,$2,$3,'confirmada','recepcion',$4, now()) returning id`, [t.g, t.sede, socio, u.duena.eq]);
  await t.q(`insert into public.venta_items (gimnasio_id, venta_id, tipo, producto_id, descripcion, cantidad, precio_unitario) values ($1,$2,'producto',$3,'Agua',4,1000)`, [t.g, venta, agua]);
  const r = (await como(u.duena.id, () => t.q(`select public.cantina_resumen($1, current_date - 1, current_date + 1) r`, [t.g])))[0].r;
  const fa = r.productos.find((x) => x.producto_id === agua), fb = r.productos.find((x) => x.producto_id === alfajor);
  assert.equal(Number(fa.vendido), 4000); assert.equal(Number(fa.unidades), 4);
  assert.equal(Number(fa.ganado), 4000 - 4 * 800);       // costo promedio 800
  assert.equal(Number(fa.margen), 20);                    // (1000-800)/1000
  assert.equal(fa.sin_movimiento, false);
  assert.equal(fb.sin_movimiento, true);                  // el alfajor no se vendió nunca
  assert.ok(Number(r.totales.vendido) >= 4000);
  assert.ok(Number(fa.perdido_en_mermas) >= 3 * 600, "las mermas del agua suman como pérdida");
  await como(u.duena.id, () => t.falla(() => t.q(`select public.cantina_resumen($1, current_date, current_date - 3)`, [t.g]), /período/));
});

test("lista de precios del proveedor: mantiene el margen y se deshace", async () => {
  await prender(true);
  const a0 = await producto(alfajor);     // precio 500, costo 250
  const r = (await como(u.duena.id, () => t.q(`select public.aplicar_lista_precios($1, $2) r`, [t.g, JSON.stringify([{ producto_id: alfajor, costo: 300 }])])))[0].r;
  assert.equal(r.cambiados, 1);
  const a1 = await producto(alfajor);
  assert.equal(Number(a1.costo), 300); assert.equal(Number(a1.precio), 600);   // 500 * 300/250: el margen sigue en 50%
  await como(u.enc.id, () => t.falla(() => t.q(`select public.aplicar_lista_precios($1, $2)`, [t.g, JSON.stringify([{ producto_id: alfajor, costo: 400 }])]), /Sin permiso/));
  await como(u.enc.id, () => t.falla(() => t.q(`select public.deshacer_lista_precios($1)`, [r.lote_id]), /Sin permiso/));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.aplicar_lista_precios($1, '[]')`, [t.g]), /entre 1 y 500/));
  const d = (await como(u.duena.id, () => t.q(`select public.deshacer_lista_precios($1) d`, [r.lote_id])))[0].d;
  assert.equal(d.restaurados, 1);
  const a2 = await producto(alfajor);
  assert.equal(Number(a2.precio), Number(a0.precio)); assert.equal(Number(a2.costo), Number(a0.costo));
  await como(u.duena.id, () => t.falla(() => t.q(`select public.deshacer_lista_precios($1)`, [r.lote_id]), /ya se deshizo/));
  // Si alguien cambió el precio a mano después, deshacer lo respeta.
  const r2 = (await como(u.duena.id, () => t.q(`select public.aplicar_lista_precios($1, $2) r`, [t.g, JSON.stringify([{ producto_id: alfajor, costo: 500 }])])))[0].r;
  await t.q(`update public.productos set precio = 777 where id = $1`, [alfajor]);
  const d2 = (await como(u.duena.id, () => t.q(`select public.deshacer_lista_precios($1) d`, [r2.lote_id])))[0].d;
  assert.equal(d2.omitidos, 1); assert.equal(Number((await producto(alfajor)).precio), 777);
});
