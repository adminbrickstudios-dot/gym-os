// Etapa 23 · velocidad: clic en el menú → pantalla completa en menos de 200 ms (mediana de 3, con 150 ms de red), en todas las secciones
// de cada rol (compu), la barra del celular y la app del socio. Y abrir Inicio no pasa de 40 pedidos. Si algo lo supera, falla.
import { CELU, COMPU, GIMNASIO, chequear, entrar, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const RED = 150, TOPE = 200, TOPE_PEDIDOS = 40;
const b = await navegador();

async function conRed(p) {
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: RED, downloadThroughput: 20e6 / 8, uploadThroughput: 5e6 / 8 });
}
// Se toca y se mide hasta que la pantalla nueva está entera: cambió la dirección y el contenido, y no queda nada cargando.
const tocar = (p, selector) => p.evaluate(async (sel) => {
  const el = document.querySelector(sel);
  const principal = () => document.querySelector("main") ?? document.body;
  const antes = principal().innerHTML, de = location.href, t0 = performance.now();
  el.click();
  return await new Promise((ok) => {
    const mirar = () => {
      const t = performance.now() - t0, m = principal();
      if (location.href !== de && m.innerHTML !== antes && !m.querySelector('[aria-busy="true"], .esqueleto')) return ok(Math.round(t));
      if (t > 15000) return ok(15000);
      requestAnimationFrame(mirar);
    };
    requestAnimationFrame(mirar);
  });
}, selector);

async function medir(quien, mail, vista, atributo) {
  const p = await pagina(b, vista);
  await entrar(p, mail);
  await p.waitForTimeout(1000);
  await conRed(p);
  let pedidos = 0;
  const contar = (r) => { if (!/\/_next\/static\/|\.(png|jpe?g|webp|svg|ico|woff2?)(\?|$)/.test(r.url())) pedidos++; };
  p.on("request", contar);
  await p.reload();
  await p.waitForTimeout(8000);
  p.off("request", contar);
  chequear(pedidos < TOPE_PEDIDOS, `${quien}: abrir Inicio hace ${pedidos} pedidos`, `${quien}: abrir Inicio hace ${pedidos} pedidos (tope ${TOPE_PEDIDOS})`);
  const claves = await p.locator(`[${atributo}]:visible`).evaluateAll((xs, a) => xs.map((x) => x.getAttribute(a)), atributo);
  chequear(claves.length >= 3, `${quien}: ${claves.length} secciones para medir`, `${quien}: no se ve el menú`);
  const tiempos = Object.fromEntries(claves.map((c) => [c, []]));
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    for (const c of vuelta === 0 ? claves.slice(1) : claves) {
      tiempos[c].push(await tocar(p, `[${atributo}="${c}"]`));
      await p.waitForTimeout(1500);
    }
  }
  for (const c of claves) {
    const t = tiempos[c].sort((x, y) => x - y);
    const mediana = t[Math.floor(t.length / 2)];
    chequear(mediana < TOPE, `${quien} · ${c}: ${mediana} ms (${t.join(", ")})`, `${quien} · ${c}: ${mediana} ms, tope ${TOPE} (${t.join(", ")})`);
  }
  await p.context().close();
}

try {
  for (const [quien, mail] of [["dueña", "duena@ejemplo.invalid"], ["encargado", "encargado@ejemplo.invalid"], ["recepción", "recepcion@ejemplo.invalid"], ["profe", "profe@ejemplo.invalid"]])
    await medir(quien, mail, COMPU, "data-item-d2");
  await medir("socio", "socio@ejemplo.invalid", CELU, "data-pestana");
} finally {
  await b.close();
  resultado();
}
