#!/usr/bin/env node
// Vuelta 3 (8/12) · lo que le faltaba frente a la competencia, con sesión real (llaves prendidas en el demo):
//  1) Riesgo de baja: puntaje + motivo + acción al lado, en Retención y en la ficha.
//  2) Primer mes: días 1, 7, 14 y 30 en Para hacer hoy, con el WhatsApp ya escrito; "Hecho" lo saca.
//  3) Wellhub/TotalPass en la Entrada: cuenta como visita y NO toca cobros, ventas ni caja.
//  4) Las 5 mejoras: campos del alta, "Cambiar solo esta" clase, Interesados con orden y exportar, notas, orden guardado.
//  5) El profe no ve nada de esto; en el celular sin desbordes.
//   node scripts/e2e/vuelta3.mjs     (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { CELU, COMPU, GIMNASIO, PLATAFORMA, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado, abrirMasEntrada } from "./comun.mjs";
process.on("unhandledRejection", (e) => { console.log(`✗ se cortó (sin atrapar): ${String(e?.message ?? e).split("\n").slice(0, 3).join(" | ")}`); process.exit(1); });

const G = GIMNASIO();
const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() }); await db.connect();
const q = async (sql, p) => (await db.query(sql, p)).rows;
const [{ id: gid }] = await q(`select id from public.gimnasios where slug = 'demo'`);
const b = await navegador();
const s5 = Date.now().toString().slice(-5);

try {
  // ── Preparación: 4 socios cuyo primer día fue hace 1, 7, 14 y 30 días ──
  // Las suscripciones no se editan: se crean 4 socios de prueba (teléfono 000, mail ejemplo.invalid) con su primer día en el pasado.
  const [{ id: plan }] = await q(`select id from public.planes where gimnasio_id = $1 and tipo = 'membresia' and activo order by creado_en limit 1`, [gid]).catch(async () => await q(`select id from public.planes where gimnasio_id = $1 limit 1`, [gid]));
  const dias = [1, 7, 14, 30];
  const nuevos = [];
  for (const dia of dias) {
    const [{ id }] = await q(`insert into public.socios (gimnasio_id, nombre, apellido, telefono) values ($1, $2, $3, $4) returning id`, [gid, `Mes${dia}x${s5}`, "Ficticio", `+5490000${String(dia).padStart(2, "0")}${s5.slice(-4)}`]);
    await q(`insert into public.suscripciones (gimnasio_id, socio_id, plan_id, inicio) values ($1, $2, $3, now() - make_interval(days => $4))`, [gid, id, plan, dia]);
    nuevos.push({ id });
  }
  ok("se armaron 4 socios nuevos con su primer día hace 1, 7, 14 y 30 días");

  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");

  // ── 2 · Primer mes ──
  await d.goto(`${G}/panel/tareas`);
  await d.locator("[data-primer-mes-hoy]").waitFor({ timeout: 60000 });
  const diasVistos = await d.locator("[data-paso-primer-mes]").evaluateAll((l) => l.map((x) => x.getAttribute("data-paso-primer-mes")));
  chequear([1, 7, 14, 30].every((x) => diasVistos.includes(String(x))), "Para hacer hoy muestra los días 1, 7, 14 y 30", `días: ${diasVistos}`);
  const textos = [];
  // Solo los 4 de esta prueba (el demo puede tener otros socios en su primer mes, algunos sin teléfono).
  for (const p of await d.locator("[data-paso-primer-mes]").filter({ hasText: s5 }).all()) {
    const href = await p.locator('a:has-text("Escribirle")').getAttribute("href");
    textos.push(new URL(href).searchParams.get("text"));
  }
  chequear(textos.length >= 4 && textos.every((t) => t && !/\{/.test(t)), "cada paso trae el WhatsApp ya escrito", textos.join(" || "));
  chequear(await d.locator('[data-paso-primer-mes="30"] button:has-text("Cobrar"), [data-paso-primer-mes="30"] a:has-text("Cobrar")').filter({ hasText: "Cobrar" }).count() >= 1, "el día 30 trae Cobrar", "el día 30 no trae Cobrar");
  const mio1 = () => d.locator('[data-paso-primer-mes="1"]').filter({ hasText: s5 });
  await mio1().locator('button:has-text("Hecho")').first().click();
  await mio1().first().waitFor({ state: "detached", timeout: 30000 });
  ok("“Hecho” saca el paso de la lista");
  await d.reload();
  await d.locator("[data-primer-mes-hoy]").waitFor({ timeout: 60000 });
  chequear(await mio1().count() === 0, "y no vuelve al recargar", "el día 1 volvió");
  await capturar(d, "v3-primer-mes");
  await d.goto(`${G}/panel`);
  chequear(await aparece(d.locator('[data-hacer="primer_mes"]'), 30000), "Inicio lo cuenta en Para hacer hoy", "Inicio no lo muestra");

  // ── 1 · Riesgo de baja ──
  await d.goto(`${G}/panel/retencion`);
  await d.getByText(/Riesgo (alto|medio)/).first().waitFor({ timeout: 60000 });
  const fila = d.locator("li, article, tr").filter({ hasText: /puntaje \d+/ }).first();
  chequear(await fila.count() === 1, "Retención: el riesgo trae su puntaje y el motivo", "ningún riesgo con puntaje");
  chequear(await fila.locator('a[href*="wa.me"]').count() >= 1, "Retención: la acción (WhatsApp ya escrito) al lado", "sin WhatsApp al lado del riesgo");
  const hrefSocio = await fila.locator('a[href^="/panel/socios/"]').first().getAttribute("href");
  await capturar(d, "v3-retencion");
  await d.goto(`${G}${hrefSocio}`);
  await d.getByText(/de irse/).first().waitFor({ timeout: 60000 });
  chequear(/puntaje \d+/.test(await d.locator("main").innerText()), "la ficha muestra el puntaje y el motivo", "la ficha no muestra el puntaje");
  chequear(await d.locator("[data-riesgo-whatsapp]").count() >= 1, "la ficha trae la acción al lado", "la ficha no trae el WhatsApp");
  await capturar(d, "v3-ficha-riesgo");

  // ── 3 · Wellhub / TotalPass ──
  const dniPrueba = `9${s5}${s5.slice(-2)}`.slice(0, 8);
  await q(`update public.socios set dni = $2 where id = $1`, [nuevos[1].id, dniPrueba]);
  const socio = { dni: dniPrueba };
  const plata = async () => (await q(`select (select count(*) from public.ventas where gimnasio_id = $1) v, (select count(*) from public.coberturas where gimnasio_id = $1) c,
       (select count(*) from public.turnos_caja where gimnasio_id = $1) t, (select count(*) from public.movimientos_caja where gimnasio_id = $1) m`, [gid]))[0];
  const antes = await plata();
  const visitasAntes = Number((await q(`select count(*) n from public.ingresos where gimnasio_id = $1 and motivo = 'pase_externo'`, [gid]))[0].n);
  await d.goto(`${G}/panel/entrada`);
  await abrirMasEntrada(d);   // Etapa 21: el Pase externo vive en la hoja «Más de Entrada»
  const pase = d.locator("[data-pase-externo]");
  await pase.waitFor({ timeout: 60000 });
  await pase.locator("summary").click();
  const cod = `WH${s5}`;
  await pase.locator('input[name="codigo"]').fill(cod);
  await pase.locator('button[type="submit"]').click();
  await pase.locator('input[name="socio"]').waitFor({ timeout: 30000 });
  ok("un código nuevo pide de qué socio es");
  await pase.locator('input[name="socio"]').fill(String(socio.dni));
  await pase.locator('button[type="submit"]').click();
  await pase.locator("[data-pase-listo]").waitFor({ timeout: 30000 });
  chequear(/Wellhub/.test(await pase.locator("[data-pase-listo]").innerText()), "“Entra por Wellhub” queda anotado", "no dice Wellhub");
  const visitasDesp = Number((await q(`select count(*) n from public.ingresos where gimnasio_id = $1 and motivo = 'pase_externo'`, [gid]))[0].n);
  chequear(visitasDesp === visitasAntes + 1, "cuenta como una visita", `visitas ${visitasAntes} → ${visitasDesp}`);
  await pase.locator('input[name="codigo"]').fill(cod);
  await pase.locator('button[type="submit"]').click();
  await d.waitForTimeout(1500);
  const visitas2 = Number((await q(`select count(*) n from public.ingresos where gimnasio_id = $1 and motivo = 'pase_externo'`, [gid]))[0].n);
  chequear(visitas2 === visitasDesp, "el mismo código el mismo día no suma otra visita", `visitas ${visitasDesp} → ${visitas2}`);
  const desp = await plata();
  chequear(JSON.stringify(antes) === JSON.stringify(desp), "NO toca ventas, coberturas, turnos ni movimientos de caja", `antes ${JSON.stringify(antes)} después ${JSON.stringify(desp)}`);
  await capturar(d, "v3-wellhub");

  // ── 4a · Campos del alta ──
  await q(`insert into public.reglamentos (gimnasio_id, version, texto) select $1, 1, 'Reglamento de prueba del gimnasio demo.' where not exists (select 1 from public.reglamentos where gimnasio_id = $1)`, [gid]);
  await q(`update public.configuracion_gimnasio set altas_online = true where gimnasio_id = $1`, [gid]);
  await q(`update public.landing_gimnasio set publicada = true where gimnasio_id = $1`, [gid]);
  await d.goto(`${G}/panel/pagina`);
  const campos = d.locator("[data-campos-alta]");
  await campos.waitFor({ timeout: 60000 });
  const dni = campos.getByRole("switch", { name: /^DNI/ });
  await dni.uncheck({ force: true });
  await d.waitForTimeout(1500);
  const guardado = (await q(`select pide_dni from public.configuracion_alta where gimnasio_id = $1`, [gid]))[0];
  chequear(guardado && guardado.pide_dni === false, "apagar el DNI se guarda", `guardado: ${JSON.stringify(guardado)}`);
  const v = await pagina(b, CELU);
  await v.goto(`${PLATAFORMA}/g/demo/hacete-socio`);
  await v.locator('input[name="nombre"]').waitFor({ timeout: 60000 });
  chequear(await v.locator('input[name="dni"]').count() === 0, "el alta online ya no pide el DNI", "el alta sigue pidiendo el DNI");
  await d.reload();
  await campos.waitFor({ timeout: 60000 });
  await campos.getByRole("switch", { name: /^DNI/ }).check({ force: true });
  await d.waitForTimeout(1500);
  await v.reload();
  await v.locator('input[name="nombre"]').waitFor({ timeout: 60000 });
  chequear(await v.locator('input[name="dni"]').count() === 1, "prendido de nuevo, el alta vuelve a pedirlo", "no volvió a pedir el DNI");

  // ── 4b · Cambiar solo esta + notas ──
  const [clase] = await q(`select id, inicio, fin from public.clases where gimnasio_id = $1 and inicio > now() + interval '1 hour' and cancelada_en is null order by inicio limit 1`, [gid]).catch(() => []);
  if (!clase) falla("no hay una clase futura en el demo para probar “Cambiar solo esta”");
  else {
    await d.goto(`${G}/panel/clases/${clase.id}`);
    const cam = d.locator("[data-cambiar-clase]");
    await cam.waitFor({ timeout: 60000 });
    await cam.locator("summary").click();
    const min = Number(await cam.locator('input[name="minutos"]').inputValue());
    await cam.locator('input[name="minutos"]').fill(String(min + 5));
    const [{ n: serieAntes }] = await q(`select count(*)::int n from public.clases where gimnasio_id = $1 and horario_id is not distinct from (select horario_id from public.clases where id = $2) and cancelada_en is null and inicio > now()`, [gid, clase.id]);
    await cam.locator('button[type="submit"]').click();
    await d.waitForURL((u) => /\/panel\/clases\/[0-9a-f-]{36}/.test(u.pathname) && !u.pathname.includes(clase.id), { timeout: 30000 });
    const nuevaId = d.url().match(/clases\/([0-9a-f-]{36})/)[1];
    const [c2] = await q(`select (extract(epoch from (fin - inicio)) / 60)::int m, reemplaza_a from public.clases where id = $1`, [nuevaId]);
    const [vieja] = await q(`select cancelada_en from public.clases where id = $1`, [clase.id]);
    chequear(c2.m === min + 5 && c2.reemplaza_a === clase.id && vieja.cancelada_en, "“Cambiar solo esta” cambia esa clase (la nueva reemplaza a la vieja)", `minutos ${min} → ${c2.m}; reemplaza_a ${c2.reemplaza_a}; vieja cancelada ${vieja.cancelada_en}`);
    const [{ n: serieDesp }] = await q(`select count(*)::int n from public.clases where gimnasio_id = $1 and horario_id is not distinct from (select horario_id from public.clases where id = $2) and cancelada_en is null and inicio > now()`, [gid, nuevaId]);
    chequear(serieDesp === serieAntes, "y la serie sigue igual", `clases de la serie ${serieAntes} → ${serieDesp}`);
    await d.goto(`${G}/panel/clases/${nuevaId}`); // la pantalla a la que redirige la acción se hidrata recién al recargar en esta prueba
    const notas = d.locator('[data-notas="clase"]');
    await notas.locator("summary").click();
    await notas.locator('input[aria-label="Nota nueva"]').fill(`Traer parlante ${s5}`);
    await notas.locator('button:has-text("Guardar")').click();
    await notas.locator("[data-nota]", { hasText: `Traer parlante ${s5}` }).waitFor({ timeout: 30000 });
    ok("una nota del equipo se guarda y se ve");
    await d.reload();
    await d.locator('[data-notas="clase"] summary').click();
    await d.locator("[data-nota]", { hasText: `Traer parlante ${s5}` }).waitFor({ timeout: 30000 });
    ok("y sigue ahí al recargar");
    await d.locator("[data-nota]", { hasText: `Traer parlante ${s5}` }).locator('button:has-text("Sacar")').click();
    await d.locator("[data-nota]", { hasText: `Traer parlante ${s5}` }).waitFor({ state: "detached", timeout: 30000 });
    ok("“Sacar” la quita");
    await capturar(d, "v3-clase");
  }

  // ── 4c · Interesados: orden y exportar ──
  await d.goto(`${G}/panel/socios?vista=interesados`);
  const orden = d.locator('[data-orden="interesados"] select');
  await orden.waitFor({ timeout: 60000 });
  await orden.selectOption("contacto");
  await d.waitForTimeout(1500);
  await d.reload();
  chequear(await d.locator('[data-orden="interesados"] select').inputValue() === "contacto", "el orden elegido queda guardado", "el orden no se guardó");
  const csv = await d.evaluate(async () => { const r = await fetch("/panel/prospectos/exportar"); return { status: r.status, tipo: r.headers.get("content-type") ?? "", texto: await r.text() }; });
  chequear(csv.status === 200 && /csv|spreadsheet|octet|text/.test(csv.tipo), "Exportar baja la planilla", `estado ${csv.status} ${csv.tipo}`);
  chequear(csv.texto.split("\n").length > 1, "con filas", "planilla vacía");

  // ── 4d · Orden guardado en Socios y Retención ──
  await d.goto(`${G}/panel/socios`);
  await d.locator('[data-orden="socios"] select').selectOption("vence");
  await d.waitForTimeout(1500);
  await d.reload();
  chequear(await d.locator('[data-orden="socios"] select').inputValue() === "vence", "Socios: el orden se guarda", "Socios no guardó el orden");
  await d.goto(`${G}/panel/retencion`);
  await d.locator('[data-orden="retencion"] select').selectOption("nombre");
  await d.waitForTimeout(1500);
  await d.reload();
  chequear(await d.locator('[data-orden="retencion"] select').inputValue() === "nombre", "Retención: el orden se guarda", "Retención no guardó el orden");
  await d.locator('[data-orden="retencion"] select').selectOption("urgencia");
  await d.goto(`${G}/panel/socios`);
  await d.locator('[data-orden="socios"] select').selectOption("nombre");
  await d.waitForTimeout(1000);

  // ── 5 · El profe no ve nada; recepción en el celular, sin desbordes ──
  const pr = await pagina(b, COMPU);
  await entrar(pr, "profe@ejemplo.invalid");
  for (const ruta of ["/panel/entrada", "/panel/tareas", "/panel/retencion"]) {
    await pr.goto(`${G}${ruta}`);
    await pr.waitForLoadState("networkidle");
    chequear(await pr.locator("[data-pase-externo], [data-primer-mes-hoy], [data-orden]").count() === 0, `el profe no ve nada nuevo en ${ruta}`, `el profe ve algo nuevo en ${ruta}`);
  }
  const c = await pagina(b, CELU);
  await entrar(c, "recepcion@ejemplo.invalid");
  for (const ruta of ["/panel/tareas", "/panel/entrada", "/panel/retencion", "/panel/socios?vista=interesados"]) {
    await c.goto(`${G}${ruta}`);
    await c.locator("main").first().waitFor({ timeout: 60000 });
    const desborda = await c.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    chequear(desborda <= 0, `celular, recepción: ${ruta} sin desbordes`, `${ruta} desborda ${desborda} px`);
  }
  await capturar(c, "v3-celu");
  for (const p of [d, c, pr]) if (p.errores?.length) falla(p.errores.join(" | "));
} finally {
  await b.close();
  await db.end();
}
resultado();
