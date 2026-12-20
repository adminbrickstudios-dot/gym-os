#!/usr/bin/env node
// Etapa 15 · C11a Entrenar: ejercicio por ejercicio, descanso, progresión sugerida, sin conexión y sin duplicar al volver.
//   node scripts/e2e/entrenar.mjs   (con levantar.sh corriendo; llave rutinas_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { CELU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
const SOCIO = "(select s.id from public.socios s join auth.users u on u.id = s.usuario_id where u.email = 'socio@ejemplo.invalid')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'rutinas_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
// Rutina propia del e2e, asignada al socio de prueba (se limpia lo anterior de este e2e).
sql(`update public.registros_ejercicio set anulado_en = now() where socio_id = ${SOCIO} and anulado_en is null; delete from public.rutina_series_hechas where socio_id = ${SOCIO}; update public.rutinas_socio set quitada_en = now() where socio_id = ${SOCIO} and quitada_en is null`);
sql(`insert into public.ejercicios (gimnasio_id, nombre, grupo) select ${G0}, x, 'pecho' from unnest(array['E2E Press','E2E Aperturas','E2E Fondos']) x where not exists (select 1 from public.ejercicios e where e.gimnasio_id = ${G0} and e.nombre = x)`);
sql(`delete from public.rutina_ejercicios where rutina_id in (select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Entrenar')`);
sql(`delete from public.rutinas_socio where rutina_id in (select id from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Entrenar')`);
sql(`delete from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Entrenar'`);
sql(`with r as (insert into public.rutinas (gimnasio_id, nombre) select ${G0}, 'E2E Entrenar' returning id, gimnasio_id)
  insert into public.rutina_ejercicios (gimnasio_id, rutina_id, dia, orden, ejercicio_id, series, repeticiones)
  select r.gimnasio_id, r.id, 1, row_number() over (), e.id, 2, '8-10' from r, public.ejercicios e where e.gimnasio_id = r.gimnasio_id and e.nombre in ('E2E Press','E2E Aperturas') order by e.nombre`);
sql(`insert into public.rutinas_socio (gimnasio_id, socio_id, rutina_id) select ${G0}, ${SOCIO}, id from public.rutinas where gimnasio_id = ${G0} and nombre = 'E2E Entrenar'`);
// Última vez de «Aperturas»: 10 repeticiones con 20 kg → la sugerencia sube a 22,5.
sql(`insert into public.registros_ejercicio (gimnasio_id, socio_id, ejercicio_id, peso, repeticiones, momento, anotado_por) select ${G0}, ${SOCIO}, id, 20, 10, now() - interval '3 days', (select usuario_id from public.socios where id = ${SOCIO}) from public.ejercicios where gimnasio_id = ${G0} and nombre = 'E2E Aperturas'`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, CELU);
  await entrar(p, "socio@ejemplo.invalid");
  await p.goto(`${G}/app/rutina/entrenar`);
  await p.locator("[data-entrenar-ejercicio]").waitFor({ timeout: 60000 });
  const primero = (await p.locator("[data-entrenar-ejercicio]").innerText()).trim();
  chequear(/E2E (Aperturas|Press)/.test(primero), `muestra el primer ejercicio: ${primero}`, "no muestra el ejercicio");
  // Ir al de las aperturas (el que tiene historial) y comprobar la sugerencia.
  if (!/Aperturas/.test(primero)) await p.locator("[data-entrenar-saltar]").click();
  await p.locator("[data-entrenar-sugerido]").waitFor({ timeout: 15000 }).then(() => ok("aparece la progresión sugerida"), () => falla("no aparece la sugerencia"));
  chequear(/22,5/.test(await p.locator("[data-entrenar-sugerido]").innerText()), "sugiere subir a 22,5 kg", "la sugerencia no es 22,5 kg");
  // Serie 1 con conexión: arranca el descanso.
  await p.locator("[data-entrenar-reps]").fill("10");
  await p.locator("[data-entrenar-serie]").click();
  await p.locator("[data-entrenar-descanso]").waitFor({ timeout: 10000 }).then(() => ok("arranca el cronómetro de descanso"), () => falla("no arranca el descanso"));
  // Sin conexión: la serie 2 queda en el celular.
  await p.context().setOffline(true);
  await p.locator("[data-entrenar-reps]").fill("9");
  await p.locator("[data-entrenar-serie]").click();
  await p.waitForTimeout(800);
  const estado = await p.locator("[data-entrenar-estado]").innerText();
  chequear(/Sin conexión/.test(estado), "sin conexión avisa que hay series para subir", `el estado no avisa: ${estado}`);
  // Al volver la conexión sube y no duplica; reintentar el envío no suma de más.
  await p.context().setOffline(false);
  await p.evaluate(() => window.dispatchEvent(new Event("online")));
  const cuenta = () => Number(sql(`select count(*) from public.registros_ejercicio where socio_id = ${SOCIO} and anulado_en is null and momento > now() - interval '1 hour'`));
  for (let i = 0; i < 20 && cuenta() < 2; i++) await p.waitForTimeout(1000);
  console.log("cola en el celular:", await p.evaluate(() => Object.entries(localStorage).filter(([k]) => k.includes("entrenar")).map(([k, v]) => v).join("|").slice(0, 300)));
  chequear(cuenta() === 2, "al volver la conexión subieron las 2 series, sin duplicar", `en la base hay ${cuenta()} registros nuevos y debían ser 2`);
  await p.evaluate(() => window.dispatchEvent(new Event("online")));
  await p.waitForTimeout(3000);
  chequear(cuenta() === 2, "un reintento no duplica", "el reintento duplicó");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
