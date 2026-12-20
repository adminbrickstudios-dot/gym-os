#!/usr/bin/env node
// Etapa 15 · C11d app del profe: la clase de ahora con su lista y las clases del mes (solo las suyas).
//   node scripts/e2e/profe-clases.mjs   (con levantar.sh corriendo; llave rutinas_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { CELU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
const PROFE = `(select e.id from public.equipo e join auth.users u on u.id = e.usuario_id where u.email = 'profe@ejemplo.invalid' and e.gimnasio_id = ${G0})`;
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'rutinas_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`insert into public.actividades (gimnasio_id, nombre) select ${G0}, 'E2E Profe' where not exists (select 1 from public.actividades where gimnasio_id = ${G0} and nombre = 'E2E Profe')`);
sql(`delete from public.clases where gimnasio_id = ${G0} and actividad_id = (select id from public.actividades where gimnasio_id = ${G0} and nombre = 'E2E Profe') and id not in (select clase_id from public.reservas union select clase_id from public.asistencias)`);
sql(`insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo, profe_id) select ${G0}, (select id from public.sedes where gimnasio_id = ${G0} order by creado_en limit 1), (select id from public.actividades where gimnasio_id = ${G0} and nombre = 'E2E Profe'), now() - interval '10 minutes', now() + interval '50 minutes', 10, ${PROFE} where not exists (select 1 from public.clases c where c.gimnasio_id = ${G0} and c.actividad_id = (select id from public.actividades where gimnasio_id = ${G0} and nombre = 'E2E Profe') and c.fin > now())`);
sql(`insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) select ${G0}, c.id, s.id, 'confirmada' from public.clases c, (select id from public.socios where gimnasio_id = ${G0} and dado_de_baja_en is null order by id limit 2) s where c.gimnasio_id = ${G0} and c.actividad_id = (select id from public.actividades where gimnasio_id = ${G0} and nombre = 'E2E Profe') and c.fin > now() and not exists (select 1 from public.reservas r where r.clase_id = c.id and r.socio_id = s.id)`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, CELU);
  await entrar(p, "profe@ejemplo.invalid");
  await p.goto(`${G}/panel/clases/mis-clases`);
  await p.locator("[data-clase-actual]").waitFor({ timeout: 60000 }).then(() => ok("aparece la clase de ahora"), () => falla("no aparece la clase de ahora"));
  chequear((await p.locator("[data-anotado]").count()) >= 2, "muestra a los anotados", "no muestra a los anotados");
  chequear((await p.locator("[data-clases-del-mes]").count()) === 1, "muestra las clases del mes", "no muestra el mes");
  chequear((await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)), "sin scroll horizontal a 390 px", "hay scroll horizontal a 390 px");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
