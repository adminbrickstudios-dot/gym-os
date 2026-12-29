// Etapa 22: Resultado · «Más del mes» trae tasa de cobro, morosidad, lo que les debés a los socios, retención, motivos de baja, cupones, encuesta y por sede.
import { CELU, COMPU, GIMNASIO, aparece, chequear, consulta, entrar, navegador, pagina, resultado, socioDePrueba } from "./comun.mjs";

// Datos propios: uno que debe, uno al día (se le debe servicio) y una baja de este mes con motivo.
await socioDePrueba({ estado: "vencido" });
const feliz = await socioDePrueba();
const { id: g } = feliz.gimnasio;
await consulta(`insert into public.encuestas (gimnasio_id, socio_id, puntaje) values ($1,$2,10)`, [g, feliz.id]);
const [cupon] = await consulta(`insert into public.cupones (gimnasio_id, codigo, tipo, valor, creado_por) select $1,$2,'porcentaje',10,e.id from public.equipo e where e.gimnasio_id = $1 limit 1 returning id`, [g, `E22${feliz.apellido.slice(3)}`]);
await consulta(`insert into public.cupones_usos (gimnasio_id, cupon_id, venta_id, socio_id) select $1,$2,v.id,$3 from public.ventas v where v.socio_id = $3 limit 1`, [g, cupon.id, feliz.id]);
const baja = await socioDePrueba();
await consulta(`update public.socios set dado_de_baja_en = now(), motivo_baja = 'precio' where id = $1`, [baja.id]);

const b = await navegador();
for (const [vista, nombre] of [[COMPU, "compu"], [CELU, "celular"]]) {
  const p = await pagina(b, vista);
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${GIMNASIO()}/panel/resultado`, { waitUntil: "load", timeout: 90000 });
  chequear((await p.locator("[data-mas-del-mes]").count()) === 0, `${nombre}: la pantalla no carga lo de más de entrada`, "cargó la hoja sin pedirla");
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("[data-mas-mes]").first().click();
  const hoja = p.locator("dialog[data-hoja-d2][open] [data-mas-del-mes]");
  chequear(await aparece(hoja, 40000), `${nombre}: abre «Más del mes»`, "no abrió la hoja");
  for (const [sel, que] of [["[data-tasa-cobro]", "tasa de cobro"], ["[data-morosidad]", "morosidad"], ["[data-retencion-numeros]", "retención"], ["[data-encuesta-resultado]", "¿Nos recomiendan?"], ["[data-cupones-resultado]", "cupones usados"], ["[data-deuda-socios]", "lo que les debés"], ["[data-motivos-baja]", "motivos de baja"]]) {
    chequear((await hoja.locator(sel).count()) > 0, `${nombre}: está ${que}`, `falta ${que}`);
  }
}
const r = await pagina(b, COMPU);
await entrar(r, "recepcion@ejemplo.invalid");
await r.goto(`${GIMNASIO()}/panel/resultado?mas=1`, { waitUntil: "load", timeout: 90000 });
chequear((await r.locator("[data-mas-del-mes], [data-deuda-socios]").count()) === 0, "recepción no ve la plata del mes", "recepción ve «Más del mes»");
await b.close();
resultado();
