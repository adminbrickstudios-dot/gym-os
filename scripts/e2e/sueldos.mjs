#!/usr/bin/env node
// Vuelta grande · ítem 12 · Sueldos del equipo. Dueña en la compu: suma a la recepcionista (no es profe), le pone "fijo por mes", le da un
// adelanto y el "Falta" lo descuenta (la cuenta la hace la base); guarda su teléfono. En el celular, la pantalla sin desbordes.
// Deja todo como estaba: el adelanto anulado (la fila queda), la regla de prueba sacada y el contacto vacío.
//   node scripts/e2e/sueldos.mjs   (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { CELU, COMPU, GIMNASIO, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: execSync("scripts/db/local.sh url").toString().trim() });
await db.connect();
const [{ id: gim }] = (await db.query(`select id from public.gimnasios where slug = 'demo'`)).rows;
const [rita] = (await db.query(`select e.id, e.nombre from public.equipo e join auth.users u on u.id = e.usuario_id
                                where e.gimnasio_id = $1 and u.email = 'recepcion@ejemplo.invalid'`, [gim])).rows;
const reglasAntes = (await db.query(`select count(*)::int n from public.reglas_pago_profe where profe_id = $1`, [rita.id])).rows[0].n;
const b = await navegador();
try {
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/profes`);
  const tarjeta = d.locator(`[data-persona="${rita.id}"]`);
  if (reglasAntes === 0) {
    await d.locator("[data-sumar-persona] select").waitFor({ timeout: 60000 });
    await d.locator("[data-sumar-persona] select").selectOption(rita.id);
  }
  await tarjeta.waitFor({ timeout: 60000 });
  ok("se suma a alguien del equipo que no es profe");
  await tarjeta.locator("[data-abrir-regla]").click();
  await tarjeta.locator('[data-form-regla] select[name="modo"]').selectOption("fijo");
  await tarjeta.locator('[data-form-regla] input[name="monto"]').fill("100000");
  await tarjeta.locator("[data-form-regla] button[type=submit]").click();
  await tarjeta.locator("[data-regla]").filter({ hasText: "fijo por mes" }).waitFor({ timeout: 30000 });
  ok("regla “fijo por mes” guardada");
  await tarjeta.locator("[data-abrir-adelanto]").click();
  await tarjeta.locator('[data-panel-adelanto] input[name="monto"]').fill("30000");
  await tarjeta.locator('[data-panel-adelanto] select[name="medio"]').selectOption("transferencia");
  await tarjeta.locator('[data-panel-adelanto] input[name="nota"]').fill("Adelanto de prueba e2e");
  await tarjeta.locator("[data-panel-adelanto] button[type=submit]").click();
  await tarjeta.locator("[data-adelantos]").waitFor({ timeout: 30000 });
  const falta = await tarjeta.locator('[data-dato="pendiente"]').innerText();
  chequear(falta.includes("70.000"), "el adelanto se descuenta: falta $70.000", `falta: ${falta}`);
  await tarjeta.locator("[data-abrir-datos]").click();
  await tarjeta.locator('[data-panel-datos] input[name="telefono"]').fill("+54 9 000 555-1234");
  await tarjeta.locator("[data-panel-datos] button[type=submit]").click();
  await tarjeta.getByText("Datos guardados.").waitFor({ timeout: 30000 });
  const [{ telefono }] = (await db.query(`select telefono from public.equipo where id = $1`, [rita.id])).rows;
  chequear(telefono === "+5490005551234", "contacto guardado (normalizado por la base)", `teléfono: ${telefono}`);
  const mes = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date()).slice(0, 7);
  const csv = await (await d.request.get(`${G}/panel/profes/exportar?mes=${mes}`)).text();
  chequear(csv.includes(rita.nombre) && csv.includes("70000,00"), "Exportar el mes: CSV con la persona y lo que falta", csv.slice(0, 200));
  const reg = await d.request.get(`${G}/panel/caja/registro/exportar`);
  chequear(reg.ok() && (await reg.text()).startsWith("﻿Cuándo;"), "Caja → Registro: Exportar lo filtrado (CSV)", `estado ${reg.status()}`);
  await capturar(d, "item12-sueldos");

  const c = await pagina(b, CELU);
  await entrar(c, "duena@ejemplo.invalid");
  await c.goto(`${G}/panel/profes`);
  await c.locator(`[data-persona="${rita.id}"]`).waitFor({ timeout: 60000 });
  const w = await c.evaluate(() => document.documentElement.scrollWidth);
  chequear(w <= CELU.width + 1, "celular: sueldos sin desbordes", `se desborda: ${w}px`);
  await capturar(c, "item12-sueldos-celu");
  for (const p of [d, c]) if (p.errores?.length) falla(p.errores.join(" | "));
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
  const [{ id: due }] = (await db.query(`select id from public.equipo where gimnasio_id = $1 and rol = 'dueno' order by creado_en limit 1`, [gim])).rows;
  await db.query(`update public.pagos_profe set anulado_en = now(), anulado_por = $2, anulado_motivo = 'prueba e2e' where profe_id = $1 and tipo = 'adelanto' and anulado_en is null`, [rita.id, due]);
  if (reglasAntes === 0) await db.query(`delete from public.reglas_pago_profe where profe_id = $1`, [rita.id]);
  await db.query(`update public.equipo set telefono = null, email_contacto = null where id = $1`, [rita.id]);
  await db.end();
}
resultado();
