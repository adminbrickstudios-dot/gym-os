#!/usr/bin/env node
// TV 3 (llave tv_2): vincular con código de 6 dígitos, el link viejo sigue, promos propias en la TV. En el demo; deja todo como estaba.
//   node scripts/e2e/tv3.mjs   (con levantar.sh corriendo; DB_PRUEBAS_URL)
import { COMPU, GIMNASIO, aparece, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const TV = { width: 1920, height: 1080 };
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("tv_2", true);
const b = await navegador();
let gid;
const limpiar = async () => {
  if (!gid) return;
  await db.query(`delete from public.tv_ajustes where gimnasio_id = $1`, [gid]);
  await db.query(`delete from public.tv_promos where gimnasio_id = $1`, [gid]);
  await db.query(`update public.pantallas_tv set revocada_en = now() where gimnasio_id = $1 and revocada_en is null`, [gid]);
  await db.query(`delete from public.tv_codigos where gimnasio_id = $1`, [gid]);
};
try {
  gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  await limpiar();
  // La TV sin autorizar muestra su código.
  const tv = await pagina(b, TV);
  await tv.goto(`${G}/tv`, { waitUntil: "load", timeout: 90000 });
  await aparece(tv.locator("[data-tv-codigo]"), 30000);
  const codigo = (await tv.locator("[data-tv-codigo]").innerText()).trim();
  chequear(/^\d{6}$/.test(codigo), "la TV sin autorizar muestra un código de 6 dígitos", `dice «${codigo}»`);
  // El equipo lo escribe en el panel.
  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/clases/tv`, { waitUntil: "load", timeout: 90000 });
  await aparece(d.locator("[data-tv-codigo-form]"), 30000);
  await d.getByLabel("Código de la TV").fill(codigo);
  await d.getByLabel("Nombre de la TV (código)").fill("Sala e2e");
  await d.locator("[data-vincular-tv]").click();
  await d.getByText("Listo: la TV ya está vinculada.").waitFor({ timeout: 30000 });
  // La TV queda autorizada sola.
  await tv.locator('[data-tv="lista"], [data-tv="noche"]').first().waitFor({ timeout: 30000 });
  chequear(true, "la TV queda autorizada sola al escribir el código", "");
  // Promos: se cargan en el panel y rotan en la TV.
  const tvid = (await db.query(`select id from public.pantallas_tv where gimnasio_id = $1 and revocada_en is null`, [gid])).rows[0].id;
  await db.query(`insert into public.tv_ajustes (tv_id, gimnasio_id, bloques, rotar_segundos) values ($1,$2,array['promos'],5) on conflict (tv_id) do update set bloques = array['promos'], rotar_segundos = 5`, [tvid, gid]);
  await d.reload({ waitUntil: "load" });
  await aparece(d.locator("[data-nueva-promo]"), 30000);
  await d.locator("[data-promo-titulo]").fill("2x1 en pilates");
  await d.locator("[data-promo-precio]").fill("18000");
  await d.locator("[data-guardar-promo]").click();
  await d.getByText("Promo guardada.").waitFor({ timeout: 30000 });
  await tv.reload({ waitUntil: "load" });
  await tv.locator('[data-tv-bloque="promos"]').waitFor({ timeout: 40000 });
  const txt = (await tv.locator("[data-tv-promos]").innerText()).replace(/\s+/g, " ");
  chequear(/2x1 en pilates/.test(txt) && /18\.000/.test(txt), "la promo (título y precio) rota en la TV", `la TV dice: ${txt.slice(0, 100)}`);
  chequear(await tv.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "la TV no desborda", "desborda");
  // El link de siempre sigue andando.
  await d.goto(`${G}/panel/clases/tv`, { waitUntil: "load" });
  await d.locator("[data-nueva-tv] input").first().fill("Con link");
  await d.locator("[data-nueva-tv] button[type=submit]").click();
  const link = await d.locator("[data-link-tv] code").getAttribute("data-link", { timeout: 30000 });
  const t2 = await pagina(b, TV);
  await t2.goto(link, { waitUntil: "load", timeout: 90000 });
  await t2.locator('[data-tv="lista"], [data-tv="noche"]').first().waitFor({ timeout: 40000 });
  chequear(true, "el link de siempre sigue autorizando la TV", "");
  for (const p of [tv, d, t2]) { const e = p.errores.filter((x) => !/negative time stamp/.test(x)); if (e.length) falla(`errores en la página: ${e.join(" | ")}`); }
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("tv_2", antes); }
resultado();
