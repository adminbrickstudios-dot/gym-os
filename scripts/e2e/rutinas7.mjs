#!/usr/bin/env node
// Etapa 15 · C11e biblioteca de 60 rutinas: se ven todas, el buscador filtra y se trae una al gimnasio.
//   node scripts/e2e/rutinas7.mjs   (con levantar.sh corriendo; llave rutinas_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'rutinas_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`delete from public.rutinas_socio where rutina_id in (select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'Boxeo · acondicionamiento (3 días)')`);
sql(`delete from public.rutina_ejercicios where rutina_id in (select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'Boxeo · acondicionamiento (3 días)')`);
sql(`delete from public.rutinas where gimnasio_id = ${G0} and nombre = 'Boxeo · acondicionamiento (3 días)'`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/rutinas`);
  await p.locator("[data-biblioteca-pase]").waitFor({ timeout: 60000 });
  const total = await p.locator("[data-plantilla-pase]").count();
  chequear(total === 60, "la biblioteca muestra las 60 rutinas", `la biblioteca muestra ${total}`);
  await p.locator("[data-buscar-biblioteca]").fill("boxeo");
  await p.waitForTimeout(400);
  chequear((await p.locator("[data-plantilla-pase]").count()) === 1, "el buscador deja solo la de boxeo", "el buscador no filtró a 1");
  await p.locator("[data-traer=boxeo]").click();
  await p.getByText(/ya está/).first().waitFor({ timeout: 20000 }).then(() => ok("la trae a mi gimnasio"), () => falla("no confirmó que la trajo"));
  chequear(sql(`select count(*) from public.rutinas where gimnasio_id = ${G0} and nombre = 'Boxeo · acondicionamiento (3 días)'`) === "1", "quedó en la base, una sola vez", "no quedó una sola vez en la base");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
