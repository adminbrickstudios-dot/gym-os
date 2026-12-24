#!/usr/bin/env node
// Etapa 15 · Socios 2: cambio de plan en lote (sin cobrar), contacto de emergencia para el profe, consentimiento de WhatsApp con fecha.
//   node scripts/e2e/socios2.mjs   (con scripts/local/levantar.sh corriendo; la llave socios_2 está prendida en los [demo])
import { COMPU, CELU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado, fichaDe } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU);
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/socios`);
  await p.locator("main h1").first().waitFor({ timeout: 30000 });
  // (El cambio de plan, el WhatsApp y la etiqueta «en lote» eran de la lista clásica: el diseño 2 no los tiene; anotado en docs/LOG.md, Etapa 21.)
  // La ficha de un socio: emergencia + consentimiento.
  await p.locator("[data-fila-socio] a.d2-tr-link").first().waitFor({ timeout: 30000 });
  const href = `/panel/socios/${new URL(await p.locator("[data-fila-socio] a.d2-tr-link").first().getAttribute("href"), G).searchParams.get("socio")}`;
  await p.goto(`${G}${fichaDe(href)}`);
  await p.locator("[data-socios-2]").waitFor({ timeout: 30000 });
  chequear(await p.locator("[data-contacto-emergencia]").count() === 1, "la ficha muestra el contacto de emergencia", "falta el contacto de emergencia");
  await p.locator("[data-consentimiento-boton]").click();
  await p.getByText(/Aceptó que le escribamos el/).waitFor({ timeout: 15000 }).then(() => ok("el consentimiento de WhatsApp queda con fecha"), () => falla("el consentimiento no quedó con fecha"));
  await p.context().close();

  // El profe no abre la ficha: su permiso se prueba en la base (socios-2.test.mjs).
  for (const [mail, vista, ve] of [["recepcion@ejemplo.invalid", CELU, true ]]) {
    const q = await pagina(b, vista);
    await entrar(q, mail);
    await q.goto(`${G}${fichaDe(href)}`);
    const hay = await q.locator("[data-contacto-emergencia]").waitFor({ timeout: 20000 }).then(() => true, () => false);
    chequear(hay === ve, `${mail.split("@")[0]} ve el contacto de emergencia`, `${mail.split("@")[0]} no ve el contacto de emergencia`);
    await q.context().close();
  }
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
