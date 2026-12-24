// ETAPA 21 · Cobertura: las pantallas que no tenían ningún recorrido propio (mapa de cobertura, `npm run mapa:cobertura`).
//   Panel: Estadísticas de clases y Registro de caja (dueña entra, recepción recibe el error de permiso, no una lista vacía),
//          Para hacer hoy (lista), /hoy y /pantalla (redirigen).
//   App del socio: Info del gimnasio, Guía, Pedir datos, Avisos (abren con sesión real, sin desborde en el celular).
// Pantallas de la plataforma de venta (/admin/vista-landing) quedan fuera: son de Pase 2.0 (ver LOG).
import { CELU, COMPU, GIMNASIO, PANTALLA_ROTA, chequear, entrar, falla, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
const sinError = async (p, nombre) => {
  const t = await p.locator("body").innerText();
  chequear(!PANTALLA_ROTA.test(t), `${nombre}: abre sin error`, `${nombre}: pantalla rota → ${t.slice(0, 160)}`);
};
try {
  // ── Panel · dueña ──
  const d = await pagina(b, COMPU);
  d.setDefaultNavigationTimeout(120000);
  await entrar(d, "duena@ejemplo.invalid");
  for (const [ruta, que] of [["/panel/clases/estadisticas", "Estadísticas de clases"], ["/panel/caja/registro", "Registro de caja"], ["/panel/hoy/lista", "Para hacer hoy (lista)"]]) {
    await d.goto(`${G}${ruta}`);
    await d.locator("main h1").first().waitFor({ timeout: 60000 });
    await sinError(d, `dueña · ${que}`);
  }
  await d.goto(`${G}/panel/hoy`);
  await d.waitForURL(/\/panel\/(tareas|bloque\/hoy)/, { timeout: 60000 });
  chequear(true, "/panel/hoy lleva a Para hacer hoy");

  // ── Panel · recepción: el permiso se niega con un error que lo dice, nunca una pantalla vacía ──
  const r = await pagina(b, COMPU);
  r.setDefaultNavigationTimeout(120000);
  await entrar(r, "recepcion@ejemplo.invalid");
  for (const [ruta, que] of [["/panel/clases/estadisticas", "Estadísticas de clases"], ["/panel/caja/registro", "Registro de caja"]]) {
    await r.goto(`${G}${ruta}`);
    await r.locator("body").getByText(/no tiene acceso a esta pantalla|No tenés permiso/).first().waitFor({ timeout: 60000 })
      .then(() => chequear(true, `recepción · ${que}: error de permiso`), () => falla(`recepción · ${que}: no dice que falta el permiso → ${"(sin texto)"}`));
  }

  // ── /pantalla: la misma pantalla de la TV ──
  const anonimo = await pagina(b, COMPU);
  await anonimo.goto(`${G}/pantalla`);
  await anonimo.waitForURL(/\/tv(\?|$)/, { timeout: 60000 })
    .then(() => chequear(true, "/pantalla lleva a /tv"), () => falla(`/pantalla cayó en ${anonimo.url()}`));

  // ── App del socio (celular) ──
  const s = await pagina(b, CELU);
  s.setDefaultNavigationTimeout(120000);
  await entrar(s, "socio@ejemplo.invalid");
  for (const [ruta, que] of [["/app/info", "Info del gimnasio"], ["/app/ayuda/guia", "Guía"], ["/app/pedir-datos", "Pedir datos"], ["/app/yo/avisos", "Avisos"]]) {
    await s.goto(`${G}${ruta}`);
    await s.locator("main").first().waitFor({ timeout: 60000 });
    await sinError(s, `socio · ${que}`);
    const ancho = await s.evaluate(() => document.documentElement.scrollWidth);
    chequear(ancho <= CELU.width + 1, `socio · ${que}: sin desborde (${ancho}px)`, `socio · ${que}: desborda ${ancho}px`);
  }
  for (const [q, p] of [["dueña", d], ["recepción", r], ["socio", s]]) if (p.errores.length) falla(`${q}: ${p.errores.join(" | ")}`);
} catch (e) {
  falla(`se cortó: ${process.env.E2E_DEPURAR ? e.message : e.message.split("\n")[0]}`);
}
await b.close();
resultado();
