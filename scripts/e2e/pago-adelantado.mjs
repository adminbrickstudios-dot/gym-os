#!/usr/bin/env node
// Etapa 15 · C7 Pago adelantado: en la ficha, elegir 3 meses con descuento, cobrar y ver que el segundo no se puede.
//   node scripts/e2e/pago-adelantado.mjs   (con levantar.sh corriendo; llave planes_2 prendida en los [demo])
import { execFileSync } from "node:child_process";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" } }).toString().trim();
// Un socio activo de membresía mensual del [demo] sin adelanto y con precio; se le carga el 10 % a 3 meses a su plan.
const fila = sql(`select s.id || '|' || p.id from public.socios s join public.suscripciones su on su.socio_id = s.id and su.baja_en is null join public.planes p on p.id = su.plan_id join public.gimnasios g on g.id = s.gimnasio_id where g.slug = 'demo' and p.tipo = 'membresia' and p.duracion_meses = 1 and s.baja_en is null and exists (select 1 from public.precios_plan pp where pp.plan_id = p.id) and not exists (select 1 from public.pagos_adelantados a where a.socio_id = s.id) order by s.id limit 1`);
if (!fila) { falla("no hay un socio de membresía mensual con precio en el demo"); resultado(); process.exit(1); }
const [socio, plan] = fila.split("|");
sql(`insert into public.descuentos_adelantado (gimnasio_id, plan_id, meses, porcentaje) select gimnasio_id, '${plan}', 3, 10 from public.planes where id = '${plan}' on conflict (gimnasio_id, plan_id, meses) do update set porcentaje = 10`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "recepcion@ejemplo.invalid");
  await p.goto(`${G}/panel/socios/${socio}`);
  await p.locator("[data-pago-adelantado]").waitFor({ timeout: 40000 });
  ok("la ficha ofrece el pago adelantado");
  await p.locator("[data-adelantado-medio]").selectOption("transferencia");
  const boton = p.locator('[data-adelantado-cobrar="3"]');
  await boton.waitFor({ timeout: 15000 });
  chequear(/10% menos/.test(await p.locator("[data-pago-adelantado]").innerText()), "muestra el 10 % de descuento", "no muestra el descuento");
  await boton.click();
  await p.locator("[data-adelantado-ok]").waitFor({ timeout: 30000 }).then(() => ok("cobró 3 meses y la cobertura se extendió"), () => falla("no cobró el adelanto"));
  await p.reload();
  await p.locator("[data-adelantado-vigente]").waitFor({ timeout: 30000 }).then(() => ok("después no se ofrece otro: queda el aviso del adelanto vigente"), () => falla("no aparece el candado después de cobrar"));
  chequear(sql(`select count(*) from public.pagos_adelantados where socio_id = '${socio}'`) === "1", "una sola fila de adelanto", "las filas de adelanto no son una");
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
