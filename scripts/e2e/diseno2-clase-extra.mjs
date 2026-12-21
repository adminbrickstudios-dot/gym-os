#!/usr/bin/env node
// Clase extra (Etapa 17/18) con sesión real: la dueña crea una clase suelta fuera de la grilla y aparece en la semana; recepción no ve el botón.
//   node scripts/e2e/diseno2-clase-extra.mjs   (con scripts/local/levantar.sh corriendo)
import { GIMNASIO, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
try {
  const d = await pagina(b, { width: 1366, height: 657 });
  await entrar(d, "duena@ejemplo.invalid");
  const f = new Date(Date.now() + 2 * 86400000);
  const dia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Salta" }).format(f);
  await d.goto(`${G}/panel/clases?semana=${dia}`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-clases-d2]").waitFor({ timeout: 30000 });
  const antesN = await d.locator("[data-clase-d2]").count();
  await d.locator("[data-clase-extra-abrir]").click();
  await d.locator("[data-extra-actividad] option").first().waitFor({ state: "attached", timeout: 30000 });
  await d.locator("[data-extra-cuando]").fill(`${dia}T06:15`);
  await d.locator("[data-extra-cupo]").fill("7");
  await d.locator("[data-extra-crear]").click();
  await d.locator("[data-clase-extra]").waitFor({ state: "detached", timeout: 30000 });
  await d.reload({ waitUntil: "load" });
  await d.locator("[data-clases-d2]").waitFor({ timeout: 30000 });
  const despues = await d.locator("[data-clase-d2]").count();
  chequear(despues === antesN + 1, `la clase extra aparece en la semana (${antesN} → ${despues})`, `no apareció (${antesN} → ${despues})`);
  await d.locator("[data-clase-extra-abrir]").click();
  await d.locator("[data-extra-actividad] option").first().waitFor({ state: "attached", timeout: 30000 });
  await d.locator("[data-extra-duracion]").fill("5");
  await d.locator("[data-extra-crear]").click();
  chequear(await d.locator("[data-clase-extra] [role=alert]").waitFor({ timeout: 20000 }).then(() => true, () => false), "una duración inválida muestra el error de la base", "no mostró el error");
  await d.context().close();
  const r = await pagina(b, { width: 1366, height: 657 });
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/clases`, { waitUntil: "load", timeout: 90000 });
  chequear(await r.locator("[data-clase-extra-abrir]").count() === 0, "recepción no ve «Clase extra»", "recepción ve el botón");
  await r.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
