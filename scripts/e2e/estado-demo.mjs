// 29/11 · "Cada prueba deja el demo como lo encontró". Lo que algunas pruebas prenden en el demo y otras dan por apagado:
// MercadoPago conectado (pay-1, n-nuevas → flujo-cierre veía "Pagar desde acá"). guardarDemo() anota cómo estaba y devolverDemo() lo
// deja igual. Por la base local (scripts/local/levantar.sh): nunca corre contra producción.
import pg from "pg";

import { execSync } from "node:child_process";
const URL_BASE = () => process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim();   // como n-nuevas

export async function guardarDemo(slug = "demo") {
  const db = new pg.Client({ connectionString: URL_BASE() });
  await db.connect();
  const gim = (await db.query("select id from public.gimnasios where slug = $1", [slug])).rows[0]?.id;
  const accesos = gim ? (await db.query("select accesos_activos from public.configuracion_gimnasio where gimnasio_id = $1", [gim])).rows[0]?.accesos_activos ?? null : null;
  const mp = gim ? (await db.query("select id, activo from public.proveedores_pago where gimnasio_id = $1 and proveedor = 'mercadopago'", [gim])).rows : [];
  return {
    /** Lo que da por hecho una prueba que mira "sin cobro online": MercadoPago apagado en el demo (devolverDemo lo deja como estaba). */
    async apagarMercadoPago() { if (gim) await db.query("update public.proveedores_pago set activo = false where gimnasio_id = $1 and proveedor = 'mercadopago'", [gim]); },
    /** Formas de entrada que una prueba da por prendidas (p. ej. "qr_socio"): se suman y devolverDemo deja las de antes. */
    async prenderAccesos(lista) {
      if (gim) await db.query("update public.configuracion_gimnasio set accesos_activos = (select array(select distinct unnest(accesos_activos || $2::text[]))) where gimnasio_id = $1", [gim, lista]);
    },
    async devolverDemo() {
      try {
        if (!gim) return;
        if (accesos) await db.query("update public.configuracion_gimnasio set accesos_activos = $2 where gimnasio_id = $1", [gim, accesos]);
        const antes = new Map(mp.map((x) => [x.id, x.activo]));
        const ahora = (await db.query("select id, activo from public.proveedores_pago where gimnasio_id = $1 and proveedor = 'mercadopago'", [gim])).rows;
        // Lo que no estaba (o estaba apagado) queda apagado; lo que estaba prendido, prendido. No se borra nada (los pagos lo referencian).
        for (const x of ahora) {
          const debe = antes.get(x.id) ?? false;
          if (x.activo !== debe) await db.query("update public.proveedores_pago set activo = $2 where id = $1", [x.id, debe]);
        }
      } finally { await db.end(); }
    },
  };
}
