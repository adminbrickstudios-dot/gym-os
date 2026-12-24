#!/usr/bin/env node
// Etapa 21 · /admin/vista-landing: el super admin abre la vista previa de la página de venta de Pase, ve la llave
// (prendida/apagada, SIN tocarla: prenderla publica la página) y vuelve al Tablero; en el celular no se desborda.
// Sin sesión no entra.   node scripts/e2e/vista-landing.mjs   (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, PLATAFORMA as B, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const b = await navegador();
try {
  const anon = await pagina(b, COMPU);
  await anon.goto(`${B}/admin/vista-landing`);
  chequear(!/\/admin\/vista-landing$/.test(new URL(anon.url()).pathname) || (await anon.locator("[data-llave-landing-venta]").count()) === 0, "sin sesión no se ve la vista previa ni su llave", "sin sesión se ve la vista previa de la landing");
  await anon.context().close();

  const p = await pagina(b, COMPU);
  await entrar(p, "admin@ejemplo.invalid", undefined, B);
  await p.goto(`${B}/admin/vista-landing`);
  const llave = p.locator("[data-llave-landing-venta]");
  await llave.waitFor({ timeout: 60000 });
  chequear(["prendida", "apagada"].includes(await llave.getAttribute("data-llave-landing-venta")), "el admin ve la llave de la página de venta (prendida o apagada)", "la llave no dice su estado");
  chequear(await p.getByRole("link", { name: /Tablero/ }).count() >= 1, "tiene el link “← Tablero”", "falta el link al Tablero");
  await p.getByRole("link", { name: /Tablero/ }).first().click();
  await p.waitForURL(/\/admin$/, { timeout: 30000 });
  ok("vuelve al Tablero");

  const c = await pagina(b, CELU);
  await entrar(c, "admin@ejemplo.invalid", undefined, B);
  await c.goto(`${B}/admin/vista-landing`);
  await c.locator("[data-llave-landing-venta]").waitFor({ timeout: 60000 });
  const ancho = await c.evaluate(() => document.documentElement.scrollWidth);
  chequear(ancho <= CELU.width + 1, `celular sin desborde (${ancho}px)`, `la vista previa desborda a ${ancho}px`);
  if (p.errores.length) falla(`admin: ${p.errores.join(" | ")}`);
} catch (e) {
  falla(`se cortó: ${process.env.E2E_DEPURAR ? e.message : e.message.split("\n")[0]}`);
}
await b.close();
resultado();
