#!/usr/bin/env node
// Etapa 19 · 1a: las filas «por probar» de la lista maestra, con sesión real: ticket 58/80, PIN de recepción y bloqueo por inactividad,
// tema claro/oscuro, color del gimnasio, carga masiva de Caja con tope, planilla con todos los años.
//   node scripts/e2e/lista-maestra.mjs   (con scripts/local/levantar.sh corriendo; gimnasio demo)
import pg from "pg";
import { CELU, COMPU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const b = await navegador();
try {
  // Ticket 58 / 80 (Recibo con la llave caja_2): los dos botones fijan el ancho del papel antes de imprimir.
  const [{ id: venta }] = (await db.query(`select v.id from public.ventas v join public.gimnasios g on g.id = v.gimnasio_id where g.slug = 'demo' order by v.creado_en desc limit 1`)).rows;
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.addInitScript(() => { window.print = () => { window.__imprimio = (window.__imprimio ?? 0) + 1; }; });
  await d.goto(`${G}/panel/recibo/${venta}`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-recibo]").waitFor({ timeout: 30000 });
  for (const mm of [58, 80]) {
    await d.locator(`[data-imprimir-ticket="${mm}"]`).click();
    await d.locator(`.recibo-hoja[data-ticket="${mm}"]`).waitFor({ timeout: 10000 });
    ok(`ticket ${mm} mm: la hoja toma el ancho del papel`);
  }

  // Tema claro/oscuro: es de cada persona y se guarda.
  await d.goto(`${G}/panel/cuenta`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-tema-usuario]").waitFor({ timeout: 30000 });
  const radios = d.locator('[data-tema-usuario] input[name="tema"]');
  chequear((await radios.count()) >= 2, "Mi cuenta ofrece elegir el tema (claro, oscuro…)", "no hay opciones de tema");
  const antes = await d.locator("[data-tema-usuario]").getAttribute("data-tema-usuario");
  const otro = (await radios.count()) > 1 ? (await radios.nth(0).isChecked() ? 1 : 0) : 0;
  await radios.nth(otro).click();
  await d.waitForFunction((a) => document.querySelector("[data-tema-usuario]")?.getAttribute("data-tema-usuario") !== a, antes, { timeout: 15000 });
  ok("cambiar el tema se aplica al instante");
  await radios.nth(otro === 0 ? 1 : 0).click().catch(() => {});

  // Color del gimnasio: la marca sale de los datos del gimnasio (color_acento/color_fondo), no del código.
  const [{ color_acento, color_fondo }] = (await db.query(`select color_acento, color_fondo from public.configuracion_gimnasio c join public.gimnasios g on g.id = c.gimnasio_id where g.slug = 'demo'`)).rows;
  chequear(!!color_acento && !!color_fondo, "el gimnasio guarda su color de marca en datos", "el gimnasio no tiene color");
  await d.goto(`${G}/panel`, { waitUntil: "load", timeout: 90000 });
  const estilo = await d.evaluate(() => getComputedStyle(document.documentElement).cssText.length + document.documentElement.outerHTML.slice(0, 4000));
  chequear(estilo.toLowerCase().includes(String(color_acento).toLowerCase()) || estilo.toLowerCase().includes(String(color_fondo).toLowerCase()), "el panel pinta con el color del gimnasio", "el color del gimnasio no aparece en la página");

  // Carga masiva de Caja: 250 filas frenan con aviso; 200 se revisan sin guardar nada.
  await d.goto(`${G}/panel/caja/planilla`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-carga-masiva] summary").click();
  const area = d.locator('[data-carga-masiva] textarea');
  await area.fill(Array.from({ length: 250 }, (_, i) => `gasto prueba${i} 10`).join("\n"));
  await d.getByRole("button", { name: "Ver antes de cargar" }).click();
  await d.locator("[data-masiva-aviso]").filter({ hasText: "250 filas" }).waitFor({ timeout: 15000 });
  ok("carga masiva: 250 filas frenan con el aviso de cargar de a 200");
  await area.fill(Array.from({ length: 200 }, (_, i) => `gasto prueba${i} 10`).join("\n"));
  await d.getByRole("button", { name: "Ver antes de cargar" }).click();
  await d.locator("[data-fila-masiva]").first().waitFor({ timeout: 60000 });
  chequear((await d.locator("[data-fila-masiva]").count()) >= 100, "carga masiva: 200 filas se revisan antes de guardar", "no se armó la vista previa");

  // Todos los años en la planilla de Caja: el atajo «Todos los años» abre sin error y marca el período.
  await d.goto(`${G}/panel/caja/planilla`, { waitUntil: "load", timeout: 90000 });
  await d.locator("[data-anio=todos]").click();
  await d.waitForURL(/desde=\d{4}-01-01/, { timeout: 30000 });
  await d.locator("[data-totales-planilla]").waitFor({ timeout: 30000 });
  chequear((await d.locator("[data-anio=todos][aria-current=true]").count()) === 1, "Caja: «Todos los años» abre la planilla de toda la historia", "el atajo no quedó marcado");
  await d.context().close();

  // Varias sedes: con una segunda sede aparece el selector en Caja y cada sede muestra lo suyo (la sede de prueba se borra al final).
  const [{ id: gim }] = (await db.query(`select id from public.gimnasios where slug = 'demo'`)).rows;
  const [{ id: sede2 }] = (await db.query(`insert into public.sedes (gimnasio_id, nombre) values ($1, 'Sede E2E ' || to_char(clock_timestamp(), 'HH24MISSMS')) returning id`, [gim])).rows;
  try {
    const s = await pagina(b, COMPU);
    await entrar(s, 'duena@ejemplo.invalid');
    await s.goto(`${G}/panel/caja?sede=${sede2}`, { waitUntil: 'load', timeout: 90000 });
    await s.locator('nav[aria-label="Sede"]').waitFor({ timeout: 30000 });
    chequear((await s.locator('nav[aria-label="Sede"] a').count()) >= 2, 'varias sedes: Caja ofrece elegir la sede', 'no aparece el selector de sede');
    chequear(!!(await s.locator('nav[aria-label="Sede"] a[aria-current="page"]').filter({ hasText: 'Sede E2E' }).count()), 'varias sedes: queda elegida la sede nueva', 'no quedó elegida la sede');
    await s.context().close();
  } finally { await db.query(`delete from public.cajas where sede_id = $1`, [sede2]).then(() => db.query(`delete from public.sedes where id = $1`, [sede2])).catch(() => db.query(`update public.sedes set activa = false where id = $1`, [sede2]).catch(() => {})); }

  // PIN de recepción y bloqueo por inactividad.
  const r = await pagina(b, CELU);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/pin`, { waitUntil: "load", timeout: 90000 });
  await r.getByText("¿Quién atiende?").first().waitFor({ timeout: 30000 });
  chequear((await r.locator("[data-teclado-pin]").count()) > 0 || /nadie del equipo tiene PIN/.test(await r.locator("body").innerText()), "recepción: la pantalla del PIN abre (teclado, o el aviso de que nadie tiene PIN todavía)", "el PIN no muestra ni teclado ni aviso");
  chequear(await r.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "el PIN no desborda en 390 px", "el PIN desborda");
  await r.context().close();
  const dueña = await pagina(b, COMPU);
  await entrar(dueña, "duena@ejemplo.invalid");
  await dueña.goto(`${G}/panel/configuracion?pestana=entrada`, { waitUntil: "load", timeout: 90000 });
  await dueña.locator('[data-opcion="entrada-inactividad"]').waitFor({ timeout: 30000 });
  chequear((await dueña.locator("[data-inactividad]").count()) >= 3, "la dueña elige en cuántos minutos se cierra la sesión por inactividad", "no están las opciones de inactividad");
  await dueña.context().close();
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await b.close(); await db.end(); }
resultado();
