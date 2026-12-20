#!/usr/bin/env node
// Etapa 15 · C8 Traé un amigo: la dueña configura el beneficio y crea una promo con fechas; el amigo paga su primera cuota y el referente lo ve en su ficha.
//   node scripts/e2e/trae-amigo.mjs   (con levantar.sh corriendo; llave trae_amigo prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" } }).toString().trim();
// Limpia lo de corridas anteriores y arma: un referente y un amigo con membresía mensual con precio, el amigo sin ninguna cuota paga.
sql(`delete from public.beneficios_referido where gimnasio_id = (select id from public.gimnasios where slug = 'demo')`);
sql(`delete from public.referido_beneficio_config where gimnasio_id = (select id from public.gimnasios where slug = 'demo')`);
const par = sql(`with g as (select id from public.gimnasios where slug = 'demo'), pl as (select p.id from public.planes p, g where p.gimnasio_id = g.id and p.tipo = 'membresia' and p.duracion_meses = 1 and exists (select 1 from public.precios_plan x where x.plan_id = p.id) limit 1),
  r as (insert into public.socios (gimnasio_id, nombre, apellido, telefono) select g.id, 'Referente', 'Amigos', '+543875' || floor(random()*9000000+1000000)::int from g returning id, gimnasio_id),
  a as (insert into public.socios (gimnasio_id, nombre, apellido, telefono) select g.id, 'Amigo', 'Nuevo', '+543876' || floor(random()*9000000+1000000)::int from g returning id, gimnasio_id),
  s1 as (insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) select r.gimnasio_id, r.id, pl.id, now() from r, pl returning id),
  s2 as (insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) select a.gimnasio_id, a.id, pl.id, now() from a, pl returning id),
  p as (insert into public.prospectos (gimnasio_id, nombre, telefono, origen, referido_por, socio_id) select a.gimnasio_id, 'Amigo Nuevo', '+543877' || floor(random()*9000000+1000000)::int, 'referido', r.id, a.id from r, a returning id)
  select r.id || '|' || a.id || '|' || (select id from g) from r, a`);
const [ref, amigo, gim] = par.split("|");

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/cupones`);
  await p.locator("[data-trae-amigo]").waitFor({ timeout: 40000 });
  await p.locator("[data-beneficio-modo]").selectOption("dias");
  await p.locator("[data-beneficio-valor]").fill("7");
  await p.locator("[data-beneficio-guardar]").click();
  await p.locator("[data-trae-ok]").waitFor({ timeout: 20000 }).then(() => ok("la dueña prende el beneficio de 7 días"), () => falla("no se guardó el beneficio"));
  const mañana = new Date(Date.now() + 86400000).toISOString().slice(0, 10), fin = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  await p.locator("[data-promo-codigo]").fill(`PROMO${Math.floor(Math.random() * 9000 + 1000)}`);
  await p.locator("[data-promo-valor]").fill("15");
  await p.locator("[data-promo-desde]").fill(mañana);
  await p.locator("[data-promo-hasta]").fill(fin);
  await p.locator("[data-promo-guardar]").click();
  await p.getByText("Promo creada.").waitFor({ timeout: 20000 }).then(() => ok("la promo con fechas se crea"), () => falla("no se creó la promo"));
  // El amigo paga su primera cuota (como lo haría recepción) después de prender el beneficio.
  sql(`select privado.cobrar_cuota('${amigo}'::uuid, (select id from public.sedes where gimnasio_id = '${gim}' limit 1), 'transferencia', 1, null, (select id from public.equipo where gimnasio_id = '${gim}' and rol = 'dueno' limit 1), now())`);
  await p.goto(`${G}/panel/socios/${ref}`);
  await p.locator("[data-beneficios-amigo]").waitFor({ timeout: 40000 }).then(() => ok("la ficha del referente muestra lo que ganó"), () => falla("la ficha no muestra el beneficio"));
  chequear(/7 días gratis/.test(await p.locator("[data-beneficios-amigo]").innerText()), "dice 7 días gratis", "no dice los 7 días");
  chequear(sql(`select count(*) from public.beneficios_referido where referente_id = '${ref}'`) === "1", "una sola vez", "no quedó una sola fila");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
