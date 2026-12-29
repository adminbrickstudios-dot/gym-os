#!/usr/bin/env node
// Etapa 15 · D · Compara cada imagen aprobada de docs/base/diseno con lo hecho: captura la pantalla con datos del demo a 1366×657 y a 390×844 y arma una sola
// imagen (aprobada | hecho 1366 | hecho 390) en docs/base/diseno/comparado/<nombre>.jpg (calidad 80). Las diferencias se anotan a mano mirando esas imágenes.
//   node scripts/e2e/diseno-comparar.mjs [nombre ...]      (con scripts/local/levantar.sh corriendo; gimnasio demo; DB_PRUEBAS_URL)
import { mkdirSync, readFileSync } from "node:fs";
import pg from "pg";
import sharp from "sharp";
import { GIMNASIO, entrar, navegador, pagina, ponerLlave } from "./comun.mjs";

const G = GIMNASIO();
const DIR = "docs/base/diseno", SALIDA = `${DIR}/comparado`;
mkdirSync(SALIDA, { recursive: true });
const COMPU = { width: 1366, height: 657 }, CELU = { width: 390, height: 844 };
// [imagen aprobada, ruta, rol]. {socio} se reemplaza por un socio del demo.
const ITEMS = [
  ["inicio-nuevo", "/panel", "duena"], ["entrada-nueva", "/panel/entrada", "recepcion"], ["caja-simple", "/panel/caja", "duena"], ["caja-planilla", "/panel/caja/planilla", "duena"],
  ["caja-nueva-v2", "/panel/caja/numeros", "duena"], ["cantina", "/panel/cantina", "duena"], ["clases", "/panel/clases", "duena"], ["interesados", "/panel/prospectos", "duena"],
  ["para-hacer-hoy", "/panel/tareas", "duena"], ["planes", "/panel/planes", "duena"], ["resultado", "/panel/resultado", "duena"], ["rutinas", "/panel/rutinas", "duena"],
  ["socios-ficha", "/panel/socios?socio={socio}", "duena"],
  ["app-socio", "/app", "socio"], ["app-entrenando", "/app/rutina/entrenar", "socio"], ["app-progreso", "/app/resumen", "socio"], ["app-profe", "/panel/clases/mis-clases", "profe"],
  ["kiosco", "TABLET", "duena"], ["pantalla-puerta", "PUERTA", "duena"], ["tv", "TV", "duena"],
];
const soloEstos = process.argv.slice(2);
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL }); await db.connect();
const llaves = {}; for (const k of ["puerta_2", "tv_2", "kiosco_2", "diseno_2", "caja_2", "hoy_2", "socios_2", "cantina", "planes_2", "clases_2", "interesados_2", "rutinas_2", "resultado_2", "app_2"]) llaves[k] = await ponerLlave(k, true);
const gid = (await db.query(`select id from public.gimnasios where es_demo and slug = 'demo' limit 1`)).rows[0].id;
const socio = (await db.query(`select id from public.socios where gimnasio_id = $1 and dado_de_baja_en is null order by numero limit 1`, [gid])).rows[0].id;
// "Con un demo cargado": dos pesos anotados antes (para «antes», la sugerencia y el gráfico) y un objetivo. Se anulan al terminar.
const anotados = (await db.query(`insert into public.registros_ejercicio (gimnasio_id, socio_id, ejercicio_id, momento, peso, repeticiones, anotado_por)
  select s.gimnasio_id, s.id, i.id, now() - (v.dias || ' days')::interval, v.peso, 10, s.usuario_id
    from public.socios s
    cross join lateral (select e.id from public.ejercicios e where e.gimnasio_id = s.gimnasio_id) i
    cross join (values (21, 35), (7, 40)) v(dias, peso)
    where s.gimnasio_id = $1 and s.nombre = 'Testigo' and s.apellido = 'Al Día' and s.usuario_id is not null returning id`, [gid]).catch((e) => { console.log(`sin pesos de muestra: ${e.message}`); return { rows: [] }; })).rows.map((r) => r.id);
const objetivo = (await db.query(`insert into public.objetivos_socio (gimnasio_id, socio_id, tipo, meta)
  select gimnasio_id, id, 'asistencia', 3 from public.socios where gimnasio_id = $1 and nombre = 'Testigo' and apellido = 'Al Día' returning id`, [gid])).rows[0]?.id;
const b = await navegador();
const sesiones = {};
// La comparación mira el diseño como lo ve la gente: con sus mayúsculas y «Más de Entrada» cerrado.
const COMO_SE_VE = { conMayusculas: true, conMasDeEntrada: false };
async function sesion(rol, vp) {
  const k = `${rol}|${vp.width}`;
  if (!sesiones[k]) { const p = await pagina(b, vp, COMO_SE_VE); await entrar(p, `${rol}@ejemplo.invalid`); sesiones[k] = p; }
  return sesiones[k];
}
async function capturar(rol, ruta, vp, esperar) {
  const p = await sesion(rol, vp);
  await p.goto(`${G}${ruta}`, { timeout: 120000, waitUntil: "load" });
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.waitForFunction(() => document.body.innerText.trim().length > 40 && !document.querySelector(".esqueleto, [aria-busy='true']"), null, { timeout: 20000 }).catch(() => {});
  if (esperar) await esperar(p);
  if (rol === "socio") {
    // La bienvenida del primer día tapa la pantalla: se saltea, como haría el socio.
    const saltear = p.locator("[data-bienvenida-saltear]");
    if (await saltear.count()) { await saltear.first().click(); await p.locator("[data-bienvenida]").waitFor({ state: "detached", timeout: 20000 }).catch(() => {}); }
  }
  await p.waitForTimeout(600);
  return p.screenshot({ type: "png" });
}
// Pantallas que necesitan un dispositivo: se vinculan por el panel, como en sus e2e.
async function conDispositivo(tipo, vp) {
  const d = await sesion("duena", COMPU);
  const p = await pagina(b, vp, COMO_SE_VE);
  if (tipo === "TABLET") {
    await d.goto(`${G}/panel/configuracion?pestana=reglas`); await d.locator('fieldset[data-pestana-activa="reglas"]').waitFor({ timeout: 60000 });
    await d.locator('button:has-text("Autorizar una tablet")').click();
    await p.goto(await d.locator("[data-link-tablet]").getAttribute("data-link-tablet", { timeout: 30000 }));
    await p.locator('[data-kiosco="listo"]').waitFor({ timeout: 60000 });
  } else if (tipo === "TV") {
    await d.goto(`${G}/panel/clases/tv`); await d.locator("[data-nueva-tv] input").first().fill("Sala de comparación"); await d.locator("[data-nueva-tv] button[type=submit]").click();
    await p.goto(await d.locator("[data-link-tv] code").getAttribute("data-link", { timeout: 30000 }), { waitUntil: "load" });
    await p.locator('[data-tv="lista"]').waitFor({ timeout: 40000 });
  } else {
    await p.goto(`${G}/puerta/pantalla`, { waitUntil: "load" }); await p.locator("[data-puerta-codigo]").waitFor({ timeout: 30000 });
    const codigo = (await p.locator("[data-puerta-codigo]").innerText()).trim();
    const r = await sesion("recepcion", COMPU);
    await r.goto(`${G}/panel/entrada/pantalla`); await r.locator("[data-vincular-pantalla]").waitFor({ timeout: 30000 });
    await r.getByLabel("Código").fill(codigo); await r.locator("[data-vincular]").click(); await r.getByText("Listo: la pantalla ya está vinculada.").waitFor({ timeout: 30000 });
    const sede = await r.locator("[data-vincular-pantalla] select").inputValue();
    await db.query(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, color, motivo, texto) values ($1,$2,$3, now(), 'recepcion','entro','verde','ok','ok')`, [gid, sede, socio]);
    await p.locator("[data-puerta-pantalla][data-estado=pasa]").waitFor({ timeout: 15000 });
  }
  await p.waitForTimeout(500);
  const png = await p.screenshot({ type: "png" }); await p.context().close(); return png;
}
const rotulo = (txt, w) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="30"><rect width="${w}" height="30" fill="#000" fill-opacity=".7"/><text x="10" y="21" font-family="sans-serif" font-size="16" fill="#fff">${txt}</text></svg>`);
const hecho = [];
try {
  for (const [nombre, ruta0, rol] of ITEMS) {
    if (soloEstos.length && !soloEstos.includes(nombre)) continue;
    try {
      const ruta = ruta0.replace("{socio}", socio);
      const disp = ["TABLET", "PUERTA", "TV"].includes(ruta0);
      const a = await sharp(`${DIR}/${nombre}.png`).resize({ height: 657 }).png().toBuffer();
      const g = disp ? await conDispositivo(ruta0, COMPU) : await capturar(rol, ruta, COMPU);
      const c = disp ? await conDispositivo(ruta0, CELU) : await capturar(rol, ruta, CELU);
      const cc = await sharp(c).resize({ height: 657 }).png().toBuffer();
      const [ma, mg, mc] = [await sharp(a).metadata(), await sharp(g).metadata(), await sharp(cc).metadata()];
      const total = ma.width + mg.width + mc.width + 40;
      const base = sharp({ create: { width: total, height: 657 + 30, channels: 3, background: "#888" } });
      let x = 0; const capas = [];
      for (const [buf, w, t] of [[a, ma.width, "APROBADA"], [g, mg.width, "HECHO 1366×657"], [cc, mc.width, "HECHO 390×844"]]) { capas.push({ input: rotulo(t, w), left: x, top: 0 }, { input: buf, left: x, top: 30 }); x += w + 20; }
      await base.composite(capas).jpeg({ quality: 80 }).toFile(`${SALIDA}/${nombre}.jpg`);
      hecho.push(nombre); console.log(`✓ ${nombre}`);
    } catch (e) { console.log(`✗ ${nombre}: ${e.message.split("\n")[0]}`); }
  }
} finally {
  await db.query(`update public.registros_ejercicio set anulado_en = now() where id = any($1)`, [anotados]).catch(() => {});
  if (objetivo) await db.query(`update public.objetivos_socio set quitado_en = now() where id = $1`, [objetivo]).catch(() => {});
  await db.query(`update public.ingresos set anulado_en = now(), anulado_motivo = 'comparación de diseño' where socio_id = $1 and anulado_en is null and momento > now() - interval '1 hour'`, [socio]).catch(() => {});
  await db.query(`update public.pantallas_tv set revocada_en = now() where gimnasio_id = $1 and revocada_en is null`, [gid]).catch(() => {});
  await db.query(`delete from public.pantallas_puerta where gimnasio_id = $1`, [gid]).catch(() => {});
  await b.close(); await db.end(); for (const k of Object.keys(llaves)) await ponerLlave(k, llaves[k]);
}
console.log(`\n${hecho.length} imágenes en ${SALIDA}`);
void readFileSync;
