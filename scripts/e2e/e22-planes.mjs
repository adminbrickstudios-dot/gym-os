// Etapa 22: en Planes, duplicar un plan, ver su historial de precios y cargar el descuento por pagar 3 meses juntos.
import { COMPU, GIMNASIO, abrirMasPlan, aparece, chequear, consulta, entrar, gimnasioDe, navegador, pagina, resultado, unico } from "./comun.mjs";

const g = await gimnasioDe();
const nombre = `Plan e2e ${unico()}`;
const [{ id }] = await consulta(`insert into public.planes (gimnasio_id, tipo, nombre, duracion_meses, renovacion) values ($1,'membresia',$2,1,'desde_vencimiento') returning id`, [g.id, nombre]);
await consulta(`insert into public.precios_plan (gimnasio_id, plan_id, monto, vigente_desde) values ($1,$2,12345,'2020-01-01T00:00:00Z')`, [g.id, id]);

const b = await navegador();
const p = await pagina(b, COMPU);
await entrar(p, "duena@ejemplo.invalid");
await p.goto(`${GIMNASIO()}/panel/planes`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
const tarjeta = p.locator(`[data-plan="${nombre}"]`);
await abrirMasPlan(tarjeta);
await tarjeta.locator("[data-detalle-plan]").click();
chequear(await aparece(tarjeta.locator("[data-historial-precios] li"), 30000), "muestra el historial de precios", "no muestra el historial");
await tarjeta.getByLabel("Descuento por 3 meses").fill("10");
await tarjeta.locator('[data-guardar-adelantado="3"]').click();
chequear(await aparece(tarjeta.getByText(/Guardado: 10%/), 20000), "guarda el descuento de 3 meses", "no guardó el descuento");
const [d] = await consulta(`select porcentaje::int p from public.descuentos_adelantado where plan_id = $1 and meses = 3`, [id]);
chequear(d?.p === 10, "el descuento quedó en la base", "el descuento no está en la base");

await p.goto(`${GIMNASIO()}/panel/planes`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
await abrirMasPlan(tarjeta);
await tarjeta.locator("[data-duplicar-plan]").click();
let copias = [];
for (let i = 0; i < 40 && !copias.length; i++) {
  await p.waitForTimeout(500);
  copias = await consulta(`select nombre, activo from public.planes where gimnasio_id = $1 and nombre like $2 and id <> $3`, [g.id, `${nombre}%`, id]);
}
chequear(copias.length === 1 && !copias[0].activo, "duplicar deja una copia pausada", `la copia no quedó bien (${JSON.stringify(copias)})`);
chequear(await aparece(p.locator(`[data-plan="${copias[0]?.nombre}"]`), 30000), "la copia aparece en la lista", "la copia no aparece");

await consulta(`update public.planes set activo = false where gimnasio_id = $1 and nombre like $2`, [g.id, `${nombre}%`]);
await b.close();
resultado();
