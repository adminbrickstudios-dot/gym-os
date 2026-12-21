#!/usr/bin/env node
// Etapa 18 · el cartel «Estrenás el diseño nuevo»: lo ve el dueño una sola vez, se cierra con «Entendido», no vuelve al recargar,
// la recepción no lo ve y no tapa ningún botón (está en el flujo de la pantalla).
//   node scripts/e2e/novedad-d2.mjs   (con scripts/local/levantar.sh corriendo)
import { GIMNASIO, chequear, entrar, falla, navegador, pagina, resultado, ponerDiseno2 } from "./comun.mjs";

const G = GIMNASIO();
const antes = await ponerDiseno2(true);
const b = await navegador();
try {
  const d = await pagina(b, { width: 1366, height: 657 }, { conNovedad: true });
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/clases`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-novedad-diseno2]").waitFor({ timeout: 30000 });
  const pos = await d.locator("[data-novedad-diseno2]").evaluate((e) => getComputedStyle(e).position);
  chequear(pos !== "fixed" && pos !== "absolute", "el cartel está en el flujo, no flota sobre la pantalla", `posición ${pos}`);
  await d.locator("[data-novedad-diseno2-cerrar]").click();
  chequear((await d.locator("[data-novedad-diseno2]").count()) === 0, "«Entendido» lo cierra", "sigue visible");
  await d.reload({ waitUntil: "load" });
  await d.locator("[data-clases-d2]").waitFor({ timeout: 30000 });
  chequear((await d.locator("[data-novedad-diseno2]").count()) === 0, "recargando no vuelve", "volvió a salir");
  await d.context().close();

  const r = await pagina(b, { width: 1366, height: 657 }, { conNovedad: true });
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/entrada`, { waitUntil: "load", timeout: 90000 });
  await r.waitForTimeout(1500);
  chequear((await r.locator("[data-novedad-diseno2]").count()) === 0, "la recepción no lo ve", "la recepción ve el cartel");
  await r.context().close();
} catch (e) { falla(`se cortó: ${e.message}`); }
finally { await b.close(); await ponerDiseno2(antes); }
resultado();
