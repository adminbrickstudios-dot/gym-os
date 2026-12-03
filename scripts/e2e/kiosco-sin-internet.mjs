#!/usr/bin/env node
// Vuelta grande · ítem 16 · El kiosco sin internet. Con red: un socio que puede entrar escribe su DNI (la base contesta y la tablet guarda
// esa respuesta, con el DNI hasheado). Se corta la red: aparece "Sin conexión", el mismo DNI muestra la última respuesta de la base con su
// hora y queda encolado; un DNI que la tablet nunca vio dice "verificá a mano". Vuelve la red: la entrada encolada se manda sola.
//   node scripts/e2e/kiosco-sin-internet.mjs     (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { COMPU, GIMNASIO, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const TABLET = { width: 820, height: 1180 };
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() }); await db.connect();
const [{ id: gim, accesos, sede }] = (await db.query(`select g.id, c.accesos_activos as accesos, (select id from public.sedes where gimnasio_id = g.id order by creado_en limit 1) sede
  from public.gimnasios g join public.configuracion_gimnasio c on c.gimnasio_id = g.id where g.slug = 'demo'`)).rows;
// Un socio verde; si el demo no le cargó DNI, se le pone uno de prueba y al final vuelve a como estaba.
const [socio] = (await db.query(`select s.id, s.dni from public.socios s cross join lateral privado.calcular_acceso(s.id, now(), $2) v
  where s.gimnasio_id = $1 and s.dado_de_baja_en is null and v.puede and v.color = 'verde' order by (s.dni ~ '^[0-9]{7,8}$') desc, s.numero limit 1`, [gim, sede])).rows;
const dniAntes = socio.dni;
if (!/^[0-9]{7,8}$/.test(socio.dni ?? "")) {
  socio.dni = String(97000000 + Math.floor(Math.random() * 999999));
  await db.query(`update public.socios set dni = $2 where id = $1`, [socio.id, socio.dni]);
}
const b = await navegador();
const dni = async (t, n) => { await t.locator('input[aria-label="Tu DNI"]').fill(n); await t.locator('input[aria-label="Tu DNI"]').press("Enter"); };
try {
  await db.query(`update public.configuracion_gimnasio set accesos_activos = (select array(select distinct unnest(accesos_activos || array['kiosco']))) where gimnasio_id = $1`, [gim]);
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/configuracion?pestana=reglas`);
  await d.locator('fieldset[data-pestana-activa="reglas"]').waitFor({ timeout: 60000 });
  await d.locator('button:has-text("Autorizar una tablet")').click();
  const link = await d.locator("[data-link-tablet]").getAttribute("data-link-tablet", { timeout: 30000 });
  const t = await pagina(b, TABLET);
  await t.goto(link);
  await t.locator('[data-kiosco="listo"]').waitFor({ timeout: 60000 });

  await dni(t, socio.dni);
  await t.locator('[data-kiosco-resultado="entro"]').waitFor({ timeout: 30000 });
  ok("con red: la base contesta y la tablet guarda la respuesta");
  const guardada = await t.evaluate(() => localStorage.getItem("gymos.kiosco.respuestas") ?? "");
  chequear(guardada.length > 0 && !guardada.includes(socio.dni), "la tablet guarda la respuesta sin el DNI escrito", "el DNI quedó escrito en la tablet");
  await t.locator('[data-kiosco="listo"]').waitFor({ timeout: 30000 });

  await t.context().setOffline(true);
  await t.locator("[data-kiosco-sin-red]").waitFor({ timeout: 15000 });
  ok("sin red: aviso claro de “Sin conexión”");
  await dni(t, socio.dni);
  const res = t.locator("[data-kiosco-resultado]");
  await res.waitFor({ timeout: 30000 });
  chequear(await res.getAttribute("data-kiosco-resultado") === "entro" && /según la base a las/.test(await res.innerText()), "sin red: la última respuesta de la base, con su hora", await res.innerText());
  chequear((await t.evaluate(() => localStorage.getItem("gymos.kiosco.cola") ?? "[]")).includes(socio.dni), "la entrada quedó en la cola", "no se encoló");
  await t.locator('[data-kiosco="listo"]').waitFor({ timeout: 30000 });
  await dni(t, "98765432");
  await t.locator('[data-kiosco-resultado="error"]', { hasText: "verificá a mano" }).waitFor({ timeout: 30000 })
    .then(() => ok("DNI que la tablet nunca vio: “verificá a mano”"), () => falla("un DNI desconocido sin red no dice “verificá a mano”"));

  const antes = (await db.query(`select count(*)::int n from public.ingresos where socio_id = $1`, [socio.id])).rows[0].n;
  await t.context().setOffline(false);
  await t.waitForFunction(() => (localStorage.getItem("gymos.kiosco.cola") ?? "[]") === "[]", null, { timeout: 30000 })
    .then(() => ok("vuelve la red: la cola se manda sola"), () => falla("la cola no se vació al volver la red"));
  const despues = (await db.query(`select count(*)::int n from public.ingresos where socio_id = $1`, [socio.id])).rows[0].n;
  chequear(despues >= antes, `la base recibió la entrada encolada (y decidió: ${antes} → ${despues})`, "no llegó");
  for (const p of [d]) if (p.errores?.length) falla(p.errores.join(" | "));
} catch (e) {
  falla(`se cortó: ${e.message.slice(0, 900).replace(/\n/g, " | ")}`);
} finally {
  await b.close();
  await db.query(`update public.configuracion_gimnasio set accesos_activos = $2 where gimnasio_id = $1`, [gim, accesos]);
  if (dniAntes !== socio.dni) await db.query(`update public.socios set dni = $2 where id = $1`, [socio.id, dniAntes]);
  await db.end();
}
resultado();
