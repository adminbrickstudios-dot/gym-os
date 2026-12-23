#!/usr/bin/env node
// Vuelta grande 29/11 · ítem 5 · Entrada simple: a la vista, el campo y el resultado; "Más de Entrada" abre una hoja con quién entró hoy,
// invitados, la caja del turno, la emergencia y el control de la puerta. Esc la cierra, y lo de adentro sigue ahí al volver a abrirla.
// Dueña y recepción, compu y celular, como lo ve la gente (conMasDeEntrada: false).
//   node scripts/e2e/inicio-entrada.mjs   (con scripts/local/levantar.sh corriendo)
import { saltarSiDiseno2, CELU, COMPU, GIMNASIO, capturar, chequear, entrar, falla, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
await saltarSiDiseno2(b, "con diseno_2 prendida el Inicio y la Entrada son los del molde (diseno2-inicio y diseno2-entrada); este recorrido fija los de siempre con la llave apagada");
try {
  for (const [quien, mail] of [["dueña", "duena@ejemplo.invalid"], ["recepción", "recepcion@ejemplo.invalid"]]) {
    for (const [nombre, vista] of [["compu", COMPU], ["celular", CELU]]) {
      const p = await pagina(b, vista, { conMasDeEntrada: false });
      await entrar(p, mail);
      await p.goto(`${G}/panel/entrada`);
      const campo = p.locator('main input[aria-label^="Buscar socio"]');
      await campo.waitFor({ timeout: 30000 });
      chequear(!(await p.locator("main [data-hoy]").isVisible()) && !(await p.locator("main [data-invitados]").isVisible()),
        `${quien} (${nombre}): a la vista solo el campo y el resultado`, `${quien} (${nombre}): Hoy o Invitados siguen a la vista`);
      const boton = p.locator("[data-mas-entrada]");
      chequear(/entradas? hoy/.test(await boton.innerText()), `${quien} (${nombre}): “Más de Entrada · N entradas hoy”`, `${quien} (${nombre}): el botón dice ${await boton.innerText()}`);
      await boton.click();
      const hoja = p.locator("dialog[data-hoja-mas-entrada][open]");
      await hoja.waitFor({ timeout: 10000 });
      await hoja.locator("[data-hoy]").waitFor({ timeout: 10000 });
      chequear(await hoja.locator("[data-invitados]").count() === 1, `${quien} (${nombre}): la hoja trae Hoy e Invitados`, `${quien} (${nombre}): falta Invitados en la hoja`);
      const control = await hoja.locator('a[href="/panel/entrada/control"]').count();
      chequear(quien === "dueña" ? control === 1 : control === 0, `${quien} (${nombre}): Control de la puerta ${quien === "dueña" ? "en la hoja" : "no está (no es de la recepción)"}`, `${quien} (${nombre}): Control de la puerta: ${control}`);
      chequear(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${quien} (${nombre}): sin desborde`, `${quien} (${nombre}): desborda a lo ancho`);
      if (quien === "dueña") await capturar(p, `entrada-mas-${nombre}`);
      await p.keyboard.press("Escape");
      await hoja.waitFor({ state: "detached", timeout: 10000 }).catch(() => {});
      chequear(await p.locator("dialog[data-hoja-mas-entrada][open]").count() === 0, `${quien} (${nombre}): Esc cierra la hoja`, `${quien} (${nombre}): Esc no la cerró`);
      // El campo sigue andando: escribir busca.
      await campo.fill("a");
      chequear(await campo.inputValue() === "a", `${quien} (${nombre}): el campo sigue a mano después de cerrar`, `${quien} (${nombre}): el campo no responde`);
      await p.context().close();
    }
  }
} catch (e) {
  falla(`se cortó: ${e.message.split("\n")[0]}`);
} finally {
  await b.close();
}
resultado();
