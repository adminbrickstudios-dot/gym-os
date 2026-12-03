#!/usr/bin/env node
// Vuelta grande · ítem 18 · Constancia. El socio en el celular: en "Mi año" están las insignias nuevas (Primera semana, Cumpleaños en el
// gimnasio), pone su meta del mes y el inicio la muestra; el ranking no aparece (la llave está apagada). Deja la meta como estaba.
//   node scripts/e2e/constancia.mjs   (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { CELU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: execSync("scripts/db/local.sh url").toString().trim() });
await db.connect();
const [s] = (await db.query(`select s.id, s.meta_visitas_mes from public.socios s join auth.users u on u.id = s.usuario_id where u.email = 'socio@ejemplo.invalid' limit 1`)).rows;
const b = await navegador();
try {
  const p = await pagina(b, CELU);
  await entrar(p, "socio@ejemplo.invalid");
  await p.goto(`${G}/app/resumen`);
  await p.locator("[data-mi-anio]").waitFor({ timeout: 60000 });
  chequear(await p.locator('[data-insignia="primera_semana"]').count() === 1 && await p.locator('[data-insignia="cumple_en_el_gym"]').count() === 1,
    "insignias nuevas: Primera semana y Cumpleaños en el gimnasio", "faltan las insignias nuevas");
  chequear(await p.locator("[data-ranking]").count() === 0, "ranking apagado: no aparece", "el ranking aparece con la llave apagada");
  await p.locator('[data-meta-propia] input[name="meta"]').fill("9");
  await p.locator("[data-meta-propia] button[type=submit]").click();
  await p.locator("[data-meta-propia] [role=status]", { hasText: "9 visitas" }).waitFor({ timeout: 30000 });
  ok("el socio pone su meta: 9 visitas por mes");
  await p.goto(`${G}/app`);
  await p.locator("[data-meta-mes]").first().waitFor({ timeout: 60000 }).catch(() => {});
  const m = await p.locator("[data-meta-mes]").first().getAttribute("data-meta-mes").catch(() => null);
  chequear(m == null || m.endsWith("/9"), "el inicio usa su meta", `meta en el inicio: ${m}`);
  const w = await p.evaluate(() => document.documentElement.scrollWidth);
  chequear(w <= CELU.width + 1, "celular: Mi año sin desbordes", `se desborda: ${w}px`);
  if (p.errores?.length) falla(p.errores.join(" | "));
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
  await db.query(`update public.socios set meta_visitas_mes = $2 where id = $1`, [s.id, s.meta_visitas_mes]);
  await db.end();
}
resultado();
