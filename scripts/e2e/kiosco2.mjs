#!/usr/bin/env node
// Kiosco 2 (llave kiosco_2): el segundo toque con el mismo DNI en la misma tablet dice «Ya entraste hace…» y no anota otra entrada.
//   node scripts/e2e/kiosco2.mjs   (con levantar.sh corriendo; gimnasio demo; DB_PRUEBAS_URL)
import { COMPU, GIMNASIO, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const TABLET = { width: 820, height: 1180 };
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("kiosco_2", true);
const [{ id: gim, accesos }] = (await db.query(`select g.id, c.accesos_activos as accesos from public.gimnasios g join public.configuracion_gimnasio c on c.gimnasio_id = g.id where g.es_demo limit 1`)).rows;
const b = await navegador();
let socio;
try {
  socio = (await db.query(`select s.id from public.socios s join auth.users u on u.id = s.usuario_id where s.gimnasio_id = $1 and u.email = 'socio@ejemplo.invalid'`, [gim])).rows[0].id;
  const dni = "31" + String(Date.now()).slice(-6);
  await db.query(`update public.socios set dni = $2 where id = $1`, [socio, dni]);
  await db.query(`update public.configuracion_gimnasio set accesos_activos = (select array(select distinct unnest(accesos_activos || array['kiosco']))) where gimnasio_id = $1`, [gim]);
  await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'e2e kiosco2' where socio_id = $1 and anulado_en is null and momento > now() - interval '6 hours'`, [socio]);
  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/configuracion?pestana=reglas`);
  await d.locator('fieldset[data-pestana-activa="reglas"]').waitFor({ timeout: 60000 });
  await d.locator('button:has-text("Autorizar una tablet")').click();
  const link = await d.locator("[data-link-tablet]").getAttribute("data-link-tablet", { timeout: 30000 });
  const t = await pagina(b, TABLET);
  await t.goto(link);
  await t.locator('[data-kiosco="listo"]').waitFor({ timeout: 60000 });
  const tocar = async () => {
    await t.goto(`${G}/kiosco`);
    await t.locator('[data-kiosco="listo"]').waitFor({ timeout: 60000 });
    await t.locator('input[aria-label="Tu DNI"]').fill(dni);
    await t.locator('input[aria-label="Tu DNI"]').press("Enter");
    const res = t.locator("[data-kiosco-resultado]"); await res.waitFor({ timeout: 30000 });
    return (await res.innerText()).replace(/\s+/g, " ");
  };
  const uno = await tocar();
  const n1 = (await db.query(`select count(*)::int n from public.ingresos where socio_id = $1 and anulado_en is null and via_acceso = 'kiosco'`, [socio])).rows[0].n;
  chequear(n1 === 1, "el primer toque anota la entrada", `entradas ${n1} · dijo: ${uno.slice(0, 100)}`);
  const dos = await tocar();
  const n2 = (await db.query(`select count(*)::int n from public.ingresos where socio_id = $1 and anulado_en is null and via_acceso = 'kiosco'`, [socio])).rows[0].n;
  chequear(/Ya entraste hace/.test(dos), "el segundo toque dice «Ya entraste hace…»", `dijo: ${dos.slice(0, 120)}`);
  chequear(n2 === 1, "el segundo toque no anota otra entrada", `entradas ${n2}`);
  chequear(await t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "la tablet no desborda", "desborda");
  await d.goto(`${G}/panel/configuracion?pestana=reglas`);
  await d.locator('[data-tablets] button:has-text("Revocar")').first().click();
  await d.waitForTimeout(1500);
  for (const p of [d, t]) { const e = p.errores.filter((x) => !/negative time stamp/.test(x)); if (e.length) falla(`errores en la página: ${e.join(" | ")}`); }
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally {
  if (socio) await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'e2e kiosco2' where socio_id = $1 and anulado_en is null and momento > now() - interval '6 hours'`, [socio]).catch(() => {});
  await db.query(`update public.configuracion_gimnasio set accesos_activos = $2 where gimnasio_id = $1`, [gim, accesos]).catch(() => {});
  await b.close(); await db.end(); await ponerLlave("kiosco_2", antes);
}
resultado();
