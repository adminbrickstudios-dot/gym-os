#!/usr/bin/env node
// Etapa 15 · C10 Interesados: se detecta el código de campaña en el mensaje pegado y los que no vinieron aparecen en Para hacer hoy.
//   node scripts/e2e/interesados3.mjs   (con levantar.sh corriendo; llave interesados_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" } }).toString().trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'interesados_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`insert into public.campanas_interesados (gimnasio_id, codigo, nombre, canal) select ${G0}, 'E2E12', 'Campaña de prueba', 'instagram' on conflict do nothing`);
// Un interesado contactado hace 5 días que no vino: se arma la historia sin el disparador (que anotaría «ahora»).
sql(`alter table public.prospectos disable trigger prospecto_anota_hecho; with p as (insert into public.prospectos (gimnasio_id, nombre, telefono, origen, estado) select ${G0}, 'Interesado Olvidado', '+543875' || floor(random()*9000000+1000000)::int, 'recepcion', 'contactado' returning id, gimnasio_id) insert into public.prospectos_eventos (gimnasio_id, prospecto_id, tipo, momento) select gimnasio_id, id, 'contactado', now() - interval '5 days' from p; alter table public.prospectos enable trigger prospecto_anota_hecho`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "recepcion@ejemplo.invalid");
  await p.goto(`${G}/panel/socios?vista=interesados`);
  await p.getByRole("button", { name: /Anotar uno que preguntó/ }).click({ timeout: 40000 });
  await p.locator("[data-mensaje-pegado]").fill("Hola, vengo por [e2e12] quiero info");
  await p.locator("[data-campana-detectada]").waitFor({ timeout: 20000 }).then(() => ok("pegar el mensaje detecta la campaña"), () => falla("no detectó la campaña"));
  chequear(/E2E12/.test(await p.locator("[data-campana-detectada]").innerText()), "muestra el código E2E12", "no muestra el código");
  await p.locator("[data-mensaje-pegado]").fill("hola sin código");
  await p.waitForTimeout(1500);
  chequear(await p.locator("[data-campana-detectada]").count() === 0, "sin código no detecta nada", "detectó algo donde no había código");
  await p.goto(`${G}/panel`);
  await p.getByText(/no vinieron/).first().waitFor({ timeout: 40000 }).then(() => ok("Para hacer hoy avisa de los que no vinieron"), () => falla("Para hacer hoy no muestra a los que no vinieron"));
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
