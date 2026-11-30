#!/usr/bin/env node
// VD-11 · Menú nuevo y redirecciones: cada rol ve su menú con los nombres
// nuevos y en el orden del doc 03 §1; el encargado sin permiso no ve Gastos;
// cada ruta vieja sigue abriendo (o redirige); los accesos rápidos siguen
// llevando a su pantalla; Ctrl+K encuentra por el nombre viejo y el nuevo;
// en el celular (390 px) el menú abre y no desborda.
//   node scripts/e2e/vd-11.mjs     (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, PANTALLA_ROTA, capturar, chequear, entrar, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
// Las rutas viejas del panel que tienen que seguir andando (espejo de src/lib/panel/rutas.ts RUTAS_VIEJAS).
const VIEJAS = ["/panel/tareas", "/panel/avisos", "/panel/vencen-hoy", "/panel/retencion", "/panel/prospectos", "/panel/vender", "/panel/planes",
  "/panel/resumen", "/panel/resultado", "/panel/transferencias", "/panel/caja", "/panel/clases", "/panel/entrada", "/panel/socios", "/panel/rutinas", "/panel/eventos"];
const SIN_PERMISO = /No tenés acceso|Tu rol no tiene acceso|Sin permiso|no tiene acceso/i;

/** Los links del menú lateral (compu), en orden: [{ href, texto }]. */
const menu = (p) => p.locator('aside nav[aria-label="Secciones"] a').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), texto: a.innerText.split("\n")[0].trim() })));
const hrefs = (m) => m.map((x) => x.href);

const b = await navegador();
try {
  // ── Dueña: nombres nuevos, orden y grupos ─────────────────────────
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel`);
  await d.locator('aside nav[aria-label="Secciones"]').waitFor({ timeout: 30000 });
  // Vuelta grande 29/11 · ítem 1: el menú de VD-11 (nombres, orden y grupos) lo reemplazó el menú en bloques: lo prueba organizacion-menu.mjs
  // (cada rol, sus entradas, las pestañas y la barra del celular). Acá siguen las rutas viejas, los accesos rápidos y Ctrl+K.
  ok("menú de VD-11 apartado: lo reemplazó el menú en bloques (organizacion-menu.mjs)");
  await capturar(d, "vd-11-menu-compu");

  // ── Las rutas viejas siguen abriendo ──────────────────────────────
  for (const ruta of VIEJAS) {
    const r = await d.goto(`${G}${ruta}`).catch(() => null);
    const texto = await d.locator("body").innerText().catch(() => "");
    const sano = r && r.status() < 400 && !PANTALLA_ROTA.test(texto) && !SIN_PERMISO.test(texto) && new URL(d.url()).pathname.startsWith("/panel");
    chequear(sano, `la ruta vieja ${ruta} abre (${new URL(d.url()).pathname})`, `${ruta} no abre: HTTP ${r?.status()} en ${d.url()}`);
  }

  // ── Accesos rápidos: siguen llevando a su pantalla ────────────────
  await d.goto(`${G}/panel`);
  const grilla = d.locator('section[aria-label="Accesos rápidos"] a');
  await grilla.first().waitFor({ timeout: 30000 });
  const accesos = await grilla.evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), texto: a.innerText.trim() })));
  const vender = accesos.find((a) => a.href === "/panel/vender");
  chequear(!vender || /Productos y stock/.test(vender.texto), "el acceso rápido a Vender sigue yendo a /panel/vender con el nombre nuevo", `acceso: ${JSON.stringify(vender)}`);
  chequear(accesos.length > 0 && accesos.every((a) => a.href?.startsWith("/panel")), "todos los accesos rápidos llevan a una pantalla del panel", JSON.stringify(accesos));

  // ── Ctrl+K: el nombre nuevo y el viejo encuentran lo mismo ────────
  for (const [consulta, href] of [["vencen hoy", "/panel/vencen-hoy"], ["prospectos", "/panel/prospectos"], ["vender", "/panel/vender"], ["planes y precios", "/panel/planes"], ["interesados", "/panel/prospectos"], ["productos y stock", "/panel/vender"]]) {
    await d.goto(`${G}/panel`);
    await d.keyboard.press("Control+k");
    await d.locator('input[placeholder*="ección"]').first().fill(consulta);
    const hay = await d.locator(`[role="dialog"][aria-label="Buscar"] a[href="${href}"]:visible`).count();
    chequear(hay > 0, `Ctrl+K con “${consulta}” encuentra ${href}`, `Ctrl+K con “${consulta}” no muestra ${href}`);
    await d.keyboard.press("Escape");
  }

  // Cada rol y el celular: en organizacion-menu.mjs (ítem 1, 29/11).
} finally {
  await b.close().catch(() => {});
}
resultado();
