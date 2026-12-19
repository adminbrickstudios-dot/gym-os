#!/usr/bin/env node
// Puerta 3 (etapa 15 · C15): responde en menos de 1 s, chips sin plata ni plan, reposo/sonido desde el panel.
//   node scripts/e2e/puerta3.mjs   (con levantar.sh corriendo; gimnasio demo; DB_PRUEBAS_URL)
import { COMPU, GIMNASIO, aparece, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const TABLET = { width: 768, height: 1024 };
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("puerta_2", true);
const b = await navegador();
let gid, socio, sede;
const limpiar = async () => {
  if (!gid) return;
  if (socio) await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'e2e puerta' where socio_id = $1 and anulado_en is null and momento > now() - interval '3 hours'`, [socio]);
  await db.query(`delete from public.puerta_rojos where gimnasio_id = $1`, [gid]);
  await db.query(`delete from public.pantallas_puerta where gimnasio_id = $1`, [gid]);
};
const entrada = (color, res, hace = "0 seconds") => db.query(
  `insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto) values ($1,$2,$3, now() - $6::interval, 'recepcion', $4, $5, 'deuda de $ 55.000', 'Debe $ 55.000')`, [gid, sede, socio, res, color, hace]);
try {
  gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  socio = (await db.query(`select s.id from public.socios s join auth.users u on u.id = s.usuario_id where s.gimnasio_id = $1 and u.email = 'socio@ejemplo.invalid'`, [gid])).rows[0].id;
  await limpiar();
  const m = await pagina(b, TABLET);
  await m.goto(`${G}/puerta/pantalla`, { waitUntil: "load", timeout: 90000 });
  await aparece(m.locator("[data-puerta-codigo]"), 30000);
  const codigo = (await m.locator("[data-puerta-codigo]").innerText()).trim();
  const r = await pagina(b, COMPU, { conLateral: true }); await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/entrada/pantalla`, { waitUntil: "load", timeout: 90000 });
  await aparece(r.locator("[data-vincular-pantalla]"), 30000);
  sede = await r.locator("[data-vincular-pantalla] select").inputValue();
  await r.getByLabel("Código").fill(codigo);
  await r.locator("[data-vincular]").click();
  await r.getByText("Listo: la pantalla ya está vinculada.").waitFor({ timeout: 30000 });
  await m.locator("[data-puerta-pantalla][data-estado=reposo]").waitFor({ timeout: 20000 });
  await m.waitForTimeout(1500);   // la espera de la base ya está corriendo

  // Respuesta en menos de 1 s: desde que se anota la entrada hasta que se ve en el monitor.
  const tiempos = [];
  for (let i = 0; i < 3; i++) {
    await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'e2e puerta' where socio_id = $1 and anulado_en is null`, [socio]);
    await m.locator("[data-puerta-pantalla][data-estado=reposo]").waitFor({ timeout: 25000 });
    await m.waitForTimeout(600);
    const t0 = Date.now();
    await entrada("verde", "entro");
    await m.locator("[data-puerta-pantalla][data-estado=pasa]").waitFor({ timeout: 10000 });
    tiempos.push(Date.now() - t0);
  }
  chequear(Math.max(...tiempos) < 1000, `la pantalla responde en menos de 1 s (${tiempos.join(", ")} ms)`, `tardó ${tiempos.join(", ")} ms`);

  // Chips: sin fecha de cuota ni plata ni plan.
  const texto = await m.locator("body").innerText();
  chequear(!/\$|deuda|cuota|plan|vence|Al día hasta|55/i.test(texto), "el verde no dice nada de plata ni de plan", `el verde mostró: ${texto.slice(0, 160)}`);

  // Reposo y sonido desde el panel.
  await r.reload({ waitUntil: "load" });
  await aparece(r.locator("[data-ajustes-pantalla]"), 30000);
  await r.locator("[data-reposo]").first().selectOption("30");
  await r.getByText("Listo: guardado.").first().waitFor({ timeout: 20000 });
  const g = (await db.query(`select reposo_segundos from public.pantallas_puerta where gimnasio_id = $1 and vinculada_en is not null and revocada_en is null`, [gid])).rows[0];
  chequear(g?.reposo_segundos === 30, "cambiar el reposo en el panel queda guardado (30 s)", `reposo ${g?.reposo_segundos}`);
  await r.locator("[data-sonido]").first().uncheck();
  let sono = true;
  for (let i = 0; i < 20 && sono; i++) { await r.waitForTimeout(500); sono = (await db.query(`select sonido from public.pantallas_puerta where gimnasio_id = $1 and vinculada_en is not null`, [gid])).rows[0]?.sonido; }
  chequear(sono === false, "apagar el sonido queda guardado", "el sonido no se guardó");
  // (El aviso «negative time stamp» de performance.measure en /ingresar es de Next bajo Playwright y ya estaba antes: no es de esta pantalla.)
  for (const p of [m, r]) { const e = p.errores.filter((x) => !/negative time stamp/.test(x)); if (e.length) falla(`errores en la página: ${e.join(" | ")}`); }
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("puerta_2", antes); }
resultado();
