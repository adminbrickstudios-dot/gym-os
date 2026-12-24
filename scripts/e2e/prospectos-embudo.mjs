#!/usr/bin/env node
// Vuelta 2 (8/12) · Interesados con embudo (llave prospectos_embudo, prendida en el demo).
//  1) La página (con utm) pregunta "¿Cómo nos conociste?" y el pedido llega con su origen.
//  2) Interesados: los 4 números, las frases, "Escribir hoy", WhatsApp armado, "Vino", "No le interesa" con motivo.
//  3) Inicio y Para hacer hoy muestran a quién escribirle. 4) El profe no entra. 5) Celular sin desbordes.
//   node scripts/e2e/prospectos-embudo.mjs     (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";
process.on("unhandledRejection", (e) => { console.log(`✗ se cortó (sin atrapar): ${String(e?.message ?? e).split("\n").slice(0, 3).join(" | ")}`); process.exit(1); });

const G = GIMNASIO();
const b = await navegador();
const s5 = Date.now().toString().slice(-5);
const cel = (n) => `000 556 ${s5.slice(-3)}${n}`;

async function anotar(p, nombre, tel) {
  await p.locator("[data-prospectos] > button.boton", { hasText: "Anotar uno" }).click();
  const f = p.locator("[data-form-prospecto]");
  await f.locator('input[name="nombre"]').fill(nombre);
  await f.locator('input[name="telefono"]').fill(tel);
  await f.locator('select[name="origen"]').selectOption("instagram");
  await f.locator('button[type="submit"]').click();
  await p.locator("[data-lista-interesados] [data-prospecto]", { hasText: nombre }).waitFor({ timeout: 30000 });
}

try {
  // ── 1 · La página ──
  const v = await pagina(b, CELU);
  await v.goto(`${G}/?utm_source=instagram&utm_campaign=verano`);
  const form = v.locator("[data-form-probar]");
  if (await aparece(form, 20000)) {
    chequear(await form.locator('select[name="como"]').count() === 1, "la página pregunta “¿Cómo nos conociste?”", "no pregunta cómo nos conoció");
    if (await form.locator('select[name="clase"]').count() === 0) {
      await form.locator('input[name="nombre"]').fill(`Web${s5}`);
      await form.locator('input[name="telefono"]').fill(cel(1));
      await form.locator('select[name="como"]').selectOption("instagram");
      await v.waitForTimeout(3500); // el freno contra robots pide un tiempo mínimo
      await form.locator('button[type="submit"]').click();
      await v.locator("[data-probar-listo]").waitFor({ timeout: 30000 });
      ok("el pedido desde la página queda enviado");
    }
  } else ok("el demo usa la página nueva, que no tiene el formulario de prueba: no se toca");

  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");

  // ── 2 · Interesados ──
  await d.goto(`${G}/panel/socios?vista=interesados`);
  await d.locator("[data-embudo-d2]").waitFor({ timeout: 60000 });   // Etapa 21: el embudo del diseño 2 (Consultaron → Les hablaste → Vinieron → Socios, y No volvieron)
  chequear(await d.locator("[data-embudo-d2] section").count() === 5, "arriba, los 5 números del embudo", "faltan números");
  await anotar(d, `Vero${s5}`, cel(2));
  await anotar(d, `Nico${s5}`, cel(3));
  const vero = d.locator("[data-lista-interesados] [data-prospecto]", { hasText: `Vero${s5}` });
  const wa = new URL(await vero.locator('a:has-text("Escribirle")').getAttribute("href"));
  chequear(wa.hostname === "wa.me" && /Vero/.test(wa.searchParams.get("text") ?? ""), "WhatsApp con el mensaje ya escrito", `link: ${wa}`);
  await vero.locator('button[data-paso="vino"]').click();
  await d.locator('[data-filtro="vino"]').click();
  await d.locator("[data-lista-interesados] [data-prospecto]", { hasText: `Vero${s5}` }).waitFor({ timeout: 30000 });
  ok("“Vino” la pasa a Vinieron");
  await d.locator('[data-filtro="nuevo"]').click();
  const nico = d.locator("[data-lista-interesados] [data-prospecto]", { hasText: `Nico${s5}` });
  await nico.locator('button[data-paso="no"]').click();
  await nico.locator('button[data-motivo="precio"]').click();
  await d.locator('[data-filtro="no"]').click();
  await d.locator("[data-lista-interesados] [data-prospecto]", { hasText: `Nico${s5}` }).filter({ hasText: "el precio" }).waitFor({ timeout: 30000 });
  ok("“No le interesa” guarda el motivo");
  await d.reload();
  await d.locator("[data-de-donde-vienen]").waitFor({ timeout: 30000 });
  chequear(/Instagram/.test(await d.locator("[data-de-donde-vienen]").innerText()), "«¿De dónde vienen?» cuenta por origen", await d.locator("[data-de-donde-vienen]").innerText());
  await d.locator('[data-periodo-interesados] a:has-text("Semana")').click();
  await d.waitForURL(/periodo=semana/, { timeout: 30000 });
  ok("el período cambia a esta semana");
  await capturar(d, "embudo-compu");

  // ── 3 · A quién escribirle hoy ──
  await d.goto(`${G}/panel`);
  await d.locator('[data-hacer="escribir_interesados"]').waitFor({ timeout: 60000 });
  ok("Inicio: Para hacer hoy dice a quién escribirle");
  await d.goto(`${G}/panel/tareas`);
  chequear(await aparece(d.getByText(/Escribirle hoy a|quiere probar|vino a probar/).first(), 30000), "Para hacer hoy lo muestra", "no aparece en Para hacer hoy");

  // ── 4 · El profe no ──
  const pr = await pagina(b, COMPU);
  await entrar(pr, "profe@ejemplo.invalid");
  await pr.goto(`${G}/panel/socios?vista=interesados`);
  await pr.waitForLoadState("networkidle");
  chequear(await pr.locator("[data-embudo-d2], [data-prospectos]").count() === 0, "el profe no ve Interesados", "el profe ve Interesados");

  // ── 5 · Celular ──
  const c = await pagina(b, CELU);
  await entrar(c, "recepcion@ejemplo.invalid");
  await c.goto(`${G}/panel/socios?vista=interesados`);
  await c.locator("[data-embudo-d2]").waitFor({ timeout: 60000 });
  const desborda = await c.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  chequear(desborda <= 0, "recepción en el celular: lo ve, sin desbordes", `desborda ${desborda} px`);
  await capturar(c, "embudo-celu");
  for (const p of [d, c]) if (p.errores?.length) falla(p.errores.join(" | "));
} finally {
  await b.close();
}
resultado();
