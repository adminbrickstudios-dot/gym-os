// Etapa 22: Entrada · anular una entrada desde «Hoy en la puerta», con motivo.
import { COMPU, GIMNASIO, aparece, chequear, consulta, entrar, navegador, pagina, resultado, socioDePrueba } from "./comun.mjs";

const s = await socioDePrueba();
await consulta(`insert into public.ingresos (gimnasio_id, sede_id, socio_id, momento, via_acceso, resultado, via_habilitante, color, motivo, texto)
  values ($1,$2,$3, now() - interval '1 minute','recepcion','entro','membresia','verde','al_dia','Al día')`, [s.gimnasio.id, s.gimnasio.sede_id, s.id]);
const b = await navegador();
const p = await pagina(b, COMPU);
await entrar(p, "duena@ejemplo.invalid");
await p.goto(`${GIMNASIO()}/panel/entrada`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
const boton = p.getByRole("button", { name: `Anular la entrada de ${s.completo}` }).first();
chequear(await aparece(boton, 30000), "la fila tiene «Anular la entrada»", "no está el botón de anular");
await boton.click();
await p.locator("[data-anular-form] input").first().fill("Prueba: entrada cargada por error");
await p.locator('[data-anular-form] button[type="submit"]').first().click();
let anulado = false;
for (let i = 0; i < 40 && !anulado; i++) { await p.waitForTimeout(500); anulado = (await consulta(`select anulado_en is not null as a from public.ingresos where socio_id = $1`, [s.id]))[0].a; }
chequear(anulado, "la entrada queda anulada", "no se anuló");
chequear(await p.getByRole("button", { name: `Anular la entrada de ${s.completo}` }).first().waitFor({ state: "detached", timeout: 30000 }).then(() => true, () => false), "sale de la lista", "sigue en la lista");
await b.close();
resultado();
