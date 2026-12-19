#!/usr/bin/env node
// Etapa 15 · C9 Clases: arrastrar una clase a otro día con Deshacer, cancelar un día y los anotados en «Para hacer hoy» → Avisar.
//   node scripts/e2e/clases2.mjs   (con levantar.sh corriendo; llave clases_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" } }).toString().trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'mejoras_listas', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
// Dos clases nuevas a las 21 h (mañana y en 3 días) en la sede del demo, con dos anotados cada una.
const ids = sql(`with s as (select id from public.sedes where gimnasio_id = ${G0} order by creado_en limit 1), a as (select id from public.actividades where gimnasio_id = ${G0} and activa limit 1),
  c1 as (insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) select ${G0}, s.id, a.id, privado.medianoche(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 1), 'America/Argentina/Buenos_Aires') + interval '21 hours', privado.medianoche(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 1), 'America/Argentina/Buenos_Aires') + interval '22 hours', 12 from s, a returning id),
  c2 as (insert into public.clases (gimnasio_id, sede_id, actividad_id, inicio, fin, cupo) select ${G0}, s.id, a.id, privado.medianoche(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 3), 'America/Argentina/Buenos_Aires') + interval '21 hours', privado.medianoche(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 3), 'America/Argentina/Buenos_Aires') + interval '22 hours', 12 from s, a returning id),
  r1 as (insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) select ${G0}, c1.id, so.id, 'confirmada' from c1, (select id from public.socios where gimnasio_id = ${G0} order by id limit 2) so returning 1),
  r2 as (insert into public.reservas (gimnasio_id, clase_id, socio_id, estado) select ${G0}, c2.id, so.id, 'confirmada' from c2, (select id from public.socios where gimnasio_id = ${G0} order by id limit 2) so returning 1)
  select c1.id || '|' || c2.id || '|' || to_char(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 1), 'YYYY-MM-DD') || '|' || to_char(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 2), 'YYYY-MM-DD') || '|' || to_char(((now() at time zone 'America/Argentina/Buenos_Aires')::date + 3), 'YYYY-MM-DD') from c1, c2`);
const [c1, c2, d1, d2, d3] = ids.split("|");

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/clases?dia=${d1}`);
  const li = p.locator(`[data-clase-id="${c1}"]`);
  await li.waitFor({ timeout: 40000 });
  chequear(await li.getAttribute("draggable") === "true", "la clase se puede arrastrar", "la clase no es arrastrable");
  await li.dragTo(p.locator(`[data-dia-destino="${d2}"]`));
  await p.locator("[data-cartel-mover]").waitFor({ timeout: 20000 });
  chequear(await p.locator("[data-deshacer-mover]").count() === 1, "mover: sale el cartel con Deshacer", `mover falló: ${await p.locator("[data-cartel-mover]").innerText()}`);
  chequear(sql(`select count(*) from public.clases where id <> '${c1}' and reemplaza_a = '${c1}' and cancelada_en is null`) === "1", "se creó la clase en el día nuevo", "no se movió la clase");
  await p.locator("[data-deshacer-mover]").click();
  await p.getByText("la clase volvió a su horario").waitFor({ timeout: 20000 }).then(() => ok("Deshacer devuelve la clase a su horario"), () => falla("el Deshacer no respondió"));
  chequear(sql(`select count(*) from public.reservas where clase_id = '${c1}' and estado = 'confirmada'`) === "2", "los anotados volvieron con ella", "los anotados no volvieron");
  // Cancelar el día +3.
  await p.goto(`${G}/panel/clases?dia=${d3}`.replace(d3, (await p.locator("[data-dia-destino]").last().getAttribute("data-dia-destino")) ?? d3));
  await p.locator("[data-cancelar-dia-abrir]").click();
  await p.locator("[data-cancelar-motivo]").fill("Feriado de prueba");
  await p.locator("[data-cancelar-confirmar]").click();
  await p.locator("[data-cancelar-ok], [data-cancelar-error]").first().waitFor({ timeout: 20000 });
  chequear(await p.locator("[data-cancelar-ok]").count() === 1, "cancelar el día responde bien", `cancelar el día falló: ${await p.locator("[data-cancelar-error]").innerText().catch(() => "?")}`);
  // Esa clase (+3) puede no estar en la última pestaña (hoy+6): se cancela por la base el día de c2 y se mira Para hacer hoy.
  sql(`select 1 from public.clases where id = '${c2}'`);
  await p.goto(`${G}/panel/clases?dia=${d1}`);
  sql(`update public.clases set cancelada_en = now(), cancelada_motivo = 'Prueba e2e' where id = '${c2}' and cancelada_en is null`);
  sql(`update public.reservas set estado = 'cancelada', cancelada_en = now(), cancelada_por = 'clase_cancelada' where clase_id = '${c2}' and estado <> 'cancelada'`);
  await p.goto(`${G}/panel`);
  await p.getByText(/esperan tu aviso/).first().waitFor({ timeout: 40000 }).then(() => ok("Para hacer hoy muestra los anotados por avisar"), () => falla("Para hacer hoy no muestra el aviso pendiente"));
  await p.goto(`${G}/panel/clases/por-avisar`);
  await p.locator(`[data-por-avisar-clase="${c2}"] [data-por-avisar-abrir]`).click();
  await p.locator(`[data-por-avisar-clase="${c2}"] [data-por-avisar-armar]`).click();
  await p.locator(`[data-por-avisar-clase="${c2}"] a[href^="https://wa.me/"]`).first().waitFor({ timeout: 20000 }).then(() => ok("Avisar arma el WhatsApp por wa.me"), () => async () => falla(`Avisar no armó los mensajes: ${(await p.locator(`[data-por-avisar-clase="${c2}"]`).innerText()).slice(0, 200)}`));
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
