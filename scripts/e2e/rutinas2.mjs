#!/usr/bin/env node
// Rutinas (llave rutinas_2): biblioteca de Pase, objetivos del socio (propios y del equipo), permisos, 390 px.
//   node scripts/e2e/rutinas2.mjs     (con scripts/local/levantar.sh corriendo; gimnasio demo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, pagina, ponerLlave, resultado } from "./comun.mjs";
import pg from "pg";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const antes = await ponerLlave("rutinas_2", true);
const b = await navegador();
let gid, socio, previa, ejerciciosAntes = [];
const limpiar = async () => {
  if (!gid) return;
  if (socio) await db.query(`delete from public.objetivos_socio where socio_id = $1`, [socio]);
  const rs = (await db.query(`select id from public.rutinas where gimnasio_id = $1 and nombre = 'Funcional en casa'`, [gid])).rows.map((r) => r.id);
  if (rs.length) {
    for (const t of ["rutinas_socio", "rutina_dias_hechos", "rutina_series_hechas", "rutina_ejercicios"]) await db.query(`delete from public.${t} where rutina_id = any($1)`, [rs]).catch(() => {});
    await db.query(`delete from public.rutinas where id = any($1)`, [rs]);
  }
  await db.query(`delete from public.ejercicios where gimnasio_id = $1 and id <> all($2) and not exists (select 1 from public.rutina_ejercicios x where x.ejercicio_id = ejercicios.id) and not exists (select 1 from public.registros_ejercicio x where x.ejercicio_id = ejercicios.id)`, [gid, ejerciciosAntes]);
  if (previa) await db.query(`update public.rutinas_socio set quitada_en = null where id = $1`, [previa]);
};
try {
  gid = (await db.query(`select id from public.gimnasios where es_demo limit 1`)).rows[0].id;
  socio = (await db.query(`select s.id from public.socios s join auth.users u on u.id = s.usuario_id where s.gimnasio_id = $1 and u.email = 'socio@ejemplo.invalid'`, [gid])).rows[0].id;
  ejerciciosAntes = (await db.query(`select id from public.ejercicios where gimnasio_id = $1`, [gid])).rows.map((r) => r.id);
  await limpiar();

  const d = await pagina(b, COMPU); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/rutinas`, { waitUntil: "load", timeout: 90000 });
  await aparece(d.locator("[data-biblioteca-pase]"), 30000);
  chequear((await d.locator("[data-plantilla-pase]").count()) >= 5, "la biblioteca muestra las plantillas de Pase", "faltan plantillas");
  await capturar(d, "hecho-e10-biblioteca", true);
  await d.locator("[data-traer=funcional_casa]").click();
  await d.locator("[data-biblioteca-pase] [role=status]").first().waitFor({ timeout: 30000 });
  const rid = (await db.query(`select id from public.rutinas where gimnasio_id = $1 and nombre = 'Funcional en casa'`, [gid])).rows[0]?.id;
  const n = rid ? (await db.query(`select count(*)::int c from public.rutina_ejercicios where rutina_id = $1`, [rid])).rows[0].c : 0;
  chequear(rid && n === 12, "traer una plantilla crea la rutina con sus 12 ejercicios", `quedó ${rid ? n : "sin"} ejercicios`);
  await d.reload({ waitUntil: "load" }); await aparece(d.locator("[data-biblioteca-pase]"), 30000);
  chequear(await d.locator("[data-traer=funcional_casa]").isDisabled(), "la que ya trajiste no se puede traer de nuevo", "se puede traer dos veces");

  // La socia entrena con esa rutina y se pone objetivos.
  previa = (await db.query(`select id from public.rutinas_socio where socio_id = $1 and quitada_en is null`, [socio])).rows[0]?.id ?? null;
  if (previa) await db.query(`update public.rutinas_socio set quitada_en = now() where id = $1`, [previa]);
  await db.query(`insert into public.rutinas_socio (gimnasio_id, socio_id, rutina_id, asignada_por) values ($1,$2,$3,(select id from public.equipo where gimnasio_id = $1 and rol = 'dueno' limit 1))`, [gid, socio, rid]);
  const s = await pagina(b, CELU); await entrar(s, "socio@ejemplo.invalid");
  await s.goto(`${G}/app/rutina`, { waitUntil: "load", timeout: 90000 });
  await aparece(s.locator("[data-objetivos]"), 30000);
  await s.getByLabel("Objetivo", { exact: true }).fill("Correr 5 km sin parar");
  await s.locator("[data-agregar-objetivo]").click();
  await aparece(s.locator("[data-objetivo=texto]"), 30000);
  chequear((await db.query(`select 1 from public.objetivos_socio where socio_id = $1 and tipo = 'texto' and puesto_por is null and quitado_en is null`, [socio])).rowCount === 1, "el socio se pone un objetivo propio", "no quedó el objetivo propio");
  await s.getByLabel("Tipo").selectOption("asistencia");
  await s.getByLabel(/Veces por semana/).fill("3");
  await s.locator("[data-agregar-objetivo]").click();
  await aparece(s.locator("[data-objetivo=asistencia]"), 30000);
  chequear(/Esta semana: \d+ de 3/.test(await s.locator("[data-objetivo=asistencia]").innerText()), "el objetivo de asistencia muestra su avance", "no muestra el avance");
  chequear(await s.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "a 390 px los objetivos no desbordan", "desborda a 390 px");
  await capturar(s, "hecho-e10-objetivos", true);

  // La dueña le pone uno de fuerza desde el panel y la socia ve quién lo puso.
  await d.goto(`${G}/panel/rutinas/socio?id=${socio}`, { waitUntil: "load", timeout: 90000 });
  await aparece(d.locator("[data-objetivos]"), 30000);
  chequear((await d.locator("[data-objetivo]").count()) === 2, "la dueña ve los objetivos de la socia", "no ve los objetivos");
  await d.getByLabel("Tipo").selectOption("fuerza");
  await d.getByLabel(/Peso a llegar/).fill("60");
  await d.locator("[data-agregar-objetivo]").click();
  await aparece(d.locator("[data-objetivo=fuerza]"), 30000);
  await s.reload({ waitUntil: "load" }); await aparece(s.locator("[data-objetivo=fuerza]"), 30000);
  chequear(/Lo puso/.test(await s.locator("[data-objetivo=fuerza]").innerText()), "el objetivo del equipo dice quién lo puso", "no dice quién lo puso");
  await s.locator("[data-objetivo=texto]").getByRole("button", { name: /Quitar/ }).click();
  await s.locator("[data-objetivo=texto]").waitFor({ state: "detached", timeout: 30000 });
  chequear((await db.query(`select 1 from public.objetivos_socio where socio_id = $1 and tipo = 'texto' and quitado_en is not null`, [socio])).rowCount === 1, "quitar un objetivo lo da de baja", "no se dio de baja");
  for (const p of [d, s]) if (p.errores.length) falla(`errores en la página: ${p.errores.join(" | ")}`);
} catch (e) { falla(`se cortó: ${e.message.split("\n")[0]}`); }
finally { await limpiar().catch(() => {}); await b.close(); await db.end(); await ponerLlave("rutinas_2", antes); }
resultado();
