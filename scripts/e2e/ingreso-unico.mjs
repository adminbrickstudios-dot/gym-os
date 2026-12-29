// Etapa 23 · 2 · Un solo ingreso, en el celular: mail nuevo, contraseña mala, ficha ya cargada, cuenta de otro gimnasio, altas apagadas
// y el alta en dos pasos. Nadie se queda sin un botón para seguir. (Google se prueba en vd-22.)
import { execSync } from "node:child_process";
import pg from "pg";
import { CELU, GIMNASIO, chequear, COMPU, entrar, llaveCrearCuenta, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() }); await db.connect();
const [{ id: gid }] = (await db.query(`select id from public.gimnasios where slug = 'demo'`)).rows;
const s = String(Date.now() % 1000000).padStart(6, "0");
const DNI = `31${s}`, TEL = `+54900031${s.slice(1)}`;
await db.query(`update public.landing_gimnasio set publicada = true where gimnasio_id = $1`, [gid]);
await db.query(`insert into public.socios (gimnasio_id, nombre, apellido, dni, telefono, email) values ($1,'Ficha',$2,$3,$4,$5)`, [gid, `Cargada${s}`, DNI, TEL, `ficha${s}@ejemplo.invalid`]);
const b = await navegador();

async function entrarCon(p, quien, clave) {
  await p.goto(`${G}/ingresar`);
  await p.fill("input[name=email]", quien);
  await p.fill("input[name=contrasena]", clave);
  await p.click("button[type=submit]");
}
const ve = async (p, selector, que) => chequear(await p.locator(selector).first().waitFor({ timeout: 30000 }).then(() => true, () => false), que, `no se ve: ${que}`);

try {
  // 1. Mail nuevo: lo dice y deja crear la cuenta con el mail puesto; el alta va en dos pasos.
  const n = await pagina(b, CELU, { conPasos: true });
  const mail = `nueva${s}@ejemplo.invalid`;
  await entrarCon(n, mail, "clave-de-prueba-1");
  await ve(n, "[data-sin-cuenta-aca] [data-crear-cuenta]", "mail nuevo: “Todavía no tenés cuenta”, con Crear mi cuenta");
  await n.locator("[data-sin-cuenta-aca] [data-crear-cuenta]").click();
  await n.waitForURL(/hacete-socio/, { timeout: 30000 });
  chequear(await n.inputValue("input[name=email]") === mail, "llega con el mail puesto", "el mail no viajó");
  chequear(!(await n.locator("input[name=telefono]").isVisible()), "paso 1: nombre, mail y contraseña (el celular todavía no)", "el paso 1 muestra el paso 2");
  await n.context().close();

  // 2. Contraseña mala de una cuenta que existe.
  const m = await pagina(b, CELU);
  await entrarCon(m, "socio@ejemplo.invalid", "mal-mal-mal");
  await ve(m, "[role=alert] [data-olvide]", "contraseña mala: “Contraseña incorrecta” con “Me la olvidé” al lado");
  await m.context().close();

  // 3. Ficha ya cargada: entra con el DNI y le ofrece crear su contraseña; el alta con su DNI y celular la reclama sin duplicar.
  const f = await pagina(b, CELU);
  await entrarCon(f, DNI, "clave-de-prueba-1");
  await ve(f, "[data-reclamar-ficha]", "ficha cargada: ofrece crear la contraseña");
  await f.context().close();

  // 4. Cuenta de otro gimnasio de Pase: con su contraseña pasa a sumarse a este.
  const o = await pagina(b, CELU);
  await entrarCon(o, "box@ejemplo.invalid", "demo-gymos");
  await o.waitForURL(/hacete-socio/, { timeout: 60000 });
  await ve(o, "[data-ya-con-cuenta]", "cuenta de otro gimnasio: sigue con la misma, sin crear otra");
  await o.context().close();

  // 5. Altas apagadas por el gimnasio: se lo dice, sin “Crear mi cuenta” y con el WhatsApp si lo tiene cargado.
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await llaveCrearCuenta(d, false);
  try {
    const c = await pagina(b, CELU);
    await entrarCon(c, `cerrada${s}@ejemplo.invalid`, "clave-de-prueba-1");
    await ve(c, "[data-sin-cuenta-aca]", "altas apagadas: lo dice");
    chequear(await c.locator("[data-crear-cuenta]").count() === 0, "altas apagadas: no ofrece crear la cuenta", "ofrece crear la cuenta con las altas apagadas");
    const conWa = await c.locator("[data-sin-cuenta-aca] [data-whatsapp-gimnasio]").count();
    chequear(conWa === 1, "altas apagadas: botón de WhatsApp del gimnasio", "sin botón para seguir con las altas apagadas");
    await c.context().close();
  } finally {
    await llaveCrearCuenta(d, true);
  }
} finally {
  await b.close();
  await db.end();
}
resultado();
