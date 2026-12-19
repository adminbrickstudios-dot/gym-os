#!/usr/bin/env node
// Etapa 15 · Socios 2: cambio de plan en lote (sin cobrar), contacto de emergencia para el profe, consentimiento de WhatsApp con fecha.
//   node scripts/e2e/socios2.mjs   (con scripts/local/levantar.sh corriendo; la llave socios_2 está prendida en los [demo])
import { COMPU, CELU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU);
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/socios`);
  await p.locator("main h1").first().waitFor({ timeout: 30000 });
  await p.locator("[data-elegir-varios]").click();
  const cajas = p.locator("[data-elegir]");
  await cajas.nth(0).check(); await cajas.nth(1).check();
  await p.locator('[data-accion="cambiar-plan"]').click();
  await p.locator("[data-panel-plan]").waitFor({ timeout: 15000 });
  await p.locator("[data-plan-lote] option:not([value=\"\"])").first().waitFor({ timeout: 15000 }).catch(() => {});
  const opciones = await p.locator("[data-plan-lote] option").evaluateAll((xs) => xs.map((x) => ({ v: x.value, t: x.textContent })).filter((x) => x.v));
  if (!opciones.length) console.log("PANEL:", (await p.locator("[data-panel-plan]").innerText()).slice(0, 300));
  chequear(opciones.length >= 1, `la dueña ve ${opciones.length} planes para el lote`, "no hay planes para elegir");
  await p.locator("[data-plan-lote]").selectOption(opciones[opciones.length - 1].v);
  await p.locator("[data-plan-confirmar]").click();
  const msg = p.locator("[data-barra-seleccion] [role=status], [data-barra-seleccion] .mensaje, [data-resultado-lote]").first();
  await p.getByText(/cambios? programados?|Listo: \d+/).first().waitFor({ timeout: 20000 }).then(() => ok("el cambio de plan en lote se programa"), () => falla("no apareció el resultado del cambio en lote"));
  await p.screenshot({ path: ".local/hecho-socios2-lote.png" }).catch(() => {});
  // La ficha de un socio: emergencia + consentimiento.
  const href = await p.locator('main a[href^="/panel/socios/"]:not([data-ficha-completa])').evaluateAll((xs) => xs.map((x) => x.getAttribute("href")).find((h) => /^\/panel\/socios\/[0-9a-f-]{36}$/.test(h ?? "")));
  await p.goto(`${G}${href}`);
  await p.locator("[data-socios-2]").waitFor({ timeout: 30000 });
  chequear(await p.locator("[data-contacto-emergencia]").count() === 1, "la ficha muestra el contacto de emergencia", "falta el contacto de emergencia");
  await p.locator("[data-consentimiento-boton]").click();
  await p.getByText(/Aceptó que le escribamos el/).waitFor({ timeout: 15000 }).then(() => ok("el consentimiento de WhatsApp queda con fecha"), () => falla("el consentimiento no quedó con fecha"));
  await p.context().close();

  for (const [mail, vista, ve] of [["recepcion@ejemplo.invalid", CELU, true]]   // el profe no abre la ficha: el permiso del profe se prueba en la base (socios-2.test.mjs)) {
    const q = await pagina(b, vista);
    await entrar(q, mail);
    await q.goto(`${G}${href}`);
    const hay = await q.locator("[data-contacto-emergencia]").waitFor({ timeout: 20000 }).then(() => true, () => false);
    chequear(hay === ve, `${mail.split("@")[0]} ve el contacto de emergencia`, `${mail.split("@")[0]} no ve el contacto de emergencia`);
    if (mail.startsWith("recepcion")) {
      await q.goto(`${G}/panel/socios`); await q.locator("main h1").first().waitFor({ timeout: 30000 });
      await q.locator("[data-elegir-varios]").click().catch(() => {});
      await q.locator("[data-elegir]").first().check().catch(() => {});
      chequear(await q.locator('[data-accion="cambiar-plan"]').count() === 0, "recepción no ve «Cambiar plan» en lote", "recepción ve «Cambiar plan» en lote");
    }
    await q.context().close();
  }
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
