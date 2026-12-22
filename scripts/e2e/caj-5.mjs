#!/usr/bin/env node
// CAJ-5 · Caja olvidada: la recepción abre la caja y "pasa la noche" (la prueba
// corre la apertura un día para atrás en la base local); al otro día Inicio le
// avisa, la Caja dice que quedó abierta, y no puede abrir otra hasta cerrarla.
// La dueña también lo ve.
//   npm run e2e:caj-5            (con scripts/local/levantar.sh corriendo)
import { execSync } from "node:child_process";
import pg from "pg";
import { COMPU, GIMNASIO, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado , abrirHojaCaja, cerrarHoja, abrirMasInicio } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
const url = process.env.DB_PRUEBAS_URL || execSync("scripts/db/local.sh url").toString().trim();
try {
  const r = await pagina(b, COMPU);
  await entrar(r, "recepcion@ejemplo.invalid");
  await r.goto(`${G}/panel/caja`);
  await r.locator("main h1").waitFor();
  await abrirHojaCaja(r);
  if (await r.locator('dialog[open] button:has-text("Cerrar caja")').count()) {
    await r.locator('dialog[open] button:has-text("Cerrar caja")').first().click();
    await r.locator('input[placeholder="$ contado"]').fill("0");
    await r.locator('dialog[open] button:has-text("Cerrar con este monto")').click();
    await r.locator('dialog[open] button:has-text("Listo")').click();
  }
  await r.locator('input[placeholder="$ 0"]').first().fill("0");
  await r.locator('dialog[open] button:has-text("Abrir caja")').first().click();
  await r.locator('dialog[open] button:has-text("Cerrar caja")').waitFor({ timeout: 30000 });
  // Pasa la noche: la apertura queda en ayer (el único hecho que cambia la prueba).
  const db = new pg.Client({ connectionString: url }); await db.connect();
  // La caja que pasó la hora de corte se cierra SOLA "sin contar" al primer acceso (VD-9): para que siga abierta y "olvidada" mientras la miran la
  // recepción y la dueña, el corte del gimnasio demo se corre a las 23:59 y el máximo a 48 h durante la prueba (al final vuelve a lo de siempre).
  await db.query(`insert into public.configuracion_caja (gimnasio_id, hora_corte, horas_max) select id, '23:59', 48 from public.gimnasios where slug = 'demo'
                   on conflict (gimnasio_id) do update set hora_corte = '23:59', horas_max = 48`);
  // La apertura queda a las 23:59:30 de AYER (hora del gimnasio): es de otro día (olvidada) pero, con el corte a las 23:59 y 48 h, todavía no venció
  // a ninguna hora del día en que corra la prueba (con "abierto - 1 día" a las 5 de la mañana ya estaba vencida).
  await db.query(`update public.turnos_caja t set abierto_en = ((date_trunc('day', now() at time zone g.zona_horaria) - interval '1 day' + interval '23 hours 59 minutes 30 seconds') at time zone g.zona_horaria)
                   from public.equipo e, public.gimnasios g where e.id = t.abierto_por and g.id = t.gimnasio_id and t.cerrado_en is null and e.nombre like 'Ana%'`);
  await db.end();

  await r.goto(`${G}/panel`);
  await abrirMasInicio(r);
  const aviso = r.locator("[data-cajas-olvidadas] li").first();
  await aviso.waitFor({ timeout: 30000 });
  chequear(/quedó abierta/.test(await aviso.innerText()) && /la abriste vos/.test(await aviso.innerText()), "Inicio de la recepción: “Caja principal quedó abierta · la abriste vos”", await aviso.innerText());
  await aviso.locator("a").click();
  await r.waitForURL(/\/panel\/(bloque\/)?caja/);
  await abrirHojaCaja(r);
  await r.locator("[data-olvidada]").waitFor({ timeout: 30000 });
  ok("Caja: “⏰ Esta caja quedó abierta. Contá la plata y cerrala…”");
  await capturar(r, "caj5-compu-caja");

  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel`);
  await abrirMasInicio(d);
  await d.locator("[data-cajas-olvidadas] li", { hasText: "la abrió Ana" }).waitFor({ timeout: 30000 });
  ok("la dueña también la ve (“la abrió Ana”)");

  await r.locator('dialog[open] button:has-text("Cerrar caja")').click();
  await r.locator('input[placeholder="$ contado"]').fill("0");
  await r.locator('dialog[open] button:has-text("Cerrar con este monto")').click();
  await r.locator('dialog[open] button:has-text("Listo")').click();
  await r.goto(`${G}/panel`);
  await abrirMasInicio(r);
  await r.locator("main h1").waitFor();
  chequear(await r.locator("[data-cajas-olvidadas]").count() === 0, "cerrada, el aviso desaparece", "sigue el aviso");
} catch (e) {
  falla(`se cortó: ${process.env.E2E_DEPURAR ? e.message : e.message.split("\n")[0]}`);
}
{
  // Vuelve el corte de siempre (00:00, 14 h) para las pruebas que siguen.
  const db2 = new pg.Client({ connectionString: url }); await db2.connect();
  await db2.query(`update public.configuracion_caja set hora_corte = '00:00', horas_max = 14 where gimnasio_id = (select id from public.gimnasios where slug = 'demo')`);
  await db2.end();
}
await b.close();
resultado();
