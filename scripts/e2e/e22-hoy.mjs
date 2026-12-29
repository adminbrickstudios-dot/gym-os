// Etapa 22: Para hacer hoy · checklist de apertura/cierre con su configuración, automáticas, qué se avisa, y tareas que se editan, borran y repiten.
import { COMPU, GIMNASIO, aparece, chequear, entrar, navegador, pagina, resultado, unico } from "./comun.mjs";

const n = unico();
const item = `Revisar luces ${n}`, tarea = `Llamar e2e ${n}`;
const b = await navegador();
const p = await pagina(b, COMPU);
await entrar(p, "duena@ejemplo.invalid");
const abrir = async () => {
  await p.goto(`${GIMNASIO()}/panel/tareas?mas=1`, { waitUntil: "load", timeout: 90000 });
  await p.locator("dialog[data-hoja-d2][open] [data-mas-de-hoy]").waitFor({ timeout: 40000 });
};
await p.goto(`${GIMNASIO()}/panel/tareas`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
await p.locator("[data-mas-hoy]").first().click();
chequear(await aparece(p.locator("dialog[data-hoja-d2][open] [data-mas-de-hoy]"), 40000), "abre «Apertura, cierre y más»", "no abre la hoja");
const hoja = p.locator("dialog[data-hoja-d2][open]");
chequear((await hoja.locator("[data-hoy-automaticas]").count()) === 1, "están las automáticas", "faltan las automáticas");
chequear((await hoja.locator("[data-config-automaticas]").count()) === 1, "está qué se avisa y a quién", "falta la configuración");

await hoja.locator("[data-checklist-nuevo] input").fill(item);
await hoja.locator('[data-checklist-nuevo] button[type="submit"]').click();
const fila = hoja.locator("[data-checklist-item]", { hasText: item });
chequear(await aparece(fila, 30000), "suma un ítem al checklist", "no sumó el ítem");
await fila.locator("button").first().click();
chequear(await aparece(hoja.locator('[data-checklist-item="hecho"]', { hasText: item }), 30000), "se tilda", "no se tildó");

await p.goto(`${GIMNASIO()}/panel/tareas`, { waitUntil: "load", timeout: 90000 });
await p.waitForLoadState("networkidle").catch(() => {});
await p.locator("[data-nueva-tarea-d2]").click();
const form = p.locator("form[data-nueva-tarea]");
await form.locator("input.campo").first().fill(tarea);
await form.locator("[data-repite]").selectOption("semanal");
await form.locator('button[type="submit"]').click();
chequear(await aparece(form.getByText("Tarea anotada."), 30000), "anota una tarea que se repite", "no anotó la tarea");

await abrir();
const t = hoja.locator("[data-tarea]", { hasText: tarea });
chequear(await aparece(t.getByText(/todas las semanas/), 30000), "la tarea dice que se repite", "no muestra la repetición");
await t.locator("[data-editar]").click();
await hoja.locator("[data-editar-que]").fill(`${tarea} editada`);
await hoja.locator("[data-guardar-tarea]").click();
const editada = hoja.locator("[data-tarea]", { hasText: `${tarea} editada` });
chequear(await aparece(editada, 30000), "la edita", "no se editó");
await editada.locator("[data-borrar]").click();
await editada.locator("[data-confirmar-borrar]").click();
chequear(await editada.first().waitFor({ state: "detached", timeout: 30000 }).then(() => true, () => false), "la borra", "no se borró");

const pr = await pagina(b, COMPU);
await entrar(pr, "recepcion@ejemplo.invalid");
await pr.goto(`${GIMNASIO()}/panel/tareas?mas=1`, { waitUntil: "load", timeout: 90000 });
await pr.locator("[data-mas-de-hoy]").waitFor({ state: "attached", timeout: 40000 });
chequear((await pr.locator("[data-config-automaticas], [data-checklist-nuevo]").count()) === 0, "recepción no cambia la configuración", "recepción ve la configuración");

await b.close();
resultado();
