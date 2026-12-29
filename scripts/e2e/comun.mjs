// Ayudas para probar pantallas con sesión real contra la app local
// (scripts/local/levantar.sh). Nunca apuntan a producción.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

export const PUERTO = process.env.PUERTO_APP ?? "3123";
export const PLATAFORMA = `http://localhost:${PUERTO}`;
export const GIMNASIO = (slug = "demo") => `http://${slug}.localhost:${PUERTO}`;
export const CLAVE_DEMO = "demo-gymos";
export const CAPTURAS = process.env.CAPTURAS ?? join(process.cwd(), ".local", "capturas");
export const COMPU = { width: 1440, height: 900 };
export const CELU = { width: 390, height: 844 };

if (/supabase\.co|vercel\.app/.test(process.env.BASE ?? "")) {
  console.error("Las pruebas de pantalla corren solo contra la app local.");
  process.exit(1);
}

let pasos = 0;
let fallas = 0;
export const ok = (m) => console.log(`✓ ${++pasos}. ${m}`);
let ultimaPagina = null;
const pendientes = [];
export const falla = (m) => {
  fallas++; console.log(`✗ ${m}`);
  // Para investigar: foto y texto de la última pantalla abierta en el momento de la falla (se guardan antes de cerrar el navegador).
  const p = ultimaPagina;
  if (p && !p.isClosed() && pendientes.length < 6) {
    const n = `falla-${process.argv[1]?.split(/[\\/]/).pop()?.replace(".mjs", "")}-${fallas}`;
    mkdirSync(CAPTURAS, { recursive: true });
    pendientes.push(p.screenshot({ path: join(CAPTURAS, `${n}.jpg`), type: "jpeg", quality: 60, timeout: 5000 }).catch(() => {}));
    pendientes.push(p.locator("main").first().innerText({ timeout: 3000 }).then((t) => console.log(`  [pantalla ${p.url()}] ${t.replace(/\s+/g, " ").slice(0, 1500)}`)).catch(() => {}));
  }
};
/** Un paso que pasa o falla según la condición. */
export const chequear = (condicion, siPasa, siFalla) => (condicion ? ok(siPasa) : falla(siFalla));
let avisosReact = 0;
const rutasReact = new Set();
export const resultado = () => {
  if (avisosReact) console.log(`⚠ ${avisosReact} aviso(s) de hidratación de React (#418, se recupera sola; VD-TRI1) en: ${[...rutasReact].join(", ") || "—"}`);
  console.log(fallas ? `\n✗ ${fallas} falla(s) en ${pasos + fallas} pasos` : `\n✓ ${pasos} pasos en verde`);
  process.exitCode = fallas ? 1 : 0;
};

/** Navegador con *.localhost resuelto a la compu (demo.localhost, box.localhost…). */
export async function navegador({ camara = false, video = null } = {}) {
  // camara: una cámara de mentira (Chrome dibuja un patrón) que da permiso sola, para probar las fotos.
  // video: lo que "filma" esa cámara (un .y4m; el .mjpeg Chrome no lo toma), por ejemplo un QR para el lector de la Entrada.
  const extra = camara || video ? ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] : [];
  if (video) extra.push(`--use-file-for-fake-video-capture=${video}`);
  const nav = await chromium.launch({ args: ["--host-resolver-rules=MAP *.localhost 127.0.0.1", ...extra] });
  const cerrar = nav.close.bind(nav);
  nav.close = async (...a) => { await Promise.allSettled(pendientes); return cerrar(...a); };
  return nav;
}

/** Página nueva que junta errores de la página y respuestas 5xx. */
export async function pagina(b, viewport = COMPU, opciones = {}) {
  // opciones: más del contexto (por ejemplo el userAgent de un iPhone).
  // conAyuda: true deja que salgan los globos de ayuda (VD-31); solo e2e/vd-31.mjs lo pide.
  // conLateral: true deja que tocar un socio abra el panel lateral ("ver sin entrar", Pase 2.0). Sin eso (las pruebas de antes de Pase 2.0),
  // tocar un socio va a su ficha, como siempre: un script de inicio marca el link con data-ficha-completa antes de que lo vea la app.
  // conMasDeEntrada: false deja "Más de Entrada" (ítem 5) como lo ve la gente: una hoja que se abre con su botón. Sin eso (las pruebas de antes
  // del ítem 5, que miran Hoy, Invitados, la caja del turno o la emergencia en la Entrada), un script de inicio la muestra abierta y en el
  // lugar (no flotando), como era la columna de la derecha. No cambia nada de la app: es solo de las pruebas. e2e/inicio-entrada.mjs la prueba de verdad.
  const { conAyuda = false, conMayusculas = false, conLateral = false, conMasDeEntrada = true, conNovedad = false, conPasos = false, ...deContexto } = opciones;
  const ctx = await b.newContext({ viewport, deviceScaleFactor: 1, ...deContexto });
  // Etapa 18: el cartel «Estrenás el diseño nuevo» (una vez por navegador) ocupa lugar en la pantalla; las pruebas lo dan por visto, salvo novedad-d2.mjs (conNovedad: true).
  if (!conNovedad) await ctx.addInitScript(() => { try { localStorage.setItem("pase.novedad.diseno2.visto", "1"); } catch {} });
  // Pase 2.0 (Pista): los títulos salen en mayúsculas por CSS (text-transform) y el innerText de Playwright las devuelve ya transformadas. Los recorridos comprueban
  // el contenido, no el estilo: siempre leen el texto como se escribió (desde el 26/11 Pista es el único estilo). Las capturas y el inventario piden
  // conMayusculas: true para ver el diseño de verdad.
  if (!conLateral) {
    await ctx.addInitScript(() => {
      document.addEventListener("click", (e) => {
        const a = e.target?.closest?.("a[href]");
        if (a && /^\/panel\/socios\/[0-9a-f-]{36}$/.test(new URL(a.href, location.href).pathname)) a.setAttribute("data-ficha-completa", "");
      }, true);
    });
  }
  // Etapa 23 · 2: el alta va en dos pasos; las pruebas de antes llenan todo de una. conPasos: true muestra los pasos como los ve la gente.
  if (!conPasos) {
    await ctx.addInitScript(() => {
      const poner = () => { const s = document.createElement("style"); s.textContent = '[data-paso-alta].paso-oculto { display: grid !important; gap: 1rem; } [data-seguir-alta] { display: none !important; }'; document.head.appendChild(s); };
      if (document.head) poner(); else document.addEventListener("DOMContentLoaded", poner, { once: true });
    });
  }
  if (conMasDeEntrada) {
    await ctx.addInitScript(() => {
      const abrir = () => document.querySelectorAll("dialog[data-hoja-mas-entrada]:not([open])").forEach((d) => {
        d.style.cssText = "position:static;display:block;height:auto;max-height:none;width:auto;max-width:none;margin:0;border:0;padding:0;background:transparent";
        d.show();
      });
      new MutationObserver(abrir).observe(document, { childList: true, subtree: true });
    });
  }
  if (!conMayusculas) {
    await ctx.addInitScript(() => {
      const poner = () => { const s = document.createElement("style"); s.setAttribute("data-e2e-sin-mayusculas", ""); s.textContent = "*, *::before, *::after { text-transform: none !important; }"; document.head.appendChild(s); };
      if (document.head) poner(); else document.addEventListener("DOMContentLoaded", poner, { once: true });
    });
  }
  // F8.2: los recorridos que dependían de la hora del día (fallaban entre las 21 y las 24 h) fijan la hora del
  // navegador a las 12:00 de hoy en Buenos Aires (el reloj sigue corriendo: es setSystemTime, no un reloj congelado).
  // Se pide con HORA_NAVEGADOR=mediodia al principio del recorrido. La hora del servidor no cambia.
  if (process.env.HORA_NAVEGADOR === "mediodia") {
    const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
    await ctx.clock.setSystemTime(new Date(`${hoy}T12:00:00-03:00`));
  }
  // VD-31: sin esto, el globo de ayuda de la primera visita empujaría el contenido de cada pantalla.
  // La app lo respeta SOLO con PERMITIR_SIN_AYUDA=1 (lo pone scripts/local/levantar.sh; nunca en producción).
  if (!conAyuda) {
    await ctx.addCookies(["demo", "demo-box"].map((s) => GIMNASIO(s)).concat(PLATAFORMA)
      .map((url) => ({ name: "gymos_sin_ayuda", value: "1", url })));
  }
  const p = await ctx.newPage();
  p.errores = [];
  ultimaPagina = p;
  // Con la app compilada el HTML llega antes que React, y el contenido de la pantalla (que viene en
  // streaming) se hidrata después que el marco: un clic en ese momento se pierde. Después de cada
  // carga o cambio de dirección se espera a que React tome la página y a que la red se calme.
  const listo = async () => {
    await p.waitForFunction(() => document.documentElement.dataset.hidratado === "1" && !document.querySelector('[data-pagina-hidratada="0"]'),
      null, { timeout: 20000 }).catch(() => {});
    // Y a que se calmen las consultas que la propia pantalla dispara al abrir (las precargas de los links y la
    // renovación de la Entrada): una acción mandada en ese instante guardaba bien pero la pantalla no se refrescaba.
    await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  };
  for (const metodo of ["goto", "reload", "waitForURL"]) {
    const original = p[metodo].bind(p);
    p[metodo] = async (...a) => {
      // Vuelta grande 29/11 · ítem 1: Pase 2.0 es el único. Una pantalla que pasó a ser pestaña vive en /panel/bloque/<x>?pestana=<sección>;
      // las pruebas que esperan la dirección de siempre (/panel/socios?estado=…) la aceptan también en su forma de pestaña.
      if (metodo === "waitForURL" && a[0] !== undefined) a[0] = aceptaPestana(a[0]);
      // Antes de irse de una pantalla se espera a que terminen sus pedidos (una acción del servidor a medio contestar al cortar la carga deja errores de React en la página vieja).
      if (metodo === "goto" && ultimaPagina === p) await p.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
      if (metodo === "goto") p.irse = Date.now();
      const r = await original(...a);
      // 29/11: about:blank no tiene React: esperar su hidratación costaba 20 s por vuelta (viajes.mjs y _lentas lo usan entre pantallas).
      if (!(metodo === "goto" && typeof a[0] === "string" && a[0].startsWith("about:"))) await listo();
      return r;
    };
  }
  p.on("framenavigated", (fr) => { if (fr === p.mainFrame()) p.irse = 0; });
  if (process.env.E2E_ERRORES) p.on("pageerror", (e) => console.log(`  [error de página tras el paso ${pasos}] ${p.url()} ${e.message.slice(0, 90)}`));
  p.on("pageerror", (e) => {
    // Al irse de una pantalla con goto, React de la página vieja puede quejarse mientras el navegador la cierra (#418 / parentNode de un DOM que ya no está): eso no es de la app.
    // Hidratación #418 (y el "parentNode" que le sigue): React la recupera solo (rehace la pantalla en el cliente), la pantalla anda,
    // y solo pasa en la app compilada. Está en la COLA (VD-TRI1). No hace fallar el recorrido, pero se cuenta y se muestra al final.
    if (/Minified React error #418|reading .parentNode./.test(e.message)) { avisosReact++; if (!/parentNode/.test(e.message)) rutasReact.add(p.url().replace(/^https?:[/][/][^/]+/, "").split("?")[0]); return; }
    p.errores.push(`error en la página (${p.url().replace(/^https?:[/][/][^/]+/, "")}): ${e.message.slice(0, 200)}`);
  });
  p.on("response", (r) => { if (r.status() >= 500) p.errores.push(`HTTP ${r.status()} ${r.url()}`); });
  // Diagnóstico de sesión: cuando algo redirige al ingreso (o borra la cookie de sesión), queda escrito con la ruta y el método.
  p.on("response", (r) => {
    const u = r.url(), loc = r.headers()["location"] ?? "", sc = r.headers()["set-cookie"] ?? "";
    if (r.status() >= 300 && r.status() < 400 && /\/ingresar/.test(loc)) console.log(`  [sesión] ${r.status()} ${r.request().method()} ${u.slice(0, 110)} → ${loc.slice(0, 80)}`);
    if (/sb-[^=]*auth-token[^;]*=;|Max-Age=0|expires=Thu, 01 Jan 1970/i.test(sc)) console.log(`  [sesión] cookie de sesión borrada por ${r.request().method()} ${u.slice(0, 110)} (${r.status()})`);
  });
  p.on("dialog", (d) => d.accept());
  // E2E_CONSOLA=1: muestra los errores y advertencias de la consola del navegador (para investigar).
  if (process.env.E2E_CONSOLA) p.on("console", (m) => { if (["error", "warning"].includes(m.type())) console.log(`  [consola ${m.type()}] ${p.url()} ${m.text().slice(0, Number(process.env.E2E_CONSOLA) > 1 ? 4000 : 300)}`); });
  if (process.env.E2E_CONSOLA) {
    p.on("response", (r) => { if (r.status() >= 400) console.log(`  [http ${r.status()}] ${r.request().method()} ${r.url().slice(0, 140)}`); });
    p.on("requestfailed", (r) => console.log(`  [red fallo] ${r.method()} ${r.url().slice(0, 140)} ${r.failure()?.errorText}`));
  }
  return p;
}

/** Entra con mail y contraseña desde /ingresar de `base` y espera salir de /ingresar. */
export async function entrar(p, mail, clave = CLAVE_DEMO, base = GIMNASIO()) {
  await p.goto(`${base}/ingresar`);
  await p.fill("input[name=email]", mail);
  await p.fill("input[type=password]", clave);
  await p.click("button[type=submit]");
  await p.waitForURL((u) => !u.pathname.startsWith("/ingresar"), { timeout: 60000 });
}

/** Socio: celular → código (lo lee de .local/codigos.json, que escribe supabase-local). */
export async function entrarSocio(p, telefono, base = GIMNASIO()) {
  await p.goto(`${base}/ingresar?modo=socio`);
  // Desde BASE-2 lo primero es mail y contraseña: el código por celular está en la vía "Celular".
  if (!(await p.locator("input[name=telefono]").count())) await p.getByRole("button", { name: /Celular/ }).click();
  await p.fill("input[name=telefono]", telefono);
  await p.click('button:has-text("código")');
  await p.locator("input[name=codigo]").waitFor({ timeout: 30000 });
  const codigos = JSON.parse(readFileSync(join(process.cwd(), ".local", "codigos.json"), "utf8"));
  const c = codigos[telefono] ?? Object.values(codigos).pop();
  await p.fill("input[name=codigo]", String(c?.codigo ?? c));
  // Con 6 dígitos el formulario se manda solo (VD-33): si el botón ya no está, no hay nada que tocar.
  await p.waitForURL(/\/app/, { timeout: 5000 }).catch(async () => {
    if (await p.locator("button[type=submit]:not([disabled])").count()) await p.click("button[type=submit]:not([disabled])", { timeout: 5000 }).catch(() => {});
  });
  await p.waitForURL(/\/app/, { timeout: 60000 });
}

/** Captura JPG en .local/capturas/<nombre>.jpg (para mirarla, no se commitea). */
export async function capturar(p, nombre, completa = false) {
  mkdirSync(CAPTURAS, { recursive: true });
  await p.screenshot({ path: join(CAPTURAS, `${nombre}.jpg`), type: "jpeg", quality: 80, fullPage: completa });
}

/** true si el elemento aparece dentro de unos segundos (React puede tardar un instante en pintar). */
/**
 * ¿El color que se ve es el del gimnasio? Desde el 26/11 Pista pinta el acento corrido para leerse (4,5:1, hacia blanco o negro: mismo tono)
 * y, desde Z8, corrido unos grados si se parece al semáforo. Vale el mismo color, uno cercano (≤ 130) o uno del mismo tono (≤ 30°).
 * Acepta #rrggbb o rgb(r, g, b).
 */
export function esElAcento(visto, acento) {
  const aRgb = (c) => { c = String(c ?? "").trim().toLowerCase(); const m = c.match(/^#?([0-9a-f]{6})$/); if (m) { const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } const r = c.match(/rgba?\(([^)]+)\)/); return r ? r[1].split(/[ ,/]+/).filter(Boolean).slice(0, 3).map(Number) : null; };
  const tono = ([r, g, b]) => { [r, g, b] = [r / 255, g / 255, b / 255]; const max = Math.max(r, g, b), d = max - Math.min(r, g, b); if (d < 0.08) return null; const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  const a = aRgb(visto), b = aRgb(acento);
  if (!a || !b) return false;
  if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= 130) return true;
  const ta = tono(a), tb = tono(b);
  return ta != null && tb != null && Math.min(Math.abs(ta - tb), 360 - Math.abs(ta - tb)) <= 30;
}

export const aparece = (loc, ms = 5000) => loc.first().waitFor({ timeout: ms }).then(() => true, () => false);

/** Texto que delata una pantalla rota (error de Next o boundary). */
export const PANTALLA_ROTA = /Application error|Something went wrong|Algo salió mal|Unhandled Runtime Error/i;

/** Después de "✅ Cobrar" en Vender: espera "Cobrado $…" o corta con el error que muestra. */
export async function esperarCobro(p) {
  const r = await Promise.race([
    p.getByText(/^Cobrado \$/).first().waitFor({ timeout: 30000 }).then(() => null),
    p.locator('aside [role="alert"]').waitFor({ timeout: 30000 }).then(async () => await p.locator('aside [role="alert"]').innerText()),
  ]);
  // VD-50: si la misma cuota se cobró hace poco, la base frena; los recorridos que cobran dos veces a propósito siguen con motivo.
  if (r && /ya cobró esta cuota/.test(r)) {
    await p.locator("[data-cobrar-doble-igual]").click();
    await p.locator("[data-cobrar-doble-motivo]").fill("Otro cobro, a propósito (prueba)");
    await p.locator('button:has-text("Cobrar")').click();
    await p.getByText(/^Cobrado \$/).first().waitFor({ timeout: 30000 });
    return;
  }
  if (r) throw new Error(`al cobrar: ${r}`);
}

/**
 * Pedido HTTP con la sesión de un contexto del navegador. El navegador resuelve `demo.localhost` solo, pero el cliente de
 * pedidos de Playwright usa el DNS del sistema (en Windows no lo resuelve): se va a 127.0.0.1 con el Host y las cookies a mano.
 */
export async function api(ctx, metodo, ruta, opciones = {}, slug = "demo") {
  const cookie = (await ctx.cookies(GIMNASIO(slug))).map((c) => `${c.name}=${c.value}`).join("; ");
  return ctx.request.fetch(`http://127.0.0.1:${PUERTO}${ruta}`, {
    method: metodo, ...opciones, headers: { host: `${slug}.localhost:${PUERTO}`, cookie, ...(opciones.headers ?? {}) },
  });
}

/** D49: los formularios públicos ("Quiero ser socio", "Quiero una demo") no aceptan un envío con menos de 3 segundos abierto. Esperar a que el contador de la página llegue. */
export async function esperarAntiRobot(pagina) {
  const p = typeof pagina.page === "function" ? pagina.page() : pagina;
  await p.waitForFunction(() => Number(document.querySelector("input[name=segundos]")?.value) >= 3, null, { timeout: 30000 });
}

/**
 * D83: la llave "Mostrar Crear mi cuenta" de Tu página (la mueve la dueña, y la guarda revalidando la página del gimnasio).
 * Con las altas con plan apagadas, "registro cerrado del todo" = esta llave apagada también. `d` es una página con la sesión de la dueña.
 */
export async function llaveCrearCuenta(d, visible, base = GIMNASIO()) {
  await d.goto(`${base}/panel/pagina`);
  const caja = d.locator("[data-crear-cuenta-llave] input[type=checkbox]");
  await caja.waitFor({ timeout: 60000 });
  if ((await caja.isChecked()) === visible) return;
  const respuesta = d.waitForResponse((r) => r.request().method() === "POST" && (r.url().includes("/panel/pagina") || /\/panel\/bloque\/ajustes\?(.*&)?pestana=pagina/.test(r.url())), { timeout: 30000 });
  await (visible ? caja.check() : caja.uncheck());
  await respuesta;
}

// Vuelta grande 29/11 · ítem 1: la dirección "de siempre" de una pestaña (/panel/bloque/socios?pestana=retencion&x=1 → /panel/retencion?x=1).
// Las secciones salen de src/lib/panel/rutas.ts (DESTINO), sin copiarlas acá.
const DESTINO_E2E = Object.fromEntries([...readFileSync(join(process.cwd(), "src/lib/panel/rutas.ts"), "utf8")
  .matchAll(/^\s+([a-z_]+): "(\/panel[^"]*)"/gm)].map((m) => [m[1], m[2]]));
export function direccionDeSiempre(url) {
  const u = new URL(url);
  const m = /^\/panel\/bloque\/[a-z]+$/.exec(u.pathname);
  if (!m) return url;
  const sec = u.searchParams.get("pestana") ?? PRIMERA_PESTANA[u.pathname.split("/").pop()] ?? "";
  const ruta = sec === "hoy" ? "/panel/hoy" : sec === "prospectos" ? "/panel/socios" : DESTINO_E2E[sec];
  if (!ruta) return url;
  const q = new URLSearchParams(u.search); q.delete("pestana");
  const sub = q.get("sub"); if (sub) { q.delete("sub"); q.set("pestana", sub); }
  if (sec === "prospectos") q.set("vista", "interesados");
  return `${u.origin}${ruta}${q.toString() ? `?${q}` : ""}`;
}
// La primera pestaña de cada bloque (/panel/bloque/resultado sin ?pestana= abre Resultado), de src/lib/panel/organizacion.ts.
const PRIMERA_PESTANA = Object.fromEntries([...readFileSync(join(process.cwd(), "src/lib/panel/organizacion.ts"), "utf8")
  .matchAll(/\{ clave: "([a-z]+)",[\s\S]*?pestanas: \[\{ seccion: "([a-z_]+)"/g)].map((m) => [m[1], m[2]]));
function aceptaPestana(esperado) {
  if (typeof esperado === "function") return (u) => esperado(u) || esperado(new URL(direccionDeSiempre(u.toString())));
  const coincide = (u) => {
    const s = u.toString();
    if (esperado instanceof RegExp) return esperado.test(s);
    if (esperado.includes("*")) { const re = new RegExp("^" + esperado.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, ".*").replace(/(?<!\.)\*/g, "[^/]*") + "$"); return re.test(s); }
    return s === esperado;
  };
  return (u) => coincide(u) || coincide(new URL(direccionDeSiempre(u.toString())));
}

/** Vuelta grande 29/11 · ítem 1: ¿la sección está en el menú? Un link directo en el lateral, o una pestaña del bloque de la pantalla actual. */
export async function enElMenu(p, ruta) {
  if (await p.locator(`aside a[href="${ruta}"]`).count()) return true;
  const hrefs = await p.locator("[data-pestanas-bloque] a[href]").evaluateAll((xs) => xs.map((x) => x.href));
  return hrefs.some((h) => new URL(direccionDeSiempre(h)).pathname === ruta);
}

/** Diseño 2 (16/12): con la llave diseno_2 prendida la pantalla es la del molde y los recorridos de la pantalla de siempre no aplican (los cubren los diseno2-*).
 *  Estos recorridos se corren con la llave apagada (DISENO2_DEMO=no) para fijar lo de hoy. Si está prendida, deja el aviso y termina bien. */
export async function saltarSiDiseno2(b, nota) {
  const p = await pagina(b, COMPU);
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${GIMNASIO()}/panel`, { waitUntil: "load", timeout: 90000 });
  const prendida = (await p.locator("[data-diseno-2=si]").count()) > 0;
  await p.context().close();
  if (prendida) { ok(nota); await b.close(); resultado(); process.exit(process.exitCode ?? 0); }
}

/** Los recorridos diseno2-* prenden la llave ellos mismos (levantar.sh la deja apagada: los demás fijan las pantallas de un gimnasio real) y la
 *  dejan como estaba. El proxy guarda la dirección 60 s: cuando la llave cambia de verdad, se espera a que venza. */
export const ponerDiseno2 = (activa) => ponerLlave("diseno_2", activa);

/** Prende o apaga una llave en los demo y devuelve cómo estaba. */
export async function ponerLlave(clave, activa) {
  const { default: pg } = await import("pg");
  const { execSync } = await import("node:child_process");
  const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() });
  await db.connect();
  try {
    const antes = (await db.query("select coalesce(bool_or(f.activa), false) a from public.gimnasios g join public.funciones_nuevas_gimnasio f on f.gimnasio_id = g.id and f.clave = $1 where g.es_demo", [clave])).rows[0].a;
    if (antes !== activa) {
      await db.query("insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, $2, $1, now(), now() from public.gimnasios where es_demo on conflict (gimnasio_id, clave) do update set activa = excluded.activa", [activa, clave]);
      await new Promise((r) => setTimeout(r, 65_000));
    }
    return antes;
  } finally { await db.end(); }
}

/** Etapa 20: el id de un socio buscándolo por nombre en la lista del diseño 2 (la fila trae data-fila-socio). */
export async function socioPorNombre(p, nombre, base = GIMNASIO()) {
  await p.goto(`${base}/panel/socios?q=${encodeURIComponent(nombre)}`, { waitUntil: "load", timeout: 90000 });
  const f = p.locator("[data-fila-socio]").first();
  await f.waitFor({ timeout: 30000 });
  return f.getAttribute("data-fila-socio");
}

/** Etapa 20: en la Caja del diseño 2 abrir/cerrar, ± Plata y el cierre viven en una hoja («La caja»). Abre la hoja si está cerrada. */
export async function abrirHojaCaja(p) {
  const hoja = p.locator("dialog[data-hoja-d2][open]");
  if (await hoja.count()) return;
  await p.locator("[data-hoja-caja]").click();
  await p.locator("dialog[data-hoja-d2][open]").waitFor({ timeout: 15000 });
}
/** Cierra la hoja abierta (si hay una). */
export async function cerrarHoja(p) {
  if (await p.locator("dialog[data-hoja-d2][open]").count()) {
    await p.locator("dialog[data-hoja-d2][open] [data-cerrar-hoja-d2]").click();
    await p.locator("dialog[data-hoja-d2][open]").waitFor({ state: "detached", timeout: 15000 });
  }
}

/** Etapa 20: en Inicio los avisos (cajas olvidadas, alertas de caja, retiros) viven en la hoja «Avisos y más». La abre si hay. */
export async function abrirMasInicio(p) {
  const b = p.locator("[data-mas-inicio]");
  await b.waitFor({ timeout: 30000 });
  await b.click();
  await p.locator("dialog[data-hoja-d2][open]").waitFor({ timeout: 15000 });
}

/** Etapa 21: abre la ventana de la Entrada con su botón una vez que la pantalla está viva (con la máquina cargada, F2 apretado antes de que cargue el JS se pierde). Reintenta hasta que aparece el campo. */
export async function abrirVentana(p) {
  const campo = p.locator("[data-ventana-campo]");
  for (let intento = 0; intento < 6; intento++) {
    if (await campo.count()) return;
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.keyboard.press("F2");
    if (await campo.first().waitFor({ timeout: 4000 }).then(() => true, () => false)) return;
    const abrir = p.locator('button[aria-label="Abrir la Entrada"]');
    if (await abrir.count()) await abrir.first().click().catch(() => {});
    if (await campo.first().waitFor({ timeout: 5000 }).then(() => true, () => false)) return;
  }
}

/** Etapa 21: en el diseño 2 la fila de Socios lleva `?socio=<id>` (la ficha se abre al costado). Devuelve el id de cualquiera de las dos formas (`?socio=` o `/panel/socios/<id>`). */
export function idDeHref(href) {
  const u = new URL(href, "http://x");
  return u.searchParams.get("socio") ?? u.pathname.split("/").pop();
}
/** La ficha completa del socio (`/panel/socios/<id>`) a partir del link de la fila. */
export function fichaDe(href) { return `/panel/socios/${idDeHref(href)}`; }

/** Etapa 21: en Planes (diseño 2) Precios, Ajustes y Subir/Bajar están dentro de «···» de cada plan: se abre si hace falta. */
export async function abrirMasPlan(plan) {
  const d = plan.locator("details[data-mas-plan]");
  if (await d.count() && !(await d.evaluate((e) => e.open))) await d.locator("summary").click();
}

/** Etapa 21: en Entrada, Control de la puerta y lo demás viven en la hoja «Más de Entrada». La abre. */
export async function abrirMasEntrada(p) {
  if (await p.locator("dialog[data-hoja-d2][open]").count()) return;
  await p.locator("button[data-mas-entrada]").first().click();
  await p.locator("dialog[data-hoja-d2][open]").waitFor({ timeout: 15000 });
}

/* ── Etapa 22: cada recorrido arma su propio dato (no depende del orden ni de lo que dejó otro) ── */

/** Una consulta a la base local como dueña (sin RLS): para preparar datos y comprobar lo que quedó. */
export async function consulta(sql, params = []) {
  const { default: pg } = await import("pg");
  const { execSync } = await import("node:child_process");
  const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() });
  await db.connect();
  try { return (await db.query(sql, params)).rows; } finally { await db.end(); }
}
/** Gimnasio demo por slug: id, zona, su primera sede y el día de hoy allí. */
export async function gimnasioDe(slug = "demo") {
  return (await consulta(
    `select g.id, g.zona_horaria as zona, (now() at time zone g.zona_horaria)::date::text as hoy,
            (select s.id from public.sedes s where s.gimnasio_id = g.id order by s.creado_en, s.id limit 1) as sede_id
       from public.gimnasios g where g.slug = $1`, [slug]))[0];
}
/** Un número distinto por corrida, para nombres y teléfonos que no chocan. */
export const unico = () => String(Date.now()).slice(-6) + String(Math.floor(Math.random() * 90) + 10);

/** Un socio propio del recorrido. estado: "al_dia" (cuota hasta dentro de 20 días), "vencido" (venció hace 10), "por_vencer" (le quedan 2 días) o "nuevo" (sin plan). */
export async function socioDePrueba({ estado = "al_dia", slug = "demo", nombre = "Prueba", apellido, planNombre } = {}) {
  const g = await gimnasioDe(slug);
  const n = unico();
  const ap = apellido ?? `E2e${n}`;
  const telefono = `+549000${n}`;
  const [{ id }] = await consulta(
    `insert into public.socios (gimnasio_id, nombre, apellido, telefono, email) values ($1,$2,$3,$4,$5) returning id`,
    [g.id, nombre, ap, telefono, `prueba.${n}@ejemplo.invalid`]);
  const socio = { id, nombre, apellido: ap, completo: `${nombre} ${ap}`, telefono, gimnasio: g };
  if (estado === "nuevo") return socio;
  const [plan] = await consulta(
    `select p.id, p.nombre, coalesce((select pp.monto from public.precios_plan pp where pp.plan_id = p.id order by pp.vigente_desde desc limit 1), 1000) as monto
       from public.planes p where p.gimnasio_id = $1 and p.tipo = 'membresia' and ($2::text is null or p.nombre = $2)
        and p.hora_desde is null and p.max_ingresos_semana is null order by p.nombre limit 1`, [g.id, planNombre ?? null]);
  const [desde, hasta] = estado === "vencido" ? [-40, -10] : estado === "por_vencer" ? [-28, 2] : [-10, 20];
  const [{ d, h }] = await consulta(`select privado.medianoche($1::date + $2::int, $4) as d, privado.medianoche($1::date + $3::int, $4) as h`, [g.hoy, desde, hasta, g.zona]);
  const [{ id: suscripcion }] = await consulta(
    `insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) values ($1,$2,$3,$4) returning id`, [g.id, id, plan.id, d]);
  const [{ id: venta }] = await consulta(
    `insert into public.ventas (gimnasio_id, sede_id, socio_id, estado, origen, confirmada_en, creado_en) values ($1,$2,$3,'confirmada','recepcion',$4,$4) returning id`, [g.id, g.sede_id, id, d]);
  const [{ id: item }] = await consulta(
    `insert into public.venta_items (gimnasio_id, venta_id, tipo, plan_id, suscripcion_id, descripcion, precio_unitario) values ($1,$2,'cuota',$3,$4,'Cuota',$5) returning id`,
    [g.id, venta, plan.id, suscripcion, plan.monto]);
  await consulta(`insert into public.pagos (gimnasio_id, venta_id, medio, monto, estado, aprobado_en, creado_en) values ($1,$2,'transferencia',$3,'aprobado',$4,$4)`, [g.id, venta, plan.monto, d]);
  await consulta(`insert into public.coberturas (gimnasio_id, suscripcion_id, socio_id, desde, hasta, origen, venta_item_id) values ($1,$2,$3,$4,$5,'pago',$6)`,
    [g.id, suscripcion, id, d, h, item]);
  return { ...socio, planId: plan.id, plan: plan.nombre, suscripcion };
}
/** Deja a «Testigo Vencida» como viene del demo aunque otro recorrido le haya cobrado: anula las coberturas posteriores a su vencimiento. */
export async function vencerTestigo(slug = "demo") {
  await consulta(`update public.coberturas c set anulada_en = now(), anulada_motivo = 'e2e: vuelve a vencida'
     from public.socios s join public.gimnasios g on g.id = s.gimnasio_id
    where c.socio_id = s.id and g.slug = $1 and s.nombre = 'Testigo' and s.apellido = 'Vencida' and c.anulada_en is null and c.hasta > now() - interval '19 days'`, [slug]);
}
/** Un producto propio del recorrido (sin control de stock), para no depender de cuál quedó primero en la lista. */
export async function productoDePrueba({ slug = "demo", precio = 1500 } = {}) {
  const g = await gimnasioDe(slug);
  const nombre = `Producto E2e ${unico()}`;
  await consulta(`insert into public.productos (gimnasio_id, nombre, precio) values ($1,$2,$3)`, [g.id, nombre, precio]);
  return nombre;
}

/** El QR (o el DNI) del Inicio del socio está plegado si ya puede entrar: lo abre como lo abriría él. */
export async function abrirQr(p) {
  const d = p.locator("[data-abrir-qr]");
  await d.waitFor({ timeout: 60000 });
  if (!(await d.evaluate((e) => e.open))) await d.locator("summary").click();
}
