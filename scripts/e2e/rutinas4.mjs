#!/usr/bin/env node
// Etapa 15 · C11b editor completo: la dueña arma una rutina con calentamiento, superserie, % del máximo y semanas, y queda guardada.
//   node scripts/e2e/rutinas4.mjs   (con levantar.sh corriendo; llave rutinas_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'rutinas_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`insert into public.ejercicios (gimnasio_id, nombre, grupo) select ${G0}, 'E4 Sentadilla', 'piernas' where not exists (select 1 from public.ejercicios where gimnasio_id = ${G0} and nombre = 'E4 Sentadilla')`);
sql(`update public.rutinas set activa = false where gimnasio_id = ${G0} and nombre = 'E2E Editor completo'`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/rutinas/editar`);
  await p.locator("[data-editor-rutina]").waitFor({ timeout: 60000 });
  await p.getByPlaceholder("Fuerza 3 días").fill("E2E Editor completo");
  await p.locator("[data-rutina-semanas]").fill("6");
  await p.getByLabel("Sumar ejercicio al día 1").selectOption({ label: "E4 Sentadilla · Piernas" });
  await p.locator("[data-extras-ejercicio]").first().waitFor({ timeout: 10000 }).then(() => ok("el editor muestra los campos nuevos"), () => falla("faltan los campos nuevos"));
  await p.locator("[data-calentamiento]").first().check();
  await p.locator("[data-superserie]").first().fill("1");
  await p.locator("[data-porcentaje]").first().fill("75");
  await p.getByRole("button", { name: "Guardar rutina" }).click();
  await p.waitForURL((u) => u.pathname === "/panel/bloque/sala", { timeout: 30000 }).then(() => ok("guardó y volvió a la lista"), () => falla("no guardó"));
  const fila = sql(`select r.semanas || '|' || x.calentamiento || '|' || x.superserie || '|' || x.porcentaje_max from public.rutinas r join public.rutina_ejercicios x on x.rutina_id = r.id where r.gimnasio_id = ${G0} and r.nombre = 'E2E Editor completo' and r.activa`);
  chequear(fila === "6|true|1|75.00", "en la base quedó: 6 semanas, calentamiento, superserie 1 y 75 %", `en la base quedó: ${fila}`);
  // Reabrir muestra lo guardado.
  const id = sql(`select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Editor completo' and activa`);
  await p.goto(`${G}/panel/rutinas/editar?id=${id}`);
  await p.locator("[data-porcentaje]").first().waitFor({ timeout: 40000 });
  chequear((await p.locator("[data-porcentaje]").first().inputValue()) === "75" && (await p.locator("[data-rutina-semanas]").inputValue()) === "6", "al reabrir se ve lo guardado", "al reabrir no se ve lo guardado");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
