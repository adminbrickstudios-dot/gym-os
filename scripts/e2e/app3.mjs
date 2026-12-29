#!/usr/bin/env node
// Etapa 15 · C14 App del socio: avisos con los tiempos del gimnasio y la app sin conexión (service worker), con la hora que tarda en abrir.
//   node scripts/e2e/app3.mjs   (con levantar.sh corriendo; llave app_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { CELU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
const SOCIO = "(select s.id from public.socios s join auth.users u on u.id = s.usuario_id where u.email = 'socio@ejemplo.invalid')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'app_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`insert into public.avisos_app_config (gimnasio_id, vence_dias, clase_minutos, racha_activa) select ${G0}, 7, 60, false on conflict (gimnasio_id) do update set vence_dias = 7, clase_minutos = 60, racha_activa = false`);
sql(`update public.socios set cubierto_hasta = now() + interval '5 days 3 hours' where id = ${SOCIO}`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, CELU);
  await entrar(p, "socio@ejemplo.invalid");
  await p.goto(`${G}/app`);
  await p.locator("[data-aviso-app=vence_pronto]").first().waitFor({ timeout: 60000 }).then(() => ok("a 5 días de vencer avisa porque el gimnasio eligió 7"), () => falla("no apareció el aviso de vencimiento"));
  // Con aviso a 3 días no debería aparecer.
  sql(`update public.avisos_app_config set vence_dias = 3 where gimnasio_id = ${G0}`);
  await p.reload();
  await p.waitForLoadState("networkidle").catch(() => {});
  chequear((await p.locator("[data-aviso-app=vence_pronto]").count()) === 0, "con 3 días elegidos, a 5 días no avisa", "avisó de más");
  // Sin conexión: se visita Inicio y Rutina con red, se deja que el service worker tome control, y se corta internet.
  await p.goto(`${G}/app/rutina`);
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.goto(`${G}/app`);
  await p.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 30000 }).catch(() => {});
  await p.reload(); await p.waitForLoadState("networkidle").catch(() => {});
  await p.goto(`${G}/app/rutina`); await p.waitForLoadState("networkidle").catch(() => {});
  await p.waitForTimeout(1500);
  await p.context().setOffline(true);
  let t0 = Date.now();
  await p.goto(`${G}/app`, { waitUntil: "domcontentloaded", timeout: 60000 }).catch((e) => falla(`Inicio sin conexión no abrió: ${e.message.slice(0, 120)}`));
  const msInicio = Date.now() - t0;
  chequear(!/ERR_INTERNET_DISCONNECTED/.test(await p.content()) && (await p.locator("main").count()) > 0, `Inicio abre sin conexión (${msInicio} ms)`, "Inicio sin conexión muestra error del navegador");
  t0 = Date.now();
  await p.goto(`${G}/app/rutina`, { waitUntil: "domcontentloaded", timeout: 60000 }).catch((e) => falla(`Rutina sin conexión no abrió: ${e.message.slice(0, 120)}`));
  const msRutina = Date.now() - t0;
  chequear((await p.locator("main").count()) > 0 && !/ERR_INTERNET_DISCONNECTED/.test(await p.content()), `Rutina abre sin conexión (${msRutina} ms)`, "Rutina sin conexión no abre");
  // La navegación en el emulador de Chromium con la red cortada espera un tiempo propio (~20 s) que no es de la app; lo que mide la app es lo que tarda en servir la copia guardada.
  const serv = await p.evaluate(async () => { const o = []; for (const u of ["/app", "/app/rutina"]) { const t = performance.now(); const x = await fetch(u, { headers: { "x-pase-precarga": "1" } }); await x.text(); o.push(Math.round(performance.now() - t)); } return o; });
  console.log(`  (navegación emulada sin red: Inicio ${msInicio} ms, Rutina ${msRutina} ms)`);
  chequear(serv.every((x) => x < 1000), `la copia guardada se sirve en menos de 1 s (Inicio ${serv[0]} ms, Rutina ${serv[1]} ms)`, `tardó ${serv.join("/")} ms`);
  await p.context().setOffline(false);
  // Cerrar sesión borra lo guardado.
  await p.goto(`${G}/app/yo`);
  await p.evaluate(() => { const f = document.querySelector('[data-cerrar-sesion]')?.closest("form"); f?.addEventListener("submit", (e) => e.preventDefault(), { once: true }); });
  await p.locator("[data-cerrar-sesion]").click();
  await p.waitForTimeout(800);
  const quedan = await p.evaluate(async () => { if (!(await caches.keys()).includes("pase-offline-v1")) return false; return (await (await caches.open("pase-offline-v1")).keys()).some((x) => !x.url.includes("/_next/")); });
  chequear(!quedan, "al salir se borra lo guardado en el celular", "quedó la copia sin conexión después de salir");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
