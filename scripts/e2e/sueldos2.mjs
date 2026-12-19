#!/usr/bin/env node
// Etapa 15 · C12 Sueldos: la dueña paga un sueldo con motivo, queda un gasto «Sueldos» y se baja el recibo.
//   node scripts/e2e/sueldos2.mjs   (con levantar.sh corriendo; llave sueldos_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
const PROFE = `(select e.id from public.equipo e join auth.users u on u.id = e.usuario_id where u.email = 'profe@ejemplo.invalid' and e.gimnasio_id = ${G0})`;
const DUENA = `(select e.id from public.equipo e join auth.users u on u.id = e.usuario_id where u.email = 'duena@ejemplo.invalid' and e.gimnasio_id = ${G0})`;
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'sueldos_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`delete from public.reglas_pago_profe where profe_id = ${PROFE}`);
sql(`insert into public.reglas_pago_profe (gimnasio_id, profe_id, modo, monto, vigente_desde, creado_por) select ${G0}, ${PROFE}, 'fijo', 123456, date_trunc('month', now())::date, ${DUENA}`);
const antes = Number(sql(`select count(*) from public.gastos where gimnasio_id = ${G0} and categoria = 'sueldos' and pago_profe_id is not null`));

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/profes`);
  const tarjeta = p.locator("[data-profe]").filter({ has: p.locator("[data-abrir-pagar]:not([disabled])") }).first();
  await tarjeta.waitFor({ timeout: 60000 });
  await tarjeta.locator("[data-abrir-pagar]").click();
  const form = tarjeta.locator("[data-panel-pagar] form");
  await form.locator("input[name=monto]").fill("1000");
  const boton = form.getByRole("button", { name: "Registrar el pago" });
  chequear(await boton.isDisabled(), "sin motivo el botón no deja pagar", "el botón deja pagar sin motivo");
  await form.locator("input[name=nota]").fill("Sueldo e2e");
  await boton.click();
  await p.getByText("Pago registrado.").first().waitFor({ timeout: 20000 }).then(() => ok("el pago se registra"), () => falla("no registró el pago"));
  chequear(Number(sql(`select count(*) from public.gastos where gimnasio_id = ${G0} and categoria = 'sueldos' and pago_profe_id is not null`)) === antes + 1, "quedó un gasto «Sueldos» vinculado", "no quedó el gasto");
  const idPago = sql(`select pago_profe_id from public.gastos where gimnasio_id = ${G0} and pago_profe_id is not null order by creado_en desc limit 1`);
  const r = await p.evaluate(async (u) => { const x = await fetch(u); return { ok: x.ok, status: x.status, cd: x.headers.get("content-disposition") ?? "", cuerpo: await x.text() }; }, `/panel/profes/recibo?id=${idPago}`);
  chequear(r.ok && /Sueldo e2e/.test(r.cuerpo) && /attachment/.test(r.cd), "el recibo se descarga con el motivo", `el recibo falló (${r.status})`);
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
