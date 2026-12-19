#!/usr/bin/env node
// Cantina (llave cantina): merma, llegó mercadería con costo promedio, pedido por WhatsApp, lista de precios con deshacer, conteo, 390 px.
//   node scripts/e2e/cantina.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("cantina", true);
const b = await navegador();
const ir = async (p, pest) => { await p.goto(`${G}/panel/cantina?pestana=${pest}`, { waitUntil: "load", timeout: 90000 }); await aparece(p.locator("[data-cantina]"), 30000); };
try {
  const [{ id: gid }] = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows;
  await db.query(`delete from public.productos where gimnasio_id = $1 and nombre like 'E2E %'`, [gid]).catch(() => {});
  const [{ id: yo }] = (await db.query(`select id from public.equipo where gimnasio_id = $1 and rol = 'dueno' limit 1`, [gid])).rows;
  const [{ id: agua }] = (await db.query(`insert into public.productos (gimnasio_id, nombre, precio, costo, controla_stock, stock_minimo) values ($1,'E2E Agua',1000,600,true,5) returning id`, [gid])).rows;
  await db.query(`insert into public.movimientos_stock (gimnasio_id, producto_id, cantidad, tipo, creado_por) values ($1,$2,4,'entrada',$3)`, [gid, agua, yo]);

  const r = await pagina(b, COMPU); await entrar(r, "recepcion@ejemplo.invalid");
  const rr = await r.goto(`${G}/panel/cantina`, { waitUntil: "load", timeout: 90000 });
  chequear(rr.status() >= 400 || (await r.locator("[data-cantina]").count()) === 0, "la recepción no entra a la Cantina", "la recepción ve la Cantina");

  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await ir(d, "productos");
  chequear(await d.locator(`[data-producto="${agua}"]`).count() === 1, "el producto aparece con su tarjeta", "no aparece la tarjeta del producto");
  await capturar(d, "hecho-e4-productos", true);

  await ir(d, "reponer");
  await aparece(d.locator("[data-pedido]"), 15000);
  chequear(await d.locator("[data-pedido]").getByText("E2E Agua").count() > 0, "el pedido se arma solo con lo que bajó del mínimo", "el pedido no trae el producto bajo el mínimo");
  const sinTel = await d.locator("[data-pedido-wa]").count();
  ok(`pedido por WhatsApp: ${sinTel ? "link listo" : "pide cargar el WhatsApp del proveedor"}`);

  await ir(d, "proveedores");
  await d.locator('[data-form-proveedor] input[name="nombre"]').fill("E2E Mayorista");
  await d.locator('[data-form-proveedor] input[name="telefono"]').fill("+54 9 387 555 0101");
  await d.locator("[data-form-proveedor] button").first().click();
  await d.getByText("Proveedor guardado.").waitFor({ timeout: 20000 });
  ok("se guarda un proveedor");

  await ir(d, "reponer");
  await aparece(d.locator("[data-pedido-wa]"), 15000);
  const href = await d.locator("[data-pedido-wa]").getAttribute("href");
  chequear(/^https:\/\/wa\.me\/\d+\?text=/.test(href ?? "") && decodeURIComponent(href).includes("E2E Agua"), "«Mandar pedido por WhatsApp» abre wa.me con el pedido escrito", `link raro: ${href}`);
  await d.locator('[data-form-llegada] select[name="producto"]').selectOption(agua);
  await d.locator('[data-form-llegada] input[name="cantidad"]').fill("8");
  await d.locator('[data-form-llegada] input[name="costo"]').fill("900");
  await d.locator("[data-form-llegada] button").click();
  await d.getByText(/costo promedio es/).waitFor({ timeout: 20000 });
  const c = (await db.query(`select costo::numeric c from public.productos where id = $1`, [agua])).rows[0].c;
  chequear(Number(c) === 800, "el costo promedio se actualiza (4 a 600 + 8 a 900 = 800)", `costo promedio = ${c}`);

  await ir(d, "mermas");
  await d.locator('[data-form-merma] select[name="producto"]').selectOption(agua);
  await d.locator('[data-form-merma] input[name="cantidad"]').fill("2");
  await d.locator("[data-form-merma] button").click();
  await d.getByText("Merma anotada").waitFor({ timeout: 20000 });
  const st = (await db.query(`select privado.stock_producto($1) n`, [agua])).rows[0].n;
  chequear(st === 10, "la merma baja el stock (12 → 10)", `stock = ${st}`);
  await d.locator('[data-form-merma] input[name="cantidad"]').fill("999");
  await d.locator("[data-form-merma] button").click();
  await d.getByText(/No hay tantas/).waitFor({ timeout: 20000 });
  ok("no deja la merma por debajo de cero");

  await ir(d, "precios");
  await d.locator("[data-lista-precios]").fill("E2E Agua;1000\nNo existe;5");
  await aparece(d.locator("[data-vista-previa]"), 10000);
  await d.locator("[data-aplicar-precios]").click();
  await d.getByText(/cambiaron 1 precios/).waitFor({ timeout: 20000 });
  chequear(Number((await db.query(`select precio::numeric p from public.productos where id = $1`, [agua])).rows[0].p) === 1250, "la lista mantiene el margen (precio 1.000 → 1.250)", "el precio no se movió como se esperaba");
  await d.locator("[data-deshacer-precios]").click();
  await d.getByText(/Deshecho/).waitFor({ timeout: 20000 });
  chequear(Number((await db.query(`select precio::numeric p from public.productos where id = $1`, [agua])).rows[0].p) === 1000, "deshacer vuelve al precio anterior", "deshacer no restauró el precio");

  await ir(d, "conteo");
  await d.locator('input[aria-label="Contado de E2E Agua"]').fill("7");
  await aparece(d.locator("[data-diferencias]"), 10000);
  await d.locator("[data-ajustar-conteo]").click();
  await d.getByText(/se ajustaron 1 productos/).waitFor({ timeout: 20000 });
  chequear((await db.query(`select privado.stock_producto($1) n`, [agua])).rows[0].n === 7, "el conteo ajusta la diferencia", "el conteo no ajustó");

  await ir(d, "ventas");
  await capturar(d, "hecho-e4-ventas", true);

  const c9 = await pagina(b, CELU); await entrar(c9, "duena@ejemplo.invalid");
  for (const pest of ["productos", "reponer", "mermas", "ventas", "proveedores", "precios", "conteo"]) {
    await ir(c9, pest);
    chequear(await c9.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `390 px sin desborde en ${pest}`, `desborda a 390 px en ${pest}`);
  }
  await capturar(c9, "hecho-e4-celular", true);
  for (const p of [r, d, c9]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
  await db.query(`delete from public.movimientos_stock where producto_id = $1`, [agua]);
  await db.query(`delete from public.productos where id = $1`, [agua]).catch(() => {});
  await db.query(`delete from public.proveedores_cantina where nombre = 'E2E Mayorista'`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); await db.end(); await ponerLlave("cantina", antes); }
resultado();
