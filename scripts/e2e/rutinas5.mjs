#!/usr/bin/env node
// Etapa 15 · C11c «Mandar a…»: la dueña manda una rutina a un grupo (etiqueta) y queda asignada a sus integrantes.
//   node scripts/e2e/rutinas5.mjs   (con levantar.sh corriendo; llave rutinas_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'rutinas_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`insert into public.etiquetas (gimnasio_id, nombre) select ${G0}, 'E2E Mandar' where not exists (select 1 from public.etiquetas where gimnasio_id = ${G0} and nombre = 'E2E Mandar')`);
sql(`insert into public.socio_etiquetas (gimnasio_id, socio_id, etiqueta_id) select ${G0}, s.id, (select id from public.etiquetas where gimnasio_id = ${G0} and nombre = 'E2E Mandar') from (select id from public.socios where gimnasio_id = ${G0} and dado_de_baja_en is null order by nombre, id limit 2) s on conflict do nothing`);
sql(`insert into public.ejercicios (gimnasio_id, nombre, grupo) select ${G0}, 'E5 Press', 'pecho' where not exists (select 1 from public.ejercicios where gimnasio_id = ${G0} and nombre = 'E5 Press')`);
sql(`delete from public.rutinas_socio where rutina_id in (select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Mandar a')`);
sql(`delete from public.rutina_ejercicios where rutina_id in (select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Mandar a')`);
sql(`delete from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Mandar a'`);
sql(`with r as (insert into public.rutinas (gimnasio_id, nombre) select ${G0}, 'E2E Mandar a' returning id) insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones) select ${G0}, r.id, 1, 1, (select id from public.ejercicios where gimnasio_id = ${G0} and nombre = 'E5 Press'), 3, '10' from r`);
const RID = sql(`select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Mandar a'`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/rutinas/editar?id=${RID}`);
  await p.locator("[data-mandar-a]").waitFor({ timeout: 60000 }).then(() => ok("aparece «Mandar a…»"), () => falla("no aparece «Mandar a…»"));
  await p.locator("[data-mandar-tipo]").selectOption("grupo");
  await p.locator("[data-mandar-valor]").selectOption({ label: "E2E Mandar" });
  await p.locator("[data-mandar-lista]").waitFor({ timeout: 20000 }).then(() => ok("se ve la lista antes de mandar"), () => falla("no muestra la lista"));
  chequear((await p.locator("[data-mandar-lista]").getAttribute("data-mandar-lista")) === "2", "la lista tiene los 2 del grupo", "la lista no tiene 2 socios");
  await p.locator("[data-mandar-confirmar]").click();
  await p.locator("[data-mandar-aviso]").waitFor({ timeout: 20000 }).then(() => ok("avisa que la mandó"), () => falla("no avisa"));
  chequear(sql(`select count(*) from public.rutinas_socio where rutina_id = '${RID}' and quitada_en is null`) === "2", "quedó asignada a los 2 en la base", "no quedó asignada a 2");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
