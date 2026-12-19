#!/usr/bin/env node
// TV del gimnasio (llave tv_2): rota los bloques con lo que hay, el socio sale del ranking, el gimnasio elige bloques y el modo noche apaga la TV.
//   node scripts/e2e/tv2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antesTv = await ponerLlave("tv_2", true);
const antesApp = await ponerLlave("app_2", true);
const b = await navegador();
const TOKEN = `e2etv${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`.slice(0, 40);
let gid, sede, socio, equipo, tvId;
const limpiar = async () => {
  if (!gid) return;
  await db.query(`delete from public.novedades_gimnasio where gimnasio_id = $1 and texto like 'E2E TV%'`, [gid]);
  if (socio) {
    await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'e2e tv' where socio_id = $1 and anulado_en is null and motivo = 'e2e tv'`, [socio]);
    await db.query(`update public.preferencias_socio set sale_ranking = false where socio_id = $1`, [socio]);
  }
  await db.query(`delete from public.pantallas_tv where gimnasio_id = $1 and nombre = 'E2E TV'`, [gid]);
};
try {
  gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  sede = (await db.query(`select id from public.sedes where gimnasio_id = $1 order by es_principal desc limit 1`, [gid])).rows[0].id;
  equipo = (await db.query(`select id from public.equipo where gimnasio_id = $1 and rol = 'dueno' limit 1`, [gid])).rows[0].id;
  socio = (await db.query(`select s.id from public.socios s join auth.users u on u.id = s.usuario_id where s.gimnasio_id = $1 and u.email = 'socio@ejemplo.invalid'`, [gid])).rows[0].id;
  await limpiar();
  tvId = (await db.query(`insert into public.pantallas_tv (gimnasio_id, sede_id, nombre, token_hash, modo, creado_por) values ($1,$2,'E2E TV', encode(extensions.digest($3,'sha256'),'hex'), 'clases', $4) returning id`, [gid, sede, TOKEN, equipo])).rows[0].id;
  // Situación real: el socio entró hoy dos veces en días... y hay una novedad vigente.
  // Un día de entrada por cada día del mes hasta hoy: así es el más constante del gimnasio (la base demo ya tiene gente con 15-16 días).
  await db.query(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto)
    select $1,$2,$3, (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires') + make_interval(days => n, hours => 6)) at time zone 'America/Argentina/Buenos_Aires', 'recepcion','entro','verde','e2e tv','e2e tv'
      from generate_series(0, 18) n where (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires') + make_interval(days => n, hours => 6)) at time zone 'America/Argentina/Buenos_Aires' < now()`, [gid, sede, socio]);
  await db.query(`insert into public.novedades_gimnasio (gimnasio_id, texto, desde, hasta, creado_por) values ($1,'E2E TV: clase gratis el sábado', now() - interval '1 day', now() + interval '2 days', $2)`, [gid, equipo]);
  const nombreSocio = (await db.query(`select trim(nombre || ' ' || coalesce(left(nullif(apellido,''),1) || '.', '')) n from public.socios where id = $1`, [socio])).rows[0].n;

  // La TV (compu grande, sin login) se activa con su link y rota los bloques.
  const tv = await pagina(b, { width: 1920, height: 1080 });
  await tv.goto(`${G}/tv/activar?t=${TOKEN}`, { waitUntil: "load", timeout: 90000 });
  await aparece(tv.locator("[data-tv=lista]"), 30000);
  await tv.locator("[data-tv-bloque=constantes]").waitFor({ timeout: 40000 });
  const ranking = await tv.locator("[data-tv-bloque=constantes]").innerText();
  chequear(ranking.includes(nombreSocio) && !/\$|deuda|debe/i.test(ranking), `los más constantes muestran «${nombreSocio}» (nombre e inicial) sin plata`, `el bloque dijo: ${JSON.stringify(ranking).slice(0, 300) + " esperado " + nombreSocio}`);
  await capturar(tv, "hecho-e13-tv-constantes", true);
  await tv.locator("[data-tv-bloque=novedades]").waitFor({ timeout: 40000 });
  chequear(/E2E TV: clase gratis el sábado/.test(await tv.locator("[data-tv-bloque=novedades]").innerText()), "las novedades del gimnasio rotan en la TV", "no apareció la novedad");
  chequear(await tv.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "la TV no desborda", "desborda");

  // El socio sale del ranking desde su app (celular) y desaparece de la TV.
  const s = await pagina(b, CELU); await entrar(s, "socio@ejemplo.invalid");
  await s.goto(`${G}/app/cuenta`, { waitUntil: "load", timeout: 90000 });
  await aparece(s.locator("[data-ranking-tv]"), 30000);
  chequear(await s.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "el bloque del socio no desborda a 390 px", "desborda a 390 px");
  await s.locator("[data-ranking-cambiar]").click();
  await s.getByText("No aparecés en la TV del gimnasio.").waitFor({ timeout: 30000 });
  const sale = (await db.query(`select sale_ranking from public.preferencias_socio where socio_id = $1`, [socio])).rows[0]?.sale_ranking;
  chequear(sale === true, "la base guardó que el socio sale del ranking", `sale_ranking = ${sale}`);
  const hay = (await db.query(`select public.tv_bloques($1) r`, [TOKEN])).rows[0].r.constantes.some((c) => c.nombre === nombreSocio);
  chequear(!hay, "quien salió del ranking ya no figura en la TV", "sigue figurando");

  // El gimnasio elige bloques y modo noche desde el panel.
  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/clases/tv`, { waitUntil: "load", timeout: 90000 });
  await aparece(d.locator("[data-tv-config='E2E TV']"), 30000);
  const caja = d.locator("[data-tv-config='E2E TV']");
  for (const k of ["constantes", "cumples", "novedades"]) await caja.locator(`[data-bloque=${k}]`).uncheck();
  await caja.locator("[data-noche-desde]").fill("00:00"); await caja.locator("[data-noche-hasta]").fill("23:59");
  await caja.locator("[data-guardar-bloques]").click();
  await d.getByText("Guardado.").first().waitFor({ timeout: 30000 });
  const fila = (await db.query(`select bloques, noche_desde::text nd from public.tv_ajustes where tv_id = $1`, [tvId])).rows[0];
  chequear(fila && fila.bloques.length === 1 && fila.bloques[0] === "clase" && fila.nd === "00:00:00", "los bloques elegidos y el horario de noche quedaron guardados", `quedó ${JSON.stringify(fila)}`);

  // Modo noche: la TV queda en negro con la hora.
  await tv.locator("[data-tv=noche]").waitFor({ timeout: 40000 });
  chequear(await tv.locator("[data-tv=noche]").count() === 1, "en horario de noche la TV se apaga y deja la hora", "no pasó a modo noche");
  await capturar(tv, "hecho-e13-tv-noche", true);
  for (const p of [tv, s, d]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("tv_2", antesTv); await ponerLlave("app_2", antesApp); }
resultado();
