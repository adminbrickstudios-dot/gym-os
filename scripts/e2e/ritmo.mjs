#!/usr/bin/env node
// Etapa 15 · C11f «A este ritmo llegás en…»: el socio ve cuántas semanas le faltan para su objetivo de fuerza.
//   node scripts/e2e/ritmo.mjs   (con levantar.sh corriendo; llave rutinas_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { CELU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
const SOCIO = "(select s.id from public.socios s join auth.users u on u.id = s.usuario_id where u.email = 'socio@ejemplo.invalid')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'rutinas_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`insert into public.ejercicios (gimnasio_id, nombre, grupo) select ${G0}, 'E2E Ritmo', 'piernas' where not exists (select 1 from public.ejercicios where gimnasio_id = ${G0} and nombre = 'E2E Ritmo')`);
const EJ = `(select id from public.ejercicios where gimnasio_id = ${G0} and nombre = 'E2E Ritmo')`;
sql(`update public.objetivos_socio set quitado_en = now() where socio_id = ${SOCIO} and quitado_en is null`);
sql(`update public.registros_ejercicio set anulado_en = now() where socio_id = ${SOCIO} and anulado_en is null`);
sql(`insert into public.objetivos_socio (gimnasio_id, socio_id, tipo, ejercicio_id, meta) select ${G0}, ${SOCIO}, 'fuerza', ${EJ}, 100`);
for (const [kg, d] of [[60, 21], [65, 14], [70, 7]]) sql(`insert into public.registros_ejercicio (gimnasio_id, socio_id, ejercicio_id, peso, repeticiones, anotado_por, momento) select ${G0}, ${SOCIO}, ${EJ}, ${kg}, 5, (select usuario_id from public.socios where id = ${SOCIO}), now() - interval '${d} days'`);
// El socio tiene que tener rutina para ver la pantalla.
sql(`insert into public.rutinas_socio (gimnasio_id, socio_id, rutina_id) select ${G0}, ${SOCIO}, (select id from public.rutinas where gimnasio_id = ${G0} and activa order by creado_en limit 1) where not exists (select 1 from public.rutinas_socio where socio_id = ${SOCIO} and quitada_en is null) and exists (select 1 from public.rutinas where gimnasio_id = ${G0} and activa)`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, CELU);
  await entrar(p, "socio@ejemplo.invalid");
  await p.goto(`${G}/app/rutina`);
  await p.locator("[data-ritmo]").waitFor({ timeout: 60000 }).then(() => ok("aparece la proyección"), () => falla("no aparece la proyección"));
  const texto = await p.locator("[data-ritmo]").innerText();
  chequear(/A este ritmo llegás a 100 kg en E2E Ritmo en unas \d+ semanas/.test(texto), `dice: ${texto.replace(/\n/g, " ").slice(0, 110)}`, `el texto no es el esperado: ${texto.slice(0, 120)}`);
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
