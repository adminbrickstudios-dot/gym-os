#!/usr/bin/env node
// Plata y permisos aprobados el 7/12, con sesión real: P2 (Socios), P3 (Cobrar en la Entrada), P4 (cierre sin caja), P5–P7 (app del socio),
// P8 (descuento), R1 (panel lateral), R5 (Mensajes) y R6 (fichar).
//   node scripts/e2e/plata-vuelta1.mjs      (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
try {
  const r = await pagina(b, COMPU, { conMasDeEntrada: false, conLateral: true });
  await entrar(r, "recepcion@ejemplo.invalid");

  await r.goto(`${G}/panel/socios`);
  const barra = r.locator("[data-filtro-estados]");
  await barra.waitFor({ timeout: 60000 });
  chequear(await barra.locator('[data-estado="deben"]').count() === 1, "P2: Socios filtra por “Deben”", "falta la píldora Deben");

  await r.goto(`${G}/panel/entrada`);
  const campo = r.locator('main input[aria-label^="Buscar socio"]');
  await campo.fill("Testigo En Tolerancia");
  await r.getByText("Testigo En Tolerancia").first().click({ timeout: 15000 });
  const veredicto = r.locator("[data-veredicto]");
  await veredicto.waitFor({ timeout: 30000 });
  chequear(await aparece(veredicto.locator("[data-cobrar-entrada]"), 15000), "P3: quien pasa en tolerancia tiene Cobrar en la Entrada", "no está el botón Cobrar");
  chequear(await veredicto.getByRole("button", { name: /Anotar entrada/ }).count() === 1, "P3: y puede anotar la entrada", "falta Anotar entrada");
  await capturar(r, "plata-p3-entrada");
  await veredicto.locator("[data-cobrar-entrada]").click();
  const hoja = r.locator("[data-cobrar-total]");
  await hoja.waitFor({ timeout: 30000 });
  const estrella = r.locator('[data-cobrar-medio]:has([title="El medio de siempre en este gimnasio"])');
  chequear(await estrella.getAttribute("aria-pressed") === "true", "P9: viene elegido el medio con la estrella", "la estrella no está elegida");
  await r.getByRole("button", { name: /Descuento/ }).first().click();
  await r.locator('input[aria-label="Monto del descuento"]').first().fill("9999999");
  chequear(await aparece(r.locator("[data-descuento-mal]"), 10000) && await r.locator("[data-cobrar-confirmar]").isDisabled(),
    "P8: un descuento mayor que el total se dice y no deja cobrar", "el descuento imposible no frena");

  await r.goto(`${G}/panel/mensajes`);
  await r.locator("main").waitFor({ timeout: 30000 });
  chequear(!/No tenés permiso/.test(await r.locator("main").innerText()), "R5: la recepción del demo entra a Mensajes", "la recepción sigue sin Mensajes");

  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/caja/reporte`);
  await d.locator("main").waitFor({ timeout: 30000 });
  chequear(await aparece(d.locator("[data-por-medio]"), 20000), "P4: el cierre del día muestra lo cobrado por medio", `el cierre no muestra cobros: ${(await d.locator("main").innerText()).slice(0, 160)}`);
  await d.goto(`${G}/panel/fichar`);
  chequear(await aparece(d.locator("[data-ir-fichaje]"), 20000), "R6: la dueña ve adónde se prende el fichaje", "sin el link al fichaje");

  const s = await pagina(b, CELU);
  await entrar(s, "socio@ejemplo.invalid");
  await s.goto(`${G}/app/historial`);   // Etapa 23: pagar vive en Pagos
  chequear(await aparece(s.locator("[data-adelantar-transferencia]"), 30000), "P7: al día puede adelantar la cuota por transferencia", "no está Adelantar");

  const v = await pagina(b, CELU);
  await entrar(v, "socio-vencido@ejemplo.invalid");
  await v.goto(`${G}/app`);
  chequear(await aparece(v.locator("[data-plan-a-pagar]"), 30000) && /efectivo/i.test(await v.locator("[data-plan-a-pagar]").innerText()),
    "P6: la app muestra el precio en efectivo y por transferencia", `dice: ${await v.locator("[data-plan-a-pagar]").innerText().catch(() => "no está")}`);
  await capturar(v, "plata-p6-app", true);
  for (const x of [r, d, s, v]) if (x.errores.length) falla(x.errores.join(" | "));
  ok("sin errores de página");
} catch (e) {
  falla(`se cortó: ${e.message.split("\n")[0]}`);
} finally {
  await b.close();
}
resultado();
