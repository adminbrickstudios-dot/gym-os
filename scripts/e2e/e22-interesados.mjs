// Etapa 22: Interesados · la tarjeta dice cómo paga (transferencia o mostrador) y «No volvieron» muestra el motivo.
import { COMPU, GIMNASIO, aparece, chequear, consulta, entrar, gimnasioDe, navegador, pagina, resultado, socioDePrueba, unico } from "./comun.mjs";

const g = await gimnasioDe();
const s = await socioDePrueba({ estado: "nuevo" });
const [p1] = await consulta(`insert into public.prospectos (gimnasio_id, nombre, telefono, interes, origen, estado, socio_id) values ($1,$2,$3,$4,'pagina','socio',$5) returning id`,
  [g.id, `Online ${unico()}`, `+549000${unico()}`, "Se anotó online: paga por transferencia (manda el comprobante desde la app).", s.id]);
const n = unico();
const [p2] = await consulta(`insert into public.prospectos (gimnasio_id, nombre, telefono, origen) values ($1,$2,$3,'recepcion') returning id`, [g.id, `No volvio ${n}`, `+549000${n}`]);

const b = await navegador();
const p = await pagina(b, COMPU);
await entrar(p, "duena@ejemplo.invalid");
const ir = async () => { await p.goto(`${GIMNASIO()}/panel/socios?vista=interesados`, { waitUntil: "load", timeout: 90000 }); await p.waitForLoadState("networkidle").catch(() => {}); };
await ir();
chequear(await aparece(p.locator(`article[data-prospecto="${p1.id}"] [data-como-paga]`, { hasText: "transferencia" }), 30000), "la tarjeta dice que paga por transferencia", "la tarjeta no dice cómo paga");

const fila = p.locator("[data-lista-interesados] li[data-prospecto]", { hasText: `No volvio ${n}` });
await p.locator("[data-lista-interesados] button, [data-lista-interesados] a", { hasText: /^Nuevos/ }).first().click().catch(() => {});
chequear(await aparece(fila, 20000), "el interesado está en la lista", "no está en la lista");
await fila.locator('[data-paso="no"]').click();
await fila.locator('[data-motivo="precio"]').click();
let motivo = null;
for (let i = 0; i < 40 && motivo !== "precio"; i++) { await p.waitForTimeout(500); motivo = (await consulta(`select motivo from public.prospectos_eventos where prospecto_id = $1 and tipo = 'no_interesa'`, [p2.id]))[0]?.motivo; }
chequear(motivo === "precio", "queda anotado el motivo", "no se anotó el motivo");
await ir();
chequear(await aparece(p.locator("[data-motivos-no]", { hasText: "El precio" }), 30000), "«No volvieron» muestra el motivo", "no muestra el motivo");
await b.close();
resultado();
