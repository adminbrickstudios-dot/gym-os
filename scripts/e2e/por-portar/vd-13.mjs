#!/usr/bin/env node
// VD-13 · Para hacer hoy: las automáticas se calculan y salen solas al resolverse (cobrar desde la tarea
// saca a esa persona de la lista, con la hoja Cobrar), el checklist de apertura y cierre, las manuales
// que se repiten, prender/apagar una automática, /panel/hoy redirige y el profe no ve la plata.
//   node scripts/e2e/vd-13.mjs     (con scripts/local/levantar.sh corriendo)
import { CELU, COMPU, GIMNASIO, aparece, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado , direccionDeSiempre } from "../comun.mjs";

const G = GIMNASIO();
const s5 = Date.now().toString().slice(-5);
const b = await navegador();
const lista = (p) => p.locator('[data-automatica="vencen_hoy"] [data-automatica-socio]');
try {
  const d = await pagina(b, COMPU);
  d.setDefaultNavigationTimeout(120000);
  await entrar(d, "duena@ejemplo.invalid");

  // ── 1 · La pantalla de siempre, ahora "Para hacer hoy"; /panel/hoy lleva ahí ──
  // Ítem 1 (29/11): con Pase 2.0, /panel/hoy es la lista única y las tareas automáticas viven en la pestaña "Tareas" (/panel/tareas).
  await d.goto(`${G}/panel/tareas`);
  await d.locator("h1", { hasText: /Tareas|Para hacer hoy/ }).waitFor({ timeout: 60000 });
  chequear(new URL(direccionDeSiempre(d.url())).pathname === "/panel/tareas", "Tareas: la pantalla de siempre de Para hacer hoy, ahora su pestaña", `quedó en ${d.url()}`);
  await d.locator("[data-hoy-automaticas]").waitFor({ timeout: 30000 });
  await capturar(d, "vd13-compu-hoy");

  // ── 2 · Cobrar desde la tarea saca a esa persona de la lista ──
  const filas = lista(d);
  if (!(await aparece(filas, 15000))) {
    falla("no hay nadie que venza hoy en el demo (¿se sembró el caso “Testigo Vence Hoy”?)");
  } else {
    const antes = await filas.count();
    const testigo = filas.filter({ hasText: /Vence Hoy/ });
    // 29/11: si no está el testigo, alguien con UNA sola suscripción activa: otras pruebas le suman planes a los del demo y, con dos,
    // cobrar la cuota de uno no lo saca de "vencen hoy" por el otro (evidencia de la tanda: Agustina Demo, cobrada y cubierta, seguía).
    const { default: pg } = await import("pg"); const { execSync } = await import("node:child_process");
    const dbu = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() }); await dbu.connect();
    const ids = (await dbu.query("select s.id from public.socios s where (select count(*) from public.suscripciones su where su.socio_id = s.id and su.baja_en is null) = 1")).rows.map((x) => x.id);
    await dbu.end();
    let fila = (await testigo.count()) ? testigo.first() : null;
    if (!fila) for (const id of ids) { const f = d.locator(`[data-automatica="vencen_hoy"] [data-automatica-socio="${id}"]`); if (await f.count()) { fila = f.first(); break; } }
    fila ??= filas.first();
    const socioId = await fila.getAttribute("data-automatica-socio");
    const cantidadAntes = Number(await d.locator('[data-automatica="vencen_hoy"]').getAttribute("data-cantidad"));
    chequear(cantidadAntes >= antes, `“Cobrarle a los que vencen hoy” trae su dato (${cantidadAntes}) y a quién`, "la tarjeta no trae cantidad");
    await fila.getByRole("link", { name: /Cobrar/ }).click();
    await d.locator('[data-cobrar][data-estado="listo"]').waitFor({ timeout: 30000 });
    await d.locator("[data-cobrar-linea=cuota]").waitFor({ timeout: 30000 });
    ok("“💵 Cobrar” de la tarea abre la hoja Cobrar con la cuota (VD-5)");
    // 29/11: un medio que se acredita en el acto (débito o crédito); si no hay, transferencia con su comprobante. Antes dependía de cómo
    // dejaba otra prueba la transferencia y, en la tanda, el cobro no sacaba a la persona de la lista.
    let medio = null;
    for (const m of ["debito", "credito", "transferencia"]) if (!medio && await d.locator(`[data-cobrar-medio="${m}"]:not([disabled])`).count()) medio = m;
    if (medio) await d.locator(`[data-cobrar-medio="${medio}"]`).click();
    if (medio === "transferencia" && await d.locator("[data-cobrar-comprobante] input[type=file]").count()) {
      await d.locator("[data-cobrar-comprobante] input[type=file]").setInputFiles({ name: "comprobante.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") });
      await d.locator("[data-cobrar-archivo]").waitFor({ timeout: 10000 }).catch(() => {});
    }
    await d.locator("[data-cobrar-confirmar]").click();
    await d.locator("[data-cobrar-volver]").waitFor({ timeout: 30000 });
    await d.locator("[data-cobrar-volver]").click();
    await d.locator(`[data-automatica-socio="${socioId}"]`).waitFor({ state: "detached", timeout: 30000 }).then(
      () => ok("cobró: esa persona salió sola de “vencen hoy”"),
      async () => {
        // 29/11: si vuelve a pasar en la tanda, que quede la evidencia: quién era, su cobertura y su último pago (estado y medio).
        const { default: pg } = await import("pg"); const { execSync } = await import("node:child_process");
        const db = new pg.Client({ connectionString: process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim() }); await db.connect();
        const { rows } = await db.query(`select s.nombre || ' ' || s.apellido quien, s.cubierto_hasta, (select row_to_json(x) from (select p.estado, p.medio, p.monto, p.creado_en from public.pagos p join public.ventas v on v.id = p.venta_id where v.socio_id = s.id order by p.creado_en desc limit 1) x) ultimo_pago from public.socios s where s.id = $1`, [socioId]).catch((e) => ({ rows: [{ error: e.message }] }));
        await db.end();
        falla(`después de cobrar, la persona sigue en la lista (${medio ?? "sin medio elegido"}) · ${JSON.stringify(rows[0])}`);
      });
  }

  // ── 3 · El checklist: la dueña lo arma, la recepción lo tilda ──
  const item = `Prender los aires ${s5}`;
  const nuevo = d.locator("[data-checklist-nuevo]");
  await nuevo.locator("input").fill(item);
  await nuevo.locator('button[type="submit"]').click();
  await d.locator("[data-checklist-item]", { hasText: item }).waitFor({ timeout: 30000 });
  ok("la dueña suma “Prender los aires” al checklist de apertura");

  // ── 4 · Una manual que se repite: al tildarla nace la siguiente ──
  const que = `Limpiar espejos ${s5}`;
  await d.getByRole("button", { name: /Nueva tarea/ }).click();
  const form = d.locator("[data-nueva-tarea]");
  await form.locator("input").first().fill(que);
  await form.locator("select[data-repite]").selectOption("semanal");
  const ana = await form.locator("select").first().locator("option", { hasText: "Ana" }).first().getAttribute("value");
  await form.locator("select").first().selectOption(ana);
  await form.locator('button[type="submit"]').click();
  await form.getByText("Tarea anotada").waitFor({ timeout: 30000 });
  ok("tarea manual “todas las semanas” anotada para Ana");

  // ── 5 · Prender/apagar una automática ──
  const cfg = d.locator('[data-config-auto="cumpleanos"]');
  await d.locator("[data-config-automaticas] summary").click();
  await cfg.waitFor({ timeout: 30000 });
  const estaba = await cfg.locator("[data-config-activa]").isChecked();
  await cfg.locator("[data-config-activa]").setChecked(!estaba);
  await cfg.getByRole("button", { name: /Guardar/ }).click();
  await cfg.getByText("Guardado.").waitFor({ timeout: 30000 });
  await d.reload();
  chequear(await d.locator('[data-automatica="cumpleanos"]').count() === 0 || !estaba, "apagada una automática, deja de aparecer", "la automática apagada sigue en la lista");
  await d.locator("[data-config-automaticas] summary").click();
  const cfg2 = d.locator('[data-config-auto="cumpleanos"]');
  await cfg2.locator("[data-config-activa]").setChecked(estaba);
  await cfg2.getByRole("button", { name: /Guardar/ }).click();
  await cfg2.getByText("Guardado.").waitFor({ timeout: 30000 });
  ok("la configuración vuelve a como estaba");

  // ── 6 · La recepción, en el celular: checklist y tarea repetida, sin desbordes ──
  const r = await pagina(b, CELU);
  r.setDefaultNavigationTimeout(120000);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/tareas`);
  await r.locator("h1", { hasText: /Tareas|Para hacer hoy/ }).waitFor({ timeout: 60000 });
  const fi = r.locator("[data-checklist-item]", { hasText: item });
  chequear(await aparece(fi, 30000), "la recepción ve el checklist que armó la dueña", "la recepción no ve el ítem");
  await fi.getByRole("button", { name: /Marcar hecho/ }).click();
  await r.locator('[data-checklist-item="hecho"]', { hasText: item }).waitFor({ timeout: 30000 });
  ok("la recepción tilda “Prender los aires” desde el celular");
  const tarea = r.locator("[data-tarea]", { hasText: que });
  await tarea.getByRole("button", { name: /Marcar hecha/ }).click();
  await r.locator('[data-tarea="hecha"]', { hasText: que }).waitFor({ timeout: 30000 });
  const ancho = await r.evaluate(() => document.documentElement.scrollWidth);
  chequear(ancho <= CELU.width + 1, "celular 390 px sin desbordes", `se desborda: ${ancho}px`);
  chequear(await r.locator('[data-config-automaticas]').count() === 0, "la recepción no ve la configuración de las automáticas", "la recepción ve la configuración");
  chequear(!/\$\s?\d/.test(await r.locator("[data-hoy-automaticas]").innerText()), "las tarjetas de la recepción no muestran plata", "hay plata en las tarjetas");
  await capturar(r, "vd13-celu-hoy", true);

  await d.goto(`${G}/panel/tareas?todas=1`);
  const filasQue = d.locator("[data-tarea]", { hasText: que });
  await filasQue.first().waitFor({ timeout: 30000 });
  chequear(await filasQue.count() === 2 && await d.locator('[data-tarea="hecha"]', { hasText: que }).count() === 1, "al tildar la semanal nació la siguiente (una hecha y una pendiente)", `hay ${await filasQue.count()} filas`);

  // ── 7 · El profe no ve las automáticas ──
  const pf = await pagina(b, COMPU);
  await entrar(pf, "profe@ejemplo.invalid");
  await pf.goto(`${G}/panel/tareas`);
  await pf.locator("h1", { hasText: /Tareas|Para hacer hoy/ }).waitFor({ timeout: 60000 }).catch(() => {});
  chequear(await pf.locator("[data-hoy-automaticas], [data-checklist]").count() === 0, "el profe no ve las automáticas ni el checklist", "el profe ve las automáticas");

  for (const p of [d, r, pf]) if (p.errores.length) falla(p.errores.join(" | "));
} catch (e) {
  falla(`se cortó: ${process.env.E2E_DEPURAR ? e.message : e.message.split("\n")[0]}`);
}
await b.close();
resultado();
