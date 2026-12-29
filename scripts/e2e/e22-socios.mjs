// Etapa 22: Socios · elegir varios (etiqueta, WhatsApp, cambiar plan), filtrar por etiqueta, marca «A cobrar» del autoalta y orden guardado.
import { COMPU, GIMNASIO, aparece, chequear, consulta, entrar, navegador, pagina, resultado, socioDePrueba, unico } from "./comun.mjs";

const n = unico();
const uno = await socioDePrueba({ apellido: `Lote${n}`, nombre: "Ana" });
const dos = await socioDePrueba({ apellido: `Lote${n}`, nombre: "Bruno" });
const web = await socioDePrueba({ estado: "nuevo", apellido: `Lote${n}`, nombre: "Cora" });
await consulta(`update public.socios set origen = 'alta_web' where id = $1`, [web.id]);
const etiqueta = `e2e-${n}`;

const b = await navegador();
const p = await pagina(b, COMPU);
await entrar(p, "duena@ejemplo.invalid");
const lista = async (extra = "") => { await p.goto(`${GIMNASIO()}/panel/socios?q=Lote${n}${extra}`, { waitUntil: "load", timeout: 90000 }); await p.waitForLoadState("networkidle").catch(() => {}); };

await lista();
chequear(await aparece(p.locator(`[data-fila-socio="${web.id}"] [data-a-cobrar]`), 30000), "el autoalta sin pagar lleva la marca A COBRAR", "falta la marca A COBRAR");
await p.locator("[data-elegir-varios]").click();
await p.locator(`[data-elegir="${uno.id}"]`).check();
await p.locator(`[data-elegir="${dos.id}"]`).check();
chequear(await aparece(p.locator('[data-barra-seleccion="2"]')), "con dos elegidos aparece la barra", "no aparece la barra");

await p.locator('[data-accion="whatsapp"]').click();
chequear(await aparece(p.locator("[data-panel-whatsapp] a[data-wa-socio]").nth(1), 30000), "arma un WhatsApp por elegido", "no arma los WhatsApp");
chequear((await p.locator("[data-wa-socio]").first().getAttribute("href")).startsWith("https://wa.me/"), "salen por wa.me", "el link no es wa.me");

await p.locator('[data-accion="etiqueta"]').click();
await p.locator("[data-panel-etiqueta] input").fill(etiqueta);
await p.locator('[data-panel-etiqueta] button[type="submit"]').click();
chequear(await aparece(p.getByText(/puesta a 2 socios/), 30000), "pone la etiqueta a los dos", "no puso la etiqueta");

await p.locator('[data-accion="cambiar-plan"]').click();
const sel = p.locator("[data-plan-lote]");
await p.locator("[data-plan-lote]:not([disabled])").waitFor({ timeout: 30000 });
await sel.selectOption({ index: 1 });
await p.locator("[data-plan-confirmar]").click();
chequear(await aparece(p.getByText(/programad[oa]s? a/), 30000), "programa el cambio de plan en lote", "no programó el cambio de plan");

await lista();
await p.locator("[data-filtro-etiqueta] summary").click();
await p.locator("[data-filtro-etiqueta] a", { hasText: etiqueta }).click();
await p.waitForURL(/etiqueta=/, { timeout: 30000 });
await p.waitForLoadState("networkidle").catch(() => {});
chequear(await aparece(p.locator(`[data-fila-socio="${uno.id}"]`)) && (await p.locator(`[data-fila-socio="${web.id}"]`).count()) === 0, "el filtro por etiqueta trae solo los etiquetados", "el filtro por etiqueta no filtra");

await lista();
await p.locator('[data-orden="socios"] select').selectOption("nuevos");
let primero = null;
for (let i = 0; i < 40 && primero !== web.id; i++) { await p.waitForTimeout(500); primero = await p.locator("[data-fila-socio]").first().getAttribute("data-fila-socio"); }
chequear(primero === web.id, "el orden «Los más nuevos» pone al último primero", "el orden no cambió la lista");
await lista();
chequear((await p.locator('[data-orden="socios"] select').inputValue()) === "nuevos", "el orden queda guardado", "el orden no quedó guardado");
await p.locator('[data-orden="socios"] select').selectOption("nombre");
await p.waitForTimeout(2000);

await b.close();
resultado();
