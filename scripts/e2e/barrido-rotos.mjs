#!/usr/bin/env node
// Barrido de rotos: cada rol abre las pantallas que su menú le muestra, en 390, 768, 1366×657 y 1920, y TOCA los botones, links, pestañas,
// chips y campos. Falla si: un toque no reacciona en menos de 300 ms · hay error de consola o 4xx/5xx que no sea a propósito · scroll
// horizontal, texto cortado o algo fuera de la pantalla · un botón o campo tapado por otro elemento · un toque de menos de 44 px en celular
// · pantalla en blanco o cargando para siempre · un estado vacío sin su acción.
//   node scripts/e2e/barrido-rotos.mjs [--rol=duena,recepcion] [--tam=390,1366] [--rutas=/panel/caja,/panel/socios] [--max=25]
// Nunca toca lo que borra, cobra, cierra sesión o envía: eso lo prueban los recorridos de cada pantalla.
import { GIMNASIO, capturar, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const TAMS = { "390": { width: 390, height: 844 }, "768": { width: 768, height: 1024 }, "1366": { width: 1366, height: 657 }, "1920": { width: 1920, height: 1080 } };
const ROLES = arg("rol", "duena,encargado,recepcion,profe").split(",");
const TAMANOS = arg("tam", "390,768,1366,1920").split(",");
const MAX = Number(arg("max", "25"));
const RUTAS_PEDIDAS = arg("rutas", "")?.split(",").filter(Boolean);
const EXTRAS = ["/panel/caja/numeros", "/panel/caja/planilla", "/panel/caja/historial"];
const NO_TOCAR = /cerrar sesi|salir|eliminar|borrar|quitar|anular|cerrar caja|cobrar|reabrir|descartar|rechazar|aprobar|enviar|guardar|confirmar|desactivar|dar de baja|vaciar|pagar|publicar|importar|deshacer/i;
// Respuestas que son a propósito (el favicon, los avisos de sesión, las lecturas opcionales).
const ESPERADO = /favicon|\/_next\/image|\/api\/(sesion|push)|manifest|\.map$/i;

const b = await navegador();
const hallazgos = [];
const anotar = (m) => { hallazgos.push(m); falla(m); };

async function revisar(p, rol, tam, ruta, red) {
  const nombre = `${rol} · ${tam} · ${ruta}`;
  const antes = p.errores.length;
  try { await p.goto(`${GIMNASIO()}${ruta}`, { timeout: 90000 }); } catch (e) { return anotar(`${nombre}: no cargó (${e.message.split("\n")[0]})`); }
  await p.waitForLoadState("networkidle").catch(() => {});
  const cargo = await p.waitForFunction(() => !document.querySelector(".esqueleto, [aria-busy='true']"), null, { timeout: 15000 }).then(() => true, () => false);
  const problemas = [];
  if (!cargo) problemas.push("sigue cargando después de 15 s");
  const m = await p.evaluate((esCelu) => {
    const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && s.opacity !== "0"; };
    const dentroDeScroll = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/(auto|scroll)/.test(s.overflowX) && a.scrollWidth > a.clientWidth) return true; } return false; };
    const centroVisible = (x, y, e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const st = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(st.overflowX + st.overflowY)) { const q = a.getBoundingClientRect(); if (x < q.left || x > q.right || y < q.top || y > q.bottom) return false; } } return true; };
    const o = { blanco: document.body.innerText.trim().length < 20, ancho: document.documentElement.scrollWidth - window.innerWidth, cortados: [], fuera: [], tapados: [], chicos: [], vacioSinAccion: false };
    const cerrado = (e) => { const d = e.closest("details:not([open])"); return !!d && !e.closest("summary"); };
    // Etapa 22: las listas de «una pantalla» (d2-filas y compañía) mandan lo que no entra a una columna oculta: lo que queda ENTERO afuera
    // de un contenedor que recorta no se ve ni se toca, así que no cuenta (lo cortado a medias sí). Se mide antes de mover ningún scroll.
    const oculto = (e) => { const r = e.getBoundingClientRect(); for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/(hidden|clip)/.test(s.overflowX + s.overflowY)) { const q = a.getBoundingClientRect(); if (r.left >= q.right - 1 || r.right <= q.left + 1 || r.top >= q.bottom - 1) return true; } } return false; };
    const todos = [...document.querySelectorAll("main *, header *")].filter((e) => vis(e) && !e.closest(".sr-only") && !cerrado(e) && !oculto(e));
    for (const e of todos) {
      const s = getComputedStyle(e), r = e.getBoundingClientRect();
      const txt = (e.children.length === 0 ? e.textContent : "").trim();
      if (txt && e.scrollWidth > e.clientWidth + 2 && /(hidden|clip)/.test(s.overflowX) && !/ellipsis/.test(s.textOverflow) && s.display !== "inline") o.cortados.push(txt.slice(0, 40));
      if (r.right > window.innerWidth + 2 && !dentroDeScroll(e) && !e.closest("[data-hoja-d2], dialog, [aria-hidden='true']")) o.fuera.push(`${(e.textContent ?? "").trim().slice(0, 30) || e.tagName} <${e.tagName.toLowerCase()} ${e.className}> en <${e.parentElement?.className}> x=${Math.round(r.left)}-${Math.round(r.right)} y=${Math.round(r.top)}`);
    }
    const toques = [...document.querySelectorAll("main button, main a[href], main [role=tab], main input:not([type=hidden]), main select, main textarea, header button, header a[href]")].filter((e) => vis(e) && !cerrado(e) && !e.closest(".sr-only") && !oculto(e));
    for (const e of toques) {
      if (e.classList.contains("numero-inicio-a")) continue;   // link estirado: su ::after cubre toda la tarjeta
      const esCaja = e.tagName === "INPUT" && /checkbox|radio/.test(e.type); if (!esCelu || true) e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const r = (esCaja && e.closest("label") ? e.closest("label") : e).getBoundingClientRect(), etiqueta = (e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || e.tagName).trim().slice(0, 30);
      const x = Math.min(Math.max(r.left + r.width / 2, 0), window.innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 0), window.innerHeight - 1);
      if (r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth && centroVisible(x, y, e)) { const t = document.elementFromPoint(x, y); if (t && getComputedStyle(t).pointerEvents !== "none" && !e.closest("label")?.contains(t) && t !== e && !e.contains(t) && !t.contains(e)) o.tapados.push(`${etiqueta} (tapado por ${t.tagName.toLowerCase()}${t.className ? "." + String(t.className).split(" ")[0] : ""}) [${e.outerHTML.slice(0, 90).replace(/\s+/g, " ")}] sobre [${t.outerHTML.slice(0, 90).replace(/\s+/g, " ")}] pos=${Math.round(x)},${Math.round(y)}`); }
      const enLinea = e.tagName === "A" && e.closest("p, li, span, small, td") && e.parentElement && e.parentElement.childNodes.length > 1;
      if (esCelu && (r.height < 43.5 || r.width < 43.5) && !enLinea && !e.closest("[data-barra], .sr-only")) o.chicos.push(`${etiqueta} ${Math.round(r.width)}×${Math.round(r.height)} <${e.tagName.toLowerCase()} ${e.className}>`);
    }
    return o;
  }, tam === "390");
  if (m.blanco) problemas.push("pantalla en blanco");
  if (m.ancho > 1) problemas.push(`scroll horizontal (${m.ancho}px de más)`);
  if (m.cortados.length) problemas.push(`texto cortado: ${[...new Set(m.cortados)].slice(0, 4).join(" | ")}`);
  if (m.fuera.length) problemas.push(`fuera de la pantalla: ${[...new Set(m.fuera)].slice(0, 4).join(" | ")}`);
  if (m.tapados.length) problemas.push(`tapado: ${[...new Set(m.tapados)].slice(0, 4).join(" | ")}`);
  if (m.chicos.length) problemas.push(`toque menor a 44 px: ${[...new Set(m.chicos)].slice(0, 5).join(" | ")}`);
  const errores = [...p.errores.slice(antes), ...red.splice(0)];
  if (errores.length) problemas.push(`errores: ${[...new Set(errores)].slice(0, 3).join(" | ")}`);
  if (problemas.length) { anotar(`${nombre}: ${problemas.join(" · ")}`); await capturar(p, `ROTA-${rol}-${tam}${ruta.replaceAll("/", "-")}`).catch(() => {}); } else ok(nombre);

  // Tocar: cada botón, pestaña, chip y link de la pantalla reacciona en menos de 300 ms.
  const claves = await p.evaluate((no) => {
    const re = new RegExp(no, "i");
    return [...document.querySelectorAll("main button:not([disabled]), main [role=tab], main a[href^='/panel']")].filter((e) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && !re.test((e.getAttribute("aria-label") || e.textContent || "").trim()) && !e.closest("form[data-no-tocar]");
    }).slice(0, 60).map((e, i) => { e.setAttribute("data-barrido", String(i)); return { i, texto: (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().slice(0, 40) }; });
  }, NO_TOCAR.source);
  let tocados = 0;
  for (const c of claves) {
    if (tocados >= MAX) break;
    const el = p.locator(`[data-barrido="${c.i}"]`);
    if (!(await el.count())) continue;
    const reaccion = await p.evaluate(() => { window.__muts = 0; window.__url = location.href; window.__red = 0; const mo = new MutationObserver((l) => { window.__muts += l.length; }); mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }); window.__mo = mo; }).then(() => true, () => false);
    if (!reaccion) break;
    let pedidos = 0; const cuenta = () => { pedidos++; }; p.on("request", cuenta);
    if (await el.evaluate((e) => e.tagName === "A" && new URL(e.href, location.href).href === location.href).catch(() => false)) { p.off("request", cuenta); continue; }   // el link de la pantalla donde ya está: no tiene a dónde ir
    await el.click({ timeout: 3000, noWaitAfter: true }).catch(() => {});
    const t0 = Date.now();   // el reloj arranca cuando el toque se dio (no cuenta lo que tarda el navegador en dejar tocar)
    let cambio = false;
    while (Date.now() - t0 < 300 && !cambio) {
      cambio = await p.evaluate(() => window.__muts > 0 || location.href !== window.__url || !!document.querySelector("dialog[open]")).catch(() => true) || pedidos > 0;
      if (!cambio) await p.waitForTimeout(25);
    }
    p.off("request", cuenta);
    tocados++;
    if (!cambio) anotar(`${nombre}: «${c.texto}» no hizo nada visible en 300 ms`);
    await p.keyboard.press("Escape").catch(() => {});
    if (!p.url().includes(ruta) || new URL(p.url()).pathname !== ruta) { await p.goto(`${GIMNASIO()}${ruta}`, { timeout: 60000 }).catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {}); break; }
  }
  const nuevos = [...p.errores.slice(antes + 0)].filter((x) => !errores.includes(x));
  if (nuevos.length) anotar(`${nombre}: errores al tocar: ${[...new Set(nuevos)].slice(0, 3).join(" | ")}`);
}

for (const rol of ROLES) {
  for (const t of TAMANOS) {
    const p = await pagina(b, TAMS[t]);
    const red = [];
    p.on("response", (r) => { if (r.status() >= 400 && !ESPERADO.test(r.url())) red.push(`HTTP ${r.status()} ${new URL(r.url()).pathname}`); });
    p.on("dialog", (d) => d.dismiss().catch(() => {}));
    try { await entrar(p, `${rol}@ejemplo.invalid`); } catch (e) { anotar(`${rol} · ${t}: no pudo entrar (${e.message.split("\n")[0]})`); await p.context().close(); continue; }
    await p.goto(`${GIMNASIO()}/panel`, { waitUntil: "networkidle" }).catch(() => {});
    const menu = await p.evaluate(() => [...new Set([...document.querySelectorAll("nav a[href^='/panel'], aside a[href^='/panel']")].map((a) => new URL(a.href).pathname))]).catch(() => []);
    const rutas = RUTAS_PEDIDAS.length ? RUTAS_PEDIDAS : [...new Set(["/panel", ...menu, ...(rol === "duena" || rol === "encargado" ? EXTRAS : [])])];
    for (const ruta of rutas) {
      if (p.isClosed()) break;
      await revisar(p, rol, t, ruta, red);
    }
    await p.context().close().catch(() => {});
  }
}
await b.close().catch(() => {});
console.log(`\n${hallazgos.length} hallazgo(s)`);
resultado();
