#!/usr/bin/env node
// Vuelta grande · ítem 10 · Mensajes: una conversación por socio (dos hilos del mismo socio = una fila, con su número), la conversación
// entera al abrirla (con el separador de cada tema), WhatsApp (wa.me) y las respuestas rápidas desde ahí. Dueña en la compu, en el celular
// sin desbordes. Siembra dos hilos con una marca y los borra al final.
//   node scripts/e2e/mensajes-por-socio.mjs   (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { CELU, COMPU, GIMNASIO, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: execSync("scripts/db/local.sh url").toString().trim() });
await db.connect();
const [{ id: gim }] = (await db.query(`select id from public.gimnasios where slug = 'demo'`)).rows;
const MARCA = `Ítem10 ${Date.now().toString().slice(-6)}`;
const [socio] = (await db.query(`select id from public.socios where gimnasio_id = $1 and telefono is not null and dado_de_baja_en is null
                                   and not exists (select 1 from public.hilos_socio h where h.socio_id = socios.id) order by id limit 1`, [gim])).rows;
const hilos = [];
for (const [motivo, texto, hace] of [["consulta", `${MARCA} ¿abren el feriado?`, "2 hours"], ["objeto_perdido", `${MARCA} dejé una botella`, "5 minutes"]]) {
  const [{ id }] = (await db.query(`insert into public.hilos_socio (gimnasio_id, socio_id, motivo, creado_en, ultimo_en) values ($1,$2,$3, now() - $4::interval, now() - $4::interval) returning id`, [gim, socio.id, motivo, hace])).rows;
  await db.query(`insert into public.mensajes_socio (gimnasio_id, hilo_id, autor, texto, creado_en) values ($1,$2,'socio',$3, now() - $4::interval)`, [gim, id, texto, hace]);
  hilos.push(id);
}
const b = await navegador();
try {
  for (const vista of [COMPU, CELU]) {
    const p = await pagina(b, vista);
    await entrar(p, "duena@ejemplo.invalid");
    await p.goto(`${G}/panel/mensajes`);
    await p.locator("[data-bandeja-mensajes]").waitFor({ timeout: 60000 });
    const filas = p.locator(`[data-conversacion="${socio.id}"]`);
    chequear(await filas.count() === 1, `${vista.width}px: dos mensajes del mismo socio = una sola fila`, `${vista.width}px: el socio aparece ${await filas.count()} veces`);
    chequear((await filas.innerText()).includes("2") && (await filas.innerText()).includes("dejé una botella"), `${vista.width}px: con su número y lo último que escribió`, `fila: ${await filas.innerText()}`);
    chequear(await filas.getAttribute("data-sin-responder") === "1", `${vista.width}px: espera respuesta (arriba)`, "no figura sin responder");
    await filas.click();
    await p.waitForURL(new RegExp(`socio=${socio.id}`), { timeout: 30000 });
    const conv = p.locator(`[data-conversacion-abierta="${socio.id}"]`);
    await conv.waitFor({ timeout: 30000 });
    chequear(await conv.locator("[data-separador-hilo]").count() === 2, `${vista.width}px: la conversación entera, con los dos temas`, `separadores: ${await conv.locator("[data-separador-hilo]").count()}`);
    chequear(await conv.locator('[data-autor="socio"]', { hasText: MARCA }).count() === 2, `${vista.width}px: los dos mensajes en la misma conversación`, "faltan mensajes");
    chequear(/^https:\/\/wa\.me\/\d+\?text=/.test(await conv.locator("[data-whatsapp-conversacion]").getAttribute("href") ?? ""), `${vista.width}px: Seguir por WhatsApp (wa.me)`, "sin WhatsApp");
    chequear(await conv.locator("[data-responder]").count() === 1, `${vista.width}px: se contesta desde ahí (con las respuestas rápidas si hay)`, "no se puede contestar");
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    chequear(w <= vista.width + 1, `${vista.width}px: sin desbordes`, `se desborda: ${w}px`);
    await capturar(p, `item10-mensajes-${vista.width}`);
    // Los links viejos (?hilo=) abren la conversación del socio.
    await p.goto(`${G}/panel/mensajes?hilo=${hilos[0]}`);
    await p.locator(`[data-conversacion-abierta="${socio.id}"]`).waitFor({ timeout: 30000 }).then(() => ok(`${vista.width}px: el link viejo ?hilo= abre la conversación del socio`), () => falla("el link viejo ?hilo= no abre la conversación"));
    if (p.errores?.length) falla(p.errores.join(" | "));
    await p.context().close();
  }
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
  await db.query(`delete from public.mensajes_socio where hilo_id = any($1::uuid[])`, [hilos]);
  await db.query(`delete from public.hilos_socio where id = any($1::uuid[])`, [hilos]);
  await db.end();
}
resultado();
