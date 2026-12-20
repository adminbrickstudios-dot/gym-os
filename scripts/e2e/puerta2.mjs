#!/usr/bin/env node
// Pantalla de la puerta (llave puerta_2): vincular con código, verde / rojo sin motivo, vuelta al reposo, desvincular, tablet vertical y 390 px.
//   node scripts/e2e/puerta2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const TABLET = { width: 768, height: 1024 };
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("puerta_2", true);
const b = await navegador();
let gid, socio, sede;
const limpiar = async () => {
  if (!gid) return;
  if (socio) await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'e2e puerta' where socio_id = $1 and anulado_en is null and momento > now() - interval '1 hour'`, [socio]);
  await db.query(`delete from public.pantallas_puerta where gimnasio_id = $1`, [gid]);
};
const entrada = (color, resultadoIngreso) => db.query(
  `insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto) values ($1,$2,$3, now(), 'recepcion', $4, $5, 'deuda de $ 55.000', 'Debe $ 55.000')`,
  [gid, sede, socio, resultadoIngreso, color]);
try {
  gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  socio = (await db.query(`select s.id from public.socios s join auth.users u on u.id = s.usuario_id where s.gimnasio_id = $1 and u.email = 'socio@ejemplo.invalid'`, [gid])).rows[0].id;
  await limpiar();

  // El monitor (tablet vertical, sin sesión) muestra su código.
  const m = await pagina(b, TABLET);
  await m.goto(`${G}/puerta/pantalla`, { waitUntil: "load", timeout: 90000 });
  await aparece(m.locator("[data-puerta-codigo]"), 30000);
  const codigo = (await m.locator("[data-puerta-codigo]").innerText()).trim();
  chequear(/^\d{6}$/.test(codigo), "el monitor muestra un código de 6 dígitos", `el código dice «${codigo}»`);
  chequear(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "en tablet vertical no desborda", "desborda en tablet vertical");
  await capturar(m, "hecho-e2-puerta-codigo", true);

  // Recepción lo vincula a la sede.
  const r = await pagina(b, COMPU); await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/entrada/pantalla`, { waitUntil: "load", timeout: 90000 });
  await aparece(r.locator("[data-vincular-pantalla]"), 30000);
  sede = await r.locator("[data-vincular-pantalla] select").inputValue();
  await r.getByLabel("Código").fill(codigo);
  await r.locator("[data-vincular]").click();
  await r.getByText("Listo: la pantalla ya está vinculada.").waitFor({ timeout: 30000 });
  await m.locator("[data-puerta-pantalla][data-estado=reposo]").waitFor({ timeout: 20000 });
  chequear(/¡HOLA!/.test(await m.locator("[data-puerta-reposo]").innerText()), "al vincular el monitor pasa al reposo (¡HOLA!)", "no pasó al reposo");

  // Verde: PASÁ con el nombre de pila.
  await entrada("verde", "entro");
  await m.locator("[data-puerta-pantalla][data-estado=pasa]").waitFor({ timeout: 10000 });
  const nombre = (await m.locator("[data-puerta-nombre]").innerText()).trim();
  const esperado = (await db.query(`select split_part(trim(nombre), ' ', 1) n from public.socios where id = $1`, [socio])).rows[0].n;
  chequear(nombre === esperado, `el verde dice el nombre de pila (${esperado})`, `dijo «${nombre}»`);
  await capturar(m, "hecho-e2-puerta-pasa", true);

  // Rojo: UN MOMENTO, sin motivo ni plata aunque la base los tenga guardados.
  await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'e2e puerta' where socio_id = $1 and anulado_en is null`, [socio]);
  await entrada("rojo", "rechazado");
  await m.locator("[data-puerta-pantalla][data-estado=no_pasa]").waitFor({ timeout: 10000 });
  const texto = await m.locator("body").innerText();
  chequear(/UN MOMENTO/.test(texto) && !/\$|deuda|debe|55/i.test(texto), "el rojo dice UN MOMENTO y nunca el motivo ni montos", `el rojo mostró: ${texto.slice(0, 120)}`);
  await capturar(m, "hecho-e2-puerta-rojo", true);

  // Vuelve sola al reposo.
  await m.locator("[data-puerta-pantalla][data-estado=reposo]").waitFor({ timeout: 25000 });
  ok1();

  // 390 px.
  const c = await pagina(b, CELU);
  await c.goto(`${G}/puerta/pantalla`, { waitUntil: "load", timeout: 90000 });
  await aparece(c.locator("[data-puerta-codigo]"), 30000);
  chequear(await c.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px no desborda", "desborda a 390 px");

  // Desvincular: el monitor pide un código nuevo.
  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/entrada/pantalla`, { waitUntil: "load", timeout: 90000 });
  await aparece(d.locator("[data-pantallas-vinculadas]"), 30000);
  await d.getByRole("button", { name: "Desvincular" }).first().click();
  await d.getByText("Pantalla desvinculada.").waitFor({ timeout: 30000 });
  await m.locator("[data-puerta-codigo]").waitFor({ timeout: 20000 });
  const nuevo = (await m.locator("[data-puerta-codigo]").innerText()).trim();
  chequear(/^\d{6}$/.test(nuevo) && nuevo !== codigo, "al desvincular el monitor pide un código nuevo", `código ${nuevo}`);
  for (const p of [m, r, d, c]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("puerta_2", antes); }
function ok1() { chequear(true, "vuelve sola al reposo", ""); }
resultado();
