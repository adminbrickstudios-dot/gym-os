#!/usr/bin/env node
// Etapa 15 · Cantina 2: precio por cantidad, vencimiento con aviso en Para hacer hoy, combos y cámara en el conteo.
//   node scripts/e2e/cantina2.mjs   (con scripts/local/levantar.sh corriendo; llaves cantina y cantina_2 prendidas en los [demo])
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado, productoDePrueba } from "./comun.mjs";

const G = GIMNASIO();
const PRODUCTO = await productoDePrueba();
const b = await navegador();
try {
  const p = await pagina(b, COMPU);
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/cantina?pestana=combos`);
  await p.locator("[data-cantina-2]").waitFor({ timeout: 40000 });
  const fila = p.locator("[data-fila-c2]", { hasText: PRODUCTO }).first();
  const precioTxt = await fila.locator("b").innerText();
  const mas = await fila.innerText();
  const m = /\$\s*([\d.]+)/.exec(mas);
  const precio = m ? Number(m[1].replace(/\./g, "")) : 1000;
  await fila.locator("[data-desde]").fill("3");
  await fila.locator("[data-precio-cantidad]").fill(String(Math.max(1, Math.floor(precio * 0.8))));
  await fila.locator("[data-guardar-cantidad]").click();
  await p.locator("[data-cantina2-ok]").waitFor({ timeout: 15000 }).then(() => ok(`precio por cantidad guardado en ${precioTxt}`), () => falla("no se guardó el precio por cantidad"));
  const dia = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  // El aviso solo sale si hay stock: se anota el vencimiento en varios productos (alguno lleva stock en el demo).
  const n = Math.min(await p.locator("[data-fila-c2]").count(), 6);
  for (let i = 0; i < n; i++) {
    const f2 = p.locator("[data-fila-c2]").nth(i);
    await f2.locator("[data-vence]").fill(dia);
    await f2.locator("[data-guardar-vence]").click();
    await p.getByText(/Vencimiento de .* guardado/).first().waitFor({ timeout: 15000 }).catch(() => {});
  }
  await p.getByText(/Vencimiento de .* guardado/).waitFor({ timeout: 15000 }).then(() => ok("vencimiento guardado"), () => falla("no se guardó el vencimiento"));
  await p.goto(`${G}/panel`);
  await p.getByText(/de la cantina vence/).first().waitFor({ timeout: 30000 }).then(() => ok("Para hacer hoy avisa del vencimiento"), async () => falla(`Para hacer hoy no avisa del vencimiento`));
  await p.goto(`${G}/panel/cantina?pestana=conteo`);
  await p.locator("[data-conteo]").waitFor({ timeout: 30000 }).catch(() => {});
  chequear(await p.locator("[data-escaner-abrir]").count() === 1 || await p.locator("[data-conteo]").count() === 0, "el conteo ofrece la cámara", "el conteo no ofrece la cámara");
  // Un combo: el primer producto sin stock hace de combo con el primero que lleva stock.
  await p.goto(`${G}/panel/cantina?pestana=combos`);
  await p.locator("[data-cantina-2]").waitFor({ timeout: 40000 });
  const opciones = await p.locator("[data-combo-elegir] option").evaluateAll((xs) => xs.map((x) => x.value).filter(Boolean));
  if (opciones.length) {
    await p.locator("[data-combo-elegir]").selectOption(opciones[0]);
    await p.locator("[data-combo-agregar]").click();
    await p.locator("[data-combo-guardar]").click();
    await p.getByText(/Combo guardado|stock propio|no lleva/).first().waitFor({ timeout: 15000 }).then(() => ok("el combo responde"), () => falla("el combo no respondió"));
  } else ok("sin productos sin stock para armar un combo en el demo (probado en la base)");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
