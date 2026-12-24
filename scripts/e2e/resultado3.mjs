#!/usr/bin/env node
// Etapa 15 · C13 Resultado: morosidad, todos los años, .xlsx real con una hoja por mes y el aviso de gasto fijo en Para hacer hoy.
import { execFileSync } from "node:child_process";
import { unzipSync, strFromU8 } from "fflate";
import { COMPU, GIMNASIO, chequear, entrar, navegador, ok, pagina, falla, resultado } from "./comun.mjs";

const sql = (q) => execFileSync("psql", ["-h", process.env.PGHOST ?? "127.0.0.1", "-U", process.env.PGUSER ?? "postgres", "-d", "gymos_pruebas", "-Atc", q], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "postgres" }, encoding: "utf8" }).trim();
const G0 = "(select id from public.gimnasios where slug = 'demo')";
const DUENA = `(select e.id from public.equipo e join auth.users u on u.id = e.usuario_id where u.email = 'duena@ejemplo.invalid' and e.gimnasio_id = ${G0})`;
sql(`insert into public.funciones_nuevas_gimnasio (gimnasio_id, clave, activa, prendida_en, cambiada_en) select id, 'resultado_2', true, now(), now() from public.gimnasios where slug = 'demo' on conflict (gimnasio_id, clave) do update set activa = true`);
sql(`delete from public.gastos_fijos_cambios where gimnasio_id = ${G0}`);
sql(`insert into public.gastos_fijos (gimnasio_id, categoria, detalle, monto, desde, creado_por) select ${G0}, 'servicios', 'Internet e2e', 5000, date_trunc('month', now())::date, ${DUENA}`);

const G = GIMNASIO();
const b = await navegador();
try {
  const p = await pagina(b, COMPU, { conLateral: true });
  await entrar(p, "duena@ejemplo.invalid");
  await p.goto(`${G}/panel/tareas`);
  await p.locator("[data-cambios-gastos-fijos]").waitFor({ timeout: 60000 });
  chequear(/Internet e2e/.test(await p.locator("[data-cambio-gasto=nuevo]").first().innerText()), "Para hacer hoy avisa del gasto fijo nuevo", "no avisa del gasto fijo");
  await p.locator("[data-visto-gasto]").first().click();
  await p.waitForTimeout(1500);
  await p.reload();
  chequear(Number(sql(`select count(*) from public.gastos_fijos_cambios where gimnasio_id = ${G0} and visto_en is null and detalle = 'Internet e2e'`)) === 0, "«Entendido» lo deja visto en la base", "no quedó visto");
  await p.goto(`${G}/panel/resultado`);
  // Etapa 21: el panel «Morosidad» del Resultado clásico no existe en el diseño 2 (la plata que deben se ve en Inicio y en el chip «Deben» de Socios; anotado en el LOG).
  await p.getByText("Te quedó").first().waitFor({ timeout: 60000 });
  ok("Resultado abre con Entró / Salió / Te quedó");
  await p.locator("[data-todos-anios]").waitFor({ timeout: 20000 });
  chequear((await p.locator("[data-anio]").count()) >= 1, "Todos los años lista al menos un año", "Todos los años vacío");
  const r = await p.evaluate(async () => { const x = await fetch("/panel/resultado/exportar-xlsx"); return { ok: x.ok, ct: x.headers.get("content-type"), b: Array.from(new Uint8Array(await x.arrayBuffer())) }; });
  chequear(r.ok && /spreadsheetml/.test(r.ct), "el .xlsx se descarga con su tipo", `xlsx falló ${r.ct}`);
  const z = unzipSync(Uint8Array.from(r.b));
  const wb = strFromU8(z["xl/workbook.xml"]);
  const hojas = [...wb.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1]);
  chequear(hojas[0] === "Resumen" && hojas.length >= 2 && /^\d{4}-\d{2}$/.test(hojas[1]), `una hoja de resumen y una por mes (${hojas.length} hojas)`, `hojas raras: ${hojas.join(",")}`);
  await p.context().close();
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
}
resultado();
