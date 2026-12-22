#!/usr/bin/env node
// App del socio (llave app_2): contacto de emergencia y consentimiento de WhatsApp desde «Mi membresía»; llave apagada; 390 px.
//   node scripts/e2e/app2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("app_2", true);
const b = await navegador();
let socio;
const limpiar = async () => { if (socio) await db.query(`delete from public.preferencias_socio where socio_id = $1`, [socio]); };
try {
  const gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  socio = (await db.query(`select s.id from public.socios s join auth.users u on u.id = s.usuario_id where s.gimnasio_id = $1 and u.email = 'socio@ejemplo.invalid'`, [gid])).rows[0].id;
  await limpiar();

  const s = await pagina(b, CELU); await entrar(s, "socio@ejemplo.invalid");
  await s.goto(`${G}/app/cuenta`, { waitUntil: "load", timeout: 90000 });
  await aparece(s.locator("[data-mis-preferencias]"), 30000);
  await capturar(s, "hecho-e12-perfil", true);

  await s.locator("[data-emergencia]").getByLabel("Nombre").fill("Marta Pérez");
  await s.locator("[data-emergencia]").getByLabel("Teléfono").fill("387 555 1234");
  await s.locator("[data-guardar-emergencia]").click();
  await s.getByText("Contacto guardado.").waitFor({ timeout: 30000 });
  const fila = (await db.query(`select emergencia_nombre, emergencia_telefono from public.preferencias_socio where socio_id = $1`, [socio])).rows[0];
  chequear(fila?.emergencia_nombre === "Marta Pérez" && /3875551234$/.test(fila?.emergencia_telefono ?? ""), "el contacto de emergencia queda guardado con el teléfono normalizado", `quedó ${JSON.stringify(fila)}`);

  await s.locator("[data-emergencia]").getByLabel("Teléfono").fill("abc");
  await s.locator("[data-guardar-emergencia]").click();
  await s.getByText(/Revisá el teléfono/).waitFor({ timeout: 30000 });
  chequear((await db.query(`select emergencia_telefono from public.preferencias_socio where socio_id = $1`, [socio])).rows[0].emergencia_telefono.endsWith("3875551234"), "un teléfono inválido avisa y no pisa el guardado", "pisó el teléfono guardado");

  await s.locator("[data-whatsapp-si]").click();
  await s.getByText("Listo: aceptás mensajes por WhatsApp.").waitFor({ timeout: 30000 });
  chequear((await db.query(`select whatsapp_acepta from public.preferencias_socio where socio_id = $1`, [socio])).rows[0].whatsapp_acepta === true, "aceptar WhatsApp queda guardado", "no quedó aceptado");
  await s.locator("[data-whatsapp-no]").click();
  await s.getByText("Listo: no te vamos a escribir por WhatsApp.").waitFor({ timeout: 30000 });
  chequear((await db.query(`select whatsapp_acepta from public.preferencias_socio where socio_id = $1`, [socio])).rows[0].whatsapp_acepta === false, "retirar el consentimiento queda guardado", "no quedó retirado");
  chequear(await s.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px el perfil no desborda", "desborda a 390 px");

  await ponerLlave("app_2", false);
  // La dirección se resuelve con una memoria de 60 s (proxy.ts): hasta que vence, la pantalla todavía cree que la llave está prendida. Se espera esa condición, no un sleep fijo.
  for (let i = 0; i < 9; i++) {
    await s.goto(`${G}/app/cuenta`, { waitUntil: "load", timeout: 90000 });
    await s.waitForTimeout(2000);
    if (!(await s.getByText("No se pudo cargar esta pantalla").count()) && (await s.locator("h1").count())) break;
    await s.waitForTimeout(10000);
  }
  await s.locator("h1").first().waitFor({ timeout: 30000 });
  chequear((await s.locator("[data-mis-preferencias]").count()) === 0, "con la llave apagada no aparece", "aparece con la llave apagada");
  if (s.errores.length) falla(`errores en la página: ${s.errores.join(" | ")}`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("app_2", antes); }
resultado();
