#!/usr/bin/env node
// Caja nueva (llave caja_2) · Cobrar y vender: un producto en efectivo (con vuelto), la cuota de un socio por transferencia, Vender redirige y
// sale del menú, y en el celular no desborda. Prende la llave ella misma y la deja como estaba.
//   node scripts/e2e/caja2-cobrar.mjs     (con scripts/local/levantar.sh corriendo; solo el gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, ponerDiseno2, ponerLlave, resultado, productoDePrueba } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerLlave("caja_2", true);
const antesD2 = await ponerDiseno2(false);   // «de siempre»: con el diseño 2 prendido, Caja se prueba en diseno2-caja
const PRODUCTO = await productoDePrueba();
const b = await navegador();
const numero = (t) => Number(String(t).replace(/[^\d,]/g, "").replace(",", ".") || 0);
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "recepcion@ejemplo.invalid");
  await d.goto(`${G}/panel/caja`, { waitUntil: "load", timeout: 90000 });
  const pos = d.locator("[data-cobrar-y-vender]");
  chequear(await aparece(pos, 30000), "con la llave, Caja abre en Cobrar y vender", "no aparece Cobrar y vender");
  chequear(await d.locator("[data-en-el-cajon]").count() === 0, "la recepción no ve “En el cajón” (arqueo ciego)", "la recepción ve lo que hay en el cajón");
  chequear(await d.locator('[data-item-d2="vender"], aside a[href="/panel/vender"]').count() === 0, "Vender salió del menú", "Vender sigue en el menú");

  // Un producto, en efectivo, con vuelto (si la caja estaba cerrada, se abre sola con el cobro).
  await pos.locator('[data-boton-caja="producto"]', { hasText: PRODUCTO }).click();
  const total = numero(await pos.locator("[data-total-caja]").innerText());
  chequear(total > 0, `el producto suma al cobro (${total})`, "el total quedó vacío");
  await pos.getByRole("button", { name: "Efectivo" }).click();
  const abrir = pos.locator("[data-vuelto] button").last();
  if (await pos.locator("[data-vuelto]").count()) {
    await abrir.click();
    chequear(/Vuelto|Faltan/.test(await pos.locator("[data-vuelto]").innerText()) || numero(await abrir.innerText()) === total, "“Te dio” calcula el vuelto", "no calcula el vuelto");
  }
  // Con la caja cerrada, el efectivo pide abrir el turno acá mismo (no se pierde el cobro).
  const sinCaja = pos.locator('[data-cobrar-sin-caja="abrir"]');
  if (await aparece(sinCaja, 8000)) {
    await sinCaja.locator("input").last().fill("0");
    await sinCaja.locator("[data-abrir-turno]").click();
    await sinCaja.waitFor({ state: "detached", timeout: 30000 });
    ok("abre su turno sin salir del cobro");
  }
  await capturar(d, "hecho-e3-cobrar");
  await pos.locator("[data-cobrar]").click();
  chequear(await aparece(pos.locator("[data-cobrado]"), 30000), "cobra el producto en efectivo", "no cobró el producto");

  // La cuota de un socio, por transferencia: lo dice el veredicto.
  await pos.getByRole("button", { name: "Nueva venta" }).click();
  await pos.getByLabel("Buscar socio o producto").fill("Testigo Sin Pago");
  await pos.locator("[data-socios-hallados] button", { hasText: "Testigo Sin Pago" }).first().click();
  await pos.locator('[data-boton-caja="cuota"]').click();
  await pos.getByRole("button", { name: "Transferencia" }).click();
  await pos.locator("[data-cobrar]").click();
  // Si ya se le cobró hace un momento (una corrida anterior), la base frena y pide el motivo.
  if (await aparece(d.getByRole("button", { name: /Cobrar igual/ }), 3000)) falla("frenó por doble cobro: correr sobre una base recién sembrada");
  chequear(await aparece(pos.locator("[data-cobrado]"), 30000), "cobra la cuota por transferencia", "no cobró la cuota");

  // Lo último que cobraste: está lo recién cobrado, y la recepción no anula, lo pide.
  const ultimo = d.locator("[data-lo-ultimo] [data-venta]").first();
  chequear(await aparece(ultimo, 30000), "lo cobrado aparece en “Lo último que cobraste”", "no aparece en la lista");
  await ultimo.getByRole("button", { name: "Pedir anular" }).click();
  await ultimo.getByLabel("Motivo de la anulación").fill("Prueba: se cobró de más");
  await ultimo.locator("form button[type=submit], form button.boton-peligro").first().click();
  chequear(await aparece(ultimo.locator("[data-pedido-anulacion]"), 30000), "la recepción pide anular y queda avisado", "no quedó el pedido");

  // El recibo sale también como ticket de comandera.
  await d.locator("[data-lo-ultimo] [data-ver-recibo]").first().click();
  await d.evaluate(() => { window.print = () => {}; });
  await d.locator('[data-imprimir-ticket="58"]').click({ timeout: 30000 });
  chequear(await d.locator('[data-recibo][data-ticket="58"]').count() === 1, "el recibo sale como ticket de 58 mm", "no se arma el ticket");

  await d.goto(`${G}/panel/vender`, { waitUntil: "load", timeout: 90000 });
  // Caja es una pestaña de su bloque: la dirección final puede ser /panel/bloque/caja.
  chequear(/\/panel\/(bloque\/)?caja/.test(d.url()) && await aparece(d.locator("[data-cobrar-y-vender]"), 30000), "la dirección vieja de Vender lleva a Caja", `quedó en ${d.url()}`);

  // La planilla: carga rápida (la recepción), y la tabla con totales (la dueña).
  await d.goto(`${G}/panel/caja/planilla`, { waitUntil: "load", timeout: 90000 });
  const rapida = d.locator("[data-carga-rapida]");
  await rapida.getByLabel("Carga rápida").fill("gasto limpieza 850");
  await d.keyboard.press("Enter");
  chequear(await aparece(rapida.locator("[data-carga-entendida]"), 30000), "muestra lo que entendió antes de cargar", "no mostró lo entendido");
  await d.keyboard.press("Enter");
  chequear(await aparece(rapida.locator("[data-carga-hecha]"), 30000), "el segundo Enter carga el gasto", "no cargó el gasto");
  await rapida.getByLabel("Carga rápida").fill("candado 2 transferencia");
  await d.keyboard.press("Enter");
  await rapida.locator("[data-carga-entendida]").waitFor({ timeout: 30000 });
  await rapida.getByRole("button", { name: "Cargar (Enter)" }).click();
  chequear(await aparece(rapida.locator("[data-carga-hecha]", { hasText: "Candado" }), 30000), "carga una venta de producto", "no cargó la venta");
  await rapida.getByLabel("Carga rápida").fill("ingreso 300 cambio");
  await rapida.getByRole("button", { name: "Revisar" }).click();
  await rapida.getByRole("button", { name: "Cargar (Enter)" }).click();
  await rapida.locator("[data-deshacer-ultimo]").click({ timeout: 30000 });
  chequear(await aparece(rapida.locator("[data-carga-hecha]", { hasText: "Deshecho" }), 30000), "lo último se puede deshacer", "no deshizo");
  chequear(await d.locator("[data-planilla]").count() === 0, "la recepción no ve la tabla ni los totales", "la recepción ve totales");

  const du = await pagina(b, COMPU);
  await entrar(du, "duena@ejemplo.invalid");
  await du.goto(`${G}/panel/caja/planilla`, { waitUntil: "load", timeout: 90000 });
  const planilla = du.locator("[data-planilla]");
  chequear(await aparece(planilla.locator('[data-fila="retiro"]', { hasText: "limpieza" }), 30000), "la dueña ve el gasto en la planilla", "no aparece el gasto");
  chequear(Number(await planilla.locator("[data-salio]").getAttribute("data-salio")) >= 850 && Number(await planilla.locator("[data-entro]").getAttribute("data-entro")) > 0, "la fila de totales suma lo que entró y salió", "los totales no suman");
  await planilla.getByLabel("Buscar en la planilla").fill("candado");
  chequear(await planilla.locator("tbody tr").count() >= 1 && await planilla.locator('[data-fila="retiro"]').count() === 0, "el buscador filtra", "no filtra");
  await capturar(du, "hecho-e3-planilla");
  // En la página (el nombre demo.localhost solo lo resuelve el navegador).
  const csv = await du.evaluate(async () => { const r = await fetch("/panel/caja/planilla/exportar?formato=csv"); return { ok: r.ok, texto: await r.text() }; });
  chequear(csv.ok && /Deshecho: cambio/.test(csv.texto), "la planilla se exporta a CSV, con lo deshecho a la vista", "no exporta");
  const xl = await du.evaluate(async () => { const r = await fetch("/panel/caja/planilla/exportar"); const b = new Uint8Array(await r.arrayBuffer()); return { ok: r.ok, tipo: r.headers.get("content-type"), pk: b[0] === 0x50 && b[1] === 0x4b }; });
  chequear(xl.ok && xl.pk && /spreadsheetml/.test(xl.tipo ?? ""), "la planilla se exporta a Excel (.xlsx)", `no exporta Excel: ${JSON.stringify(xl)}`);

  // Nota en la fila: lo registrado no se reescribe, la corrección queda encima.
  await planilla.getByLabel("Buscar en la planilla").fill("");
  const fila = planilla.locator('[data-fila="retiro"]').first();
  await fila.locator("[data-mas-fila] summary").click();
  await fila.locator("[data-anotar]").click();
  await fila.getByLabel("Nota nueva").fill("Era lavandina");
  await fila.getByRole("button", { name: "Guardar" }).click();
  chequear(await aparece(fila.locator("[data-nota-fila]", { hasText: "lavandina" }), 30000), "la nota queda en la fila", "no quedó la nota");

  await du.emulateMedia({ media: "print" });
  chequear(await du.locator("[data-planilla] table").isVisible() && !(await du.locator("[data-pdf-planilla]").isVisible()), "al imprimir sale la tabla sola (PDF)", "la impresión no muestra la tabla sola");
  await du.emulateMedia({ media: "screen" });

  // Carga masiva: revisar, confirmar y deshacer la importación entera.
  const masiva = du.locator("[data-carga-masiva]");
  await du.goto(`${G}/panel/caja/planilla`, { waitUntil: "networkidle" });
  await masiva.locator("summary").click();
  await masiva.getByLabel("Filas para cargar").fill("candado 1 transferencia\ncandado 3 transferencia\ncosa que no existe");
  await masiva.getByRole("button", { name: "Ver antes de cargar" }).click();
  chequear(await aparece(masiva.locator('[data-fila-masiva="error"]'), 30000) && await masiva.locator('[data-fila-masiva="lista"]').count() === 2, "la vista previa marca la fila con error", "la vista previa no separa las filas");
  await masiva.locator("[data-masiva-confirmar]").click();
  await masiva.locator('[data-fila-masiva="hecha"]').nth(1).waitFor({ timeout: 30000 }).catch(() => {});
  chequear(await masiva.locator('[data-fila-masiva="hecha"]').count() === 2, "confirmar carga las filas buenas", "no cargó las dos");
  await capturar(du, "hecho-e3-carga-masiva", true);
  await masiva.locator("[data-masiva-deshacer]").click();
  chequear(await aparece(masiva.getByText("Importación deshecha."), 30000), "deshacer vuelve atrás la importación entera", "no se deshizo");

  await du.goto(`${G}/panel/caja/numeros`, { waitUntil: "load", timeout: 90000 });
  chequear(await aparece(du.locator("[data-entro]"), 30000) && Number(await du.locator("[data-entro]").first().getAttribute("data-entro")) > 0, "Números muestra lo que entró, por medio", "Números vacío");
  chequear(await du.locator('[data-en-el-cajon]:not([data-en-el-cajon=""])').count() === 1, "y lo que hay en el cajón", "sin “En el cajón”");
  chequear(await du.locator("[data-turnos]").count() === 1, "y los turnos del día", "sin turnos");
  await capturar(du, "hecho-e3-numeros", true);

  // Entrada · "Si hoy no puede pagar todo": pase del día al precio del plan, o transferencia pendiente como "Dejar pasar igual" (sin crear pago).
  await d.goto(`${G}/panel/socios?estado=deben`);
  await d.locator('[data-fila-socio]').first().waitFor({ timeout: 30000 });
  // Con historial de entradas en el demo el orden de los vencidos cambia: se prueba con los primeros hasta dar con uno que se puede regularizar hoy.
  const caja = d.locator("[data-no-paga-todo]");
  let nombre = "";
  const hay = await d.locator('[data-fila-socio]').count();
  for (let i = 0; i < Math.min(hay, 10); i++) {
    await d.goto(`${G}/panel/socios?estado=deben`);
    nombre = (await d.locator("[data-fila-socio] .d2-n b").nth(i).innerText()).replace(/#\d+/, "").trim();
    await d.goto(`${G}/panel/entrada`);
    await d.getByLabel("Buscar socio").fill(nombre);
    await d.locator("button.fila", { hasText: nombre }).first().click();
    if (await aparece(caja, 8000)) break;
  }
  chequear(await aparece(caja, 30000), "con deuda, la Entrada ofrece “Si hoy no puede pagar todo”", "no aparece la opción");
  await caja.locator("summary").click();
  chequear(await aparece(caja.locator("[data-pase-del-dia]"), 30000), "muestra el pase del día con su precio", "sin pase del día");
  await caja.locator("[data-transferencia-pendiente]").click();
  const motivo = d.getByLabel("Motivo para dejar pasar");
  chequear(await aparece(motivo, 15000) && await motivo.inputValue() === "Transferencia pendiente", "transferencia pendiente abre “Dejar pasar igual” con el motivo puesto", "no puso el motivo");
  await capturar(d, "hecho-e3-no-puede-pagar", true);

  // Cobrado el pase, la base decide que entra hoy y la entrada queda anotada en el mismo toque.
  await d.goto(`${G}/panel/entrada`);
  await d.getByLabel("Buscar socio").fill(nombre);
  await d.locator("button.fila", { hasText: nombre }).first().click();
  await caja.locator("summary").click();
  await caja.locator('[data-pase-medio="efectivo"]').click();
  const entro = await aparece(d.getByText(/Entrada anotada|Entró|Anotad/).first(), 30000);
  await capturar(d, "hecho-e3-pase-cobrado", true);
  chequear(entro, "cobrado el pase del día, entra y queda anotado", `no quedó anotado: ${(await d.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 400)}`);

  // Paga una parte: el resto queda a cuenta y se ve como saldo pendiente.
  await du.goto(`${G}/panel/configuracion?pestana=cobros`);
  await du.locator('fieldset[data-pestana-activa="cobros"]').waitFor({ timeout: 30000 });
  await du.waitForTimeout(800);
  const fiar = du.locator("label", { hasText: "Se puede cobrar a cuenta" }).locator("input");
  if (!(await fiar.isChecked())) await fiar.click();
  await du.locator('input[aria-label="Tope para fiar"]').fill("300000");
  const pie = du.locator('[data-pie="cobros"]');
  if (!(await pie.locator('button:has-text("Guardar")').isDisabled())) { await pie.locator('button:has-text("Guardar")').click(); await du.waitForTimeout(2500); }

  await d.goto(`${G}/panel/caja`);
  await pos.getByLabel("Buscar socio o producto").fill(nombre);
  await pos.locator("[data-socios-hallados] button", { hasText: nombre }).first().click();
  await pos.locator('[data-boton-caja="producto"]', { hasText: PRODUCTO }).click();
  const una = pos.locator("[data-cobrar-una-parte]");
  chequear(await aparece(una, 30000), "con el fiado prendido aparece “Paga una parte”", "no aparece “Paga una parte”");
  await una.click();
  const t2 = numero(await pos.locator("[data-total-caja]").innerText());
  await pos.getByLabel("Monto 1").fill("100");
  await pos.getByLabel("Monto 2").fill(String(t2 - 100));
  await pos.locator("[data-cobrar]:not([disabled])").click();
  await d.waitForTimeout(4000);
  await d.goto(`${G}/panel/socios`);
  await d.goto(`${G}/panel/entrada`);
  await d.getByLabel("Buscar socio").fill(nombre);
  await d.locator("button.fila", { hasText: nombre }).first().click();
  await d.getByRole("link", { name: /\bficha\b/i }).first().click(); // \b: «Fichar» del encabezado no es la ficha
  const saldo = d.locator("[data-saldo-pendiente]");
  chequear(await aparece(saldo, 30000) && /Saldo pendiente/.test(await saldo.innerText()), "la ficha dice el saldo pendiente", "la ficha no muestra el saldo");
  await capturar(d, "hecho-e3-saldo-pendiente", true);

  // Botones: el dueño los ordena y oculta; queda guardado para todo el gimnasio. La recepción no ordena.
  chequear(await d.locator("[data-ordenar-botones]").count() === 0, "la recepción no ordena los botones", "la recepción puede ordenar");
  await du.goto(`${G}/panel/caja`);
  const nombres = () => du.locator('[data-boton-caja="producto"] .cja-n').allInnerTexts();
  await du.locator('[data-boton-caja="producto"]').first().waitFor({ timeout: 30000 });
  const antesOrden = await nombres();
  await du.locator("[data-ordenar-botones]").click();
  const segundo = du.locator("[data-acomodar]").filter({ has: du.locator('[data-boton-caja="producto"]') }).nth(1);
  await segundo.getByRole("button", { name: "Antes" }).click();
  await du.waitForTimeout(2500);
  await du.reload();
  await du.locator('[data-boton-caja="producto"]').first().waitFor({ timeout: 30000 });
  const despues = await nombres();
  chequear(antesOrden.length > 1 && despues[0] === antesOrden[1] && despues[1] === antesOrden[0], "el orden nuevo queda guardado", `antes ${antesOrden.slice(0, 2)} después ${despues.slice(0, 2)}`);
  await du.locator("[data-ordenar-botones]").click();
  await du.locator("[data-acomodar]").filter({ has: du.locator('[data-boton-caja="producto"]') }).first().getByRole("button", { name: "Ocultar" }).click();
  await du.waitForTimeout(2500);
  await du.reload();
  await du.locator('[data-boton-caja="producto"]').first().waitFor({ timeout: 30000 });
  chequear(!(await nombres()).includes(despues[0]), "lo oculto no se muestra", "sigue a la vista");
  await capturar(du, "hecho-e3-botones", true);

  // Código de barras: se carga en el producto y el buscador lo suma con Enter (lo que hace un lector USB).
  await du.locator("[data-ordenar-botones]").click();
  const casilla = du.locator("[data-acomodar]").filter({ has: du.locator('[data-boton-caja="producto"]:not([disabled])') }).first();
  const conCodigo = (await casilla.locator('[data-boton-caja="producto"] .cja-n').innerText()).trim();
  await casilla.getByLabel("Código de barras").fill("7790001112223");
  await casilla.getByLabel("Código de barras").press("Enter");
  await du.waitForTimeout(2500);
  await du.reload({ waitUntil: "networkidle" });
  const buscador = du.getByLabel("Buscar socio o producto");
  await buscador.fill("7790001112223");
  await buscador.press("Enter");
  chequear(await aparece(du.locator("[data-carrito]").getByText(conCodigo).first(), 15000), "el código de barras suma el producto al cobro (aunque su botón esté oculto)", "el código no sumó nada");

  // Mercado Pago en el mostrador: se prende en Cobros, entra directo y Números lo muestra aparte.
  await du.goto(`${G}/panel/configuracion?pestana=cobros`);
  await du.locator('fieldset[data-pestana-activa="cobros"]').waitFor({ timeout: 30000 });
  await du.waitForTimeout(800);
  const mp = du.locator("label", { hasText: "QR o Point" }).locator("input");
  if (!(await mp.isChecked())) await mp.click();
  const pie2 = du.locator('[data-pie="cobros"]');
  if (!(await pie2.locator('button:has-text("Guardar")').isDisabled())) { await pie2.locator('button:has-text("Guardar")').click(); await du.waitForTimeout(2500); }
  await d.goto(`${G}/panel/caja`, { waitUntil: "networkidle" });
  await pos.locator('[data-boton-caja="producto"]', { hasText: PRODUCTO }).click();
  await pos.getByRole("button", { name: "Mercado Pago" }).click();
  await pos.locator("[data-cobrar]:not([disabled])").click();
  chequear(await aparece(pos.locator("[data-cobrado]"), 30000), "se cobra con Mercado Pago en el mostrador", "no cobró con Mercado Pago");
  await du.goto(`${G}/panel/caja/numeros`, { waitUntil: "networkidle" });
  chequear(await aparece(du.locator("main").getByText("Mercado Pago").first(), 30000), "Números muestra Mercado Pago como medio propio", "Números no lo muestra");

  // Ventas sin conexión: quedan guardadas, se avisan y se mandan solas al volver internet.
  await d.goto(`${G}/panel/caja`, { waitUntil: "networkidle" });
  await pos.locator('[data-boton-caja="producto"]', { hasText: PRODUCTO }).click();
  await d.context().setOffline(true);
  await pos.locator("[data-cobrar]:not([disabled])").click();
  chequear(await aparece(d.locator("[data-ventas-sin-mandar]"), 15000), "sin internet la venta queda guardada y avisada", "la venta sin internet no quedó guardada");
  await d.context().setOffline(false);
  for (let i = d.errores.length - 1; i >= 0; i--) if (/Failed to fetch/.test(d.errores[i])) d.errores.splice(i, 1);   // el corte de red fue a propósito
  await d.evaluate(() => window.dispatchEvent(new Event("online")));
  chequear(await aparece(d.locator('[data-ventas-sin-mandar="0"], .cja-sinred .pildora-verde'), 30000), "al volver internet la venta se manda sola", "la venta guardada no se mandó");

  // D: abrir el cajón sin venta (con motivo), cerrar con diferencia (pide el motivo) y reabrir desde Números.
  await d.goto(`${G}/panel/caja`, { waitUntil: "networkidle" });
  await d.getByRole("button", { name: /Plata · Cerrar caja/ }).first().click();
  await d.locator("[data-abrir-cajon]").first().click();
  await d.locator("[data-cajon-form] button[type=submit]").waitFor({ timeout: 10000 });
  chequear(await d.locator("[data-cajon-form] button[type=submit]").isDisabled(), "abrir el cajón sin motivo no se deja", "se dejó abrir el cajón sin motivo");
  await d.locator("[data-cajon-form] input").fill("Dar vuelto");
  await d.locator("[data-cajon-form] button[type=submit]").click();
  chequear(await aparece(d.locator("[data-cajon-anotado]"), 15000), "el cajón abierto sin venta queda anotado", "no se anotó el cajón");
  if (!(await d.getByRole("button", { name: "Cerrar caja", exact: true }).first().isVisible())) await d.getByRole("button", { name: /Plata · Cerrar caja/ }).first().click();
  await d.getByRole("button", { name: "Cerrar caja", exact: true }).first().click();
  await d.locator('input[placeholder="$ contado"]').fill("1");
  await d.getByRole("button", { name: "Cerrar con este monto" }).click();
  chequear(await aparece(d.locator("[data-motivo-diferencia]"), 30000), "cerrar con diferencia pide el motivo", "no pidió el motivo de la diferencia");
  await d.locator("[data-motivo-diferencia] input").fill("Se dio mal un vuelto");
  await d.locator("[data-motivo-diferencia] button[type=submit]").click();
  chequear(await aparece(d.locator("[data-motivo-anotado]"), 15000), "el motivo de la diferencia queda anotado", "no se anotó el motivo");
  chequear(await d.locator("[data-imprimir-cierre]").count() > 0, "el cierre se puede imprimir", "falta imprimir el cierre");
  await du.goto(`${G}/panel/caja/numeros`, { waitUntil: "networkidle" });
  await du.locator("[data-reabrir]").first().click();
  await du.locator("[data-reabrir-form] input").fill("Faltó cargar un gasto");
  await du.locator("[data-reabrir-form] button[type=submit]").click();
  chequear(await aparece(du.locator("[data-turnos] [data-tn=gris]").first(), 20000), "reabrir la caja cerrada la deja abierta", "la caja no volvió a abrirse");

  const c = await pagina(b, CELU);
  await entrar(c, "recepcion@ejemplo.invalid");
  await c.goto(`${G}/panel/caja`, { waitUntil: "load", timeout: 90000 });
  await c.locator("[data-cobrar-y-vender]").waitFor({ timeout: 30000 });
  chequear(!(await c.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1)), "celular: sin desborde horizontal", "celular: desborda hacia el costado");
  await capturar(c, "hecho-e3-cobrar-celular", true);
  if (d.errores.length) falla(`errores en la página: ${d.errores.join(" | ")}`);
  else ok("sin errores en la página");
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); await ponerDiseno2(antesD2); await ponerLlave("caja_2", antes); }
resultado();
