// Etapa 23 · 4 · Lo que se cambia en el editor se ve publicado enseguida (es el mismo componente), campo por campo.
import { COMPU, GIMNASIO, chequear, entrar, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
const s = String(Date.now() % 100000);

try {
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  const g = await pagina(b, COMPU);
  const publicada = async () => { await g.goto(`${G}/?pagina=1`); return g.locator("body").innerText(); };
  const guardar = async () => {
    const antes = await d.locator("[data-pie-pagina]").getAttribute("data-respuestas");
    await d.locator("[data-pie-pagina] button", { hasText: "Guardar" }).click();
    await d.locator(`[data-pie-pagina]:not([data-respuestas="${antes}"])`).waitFor({ timeout: 30000 });
  };
  await d.goto(`${G}/panel/pagina`);
  await d.locator('[data-editor-pagina][data-listo="true"]').waitFor({ timeout: 60000 });
  const portada = d.locator('[data-bloque="portada"]');
  const titulo = portada.locator("input.campo").nth(0), frase = portada.locator("textarea"), mensaje = portada.locator("input.campo").nth(2);
  const tituloAntes = await titulo.inputValue(), fraseAntes = await frase.inputValue(), mensajeAntes = await mensaje.inputValue();
  const nombre = await d.locator("[data-vista-previa] [data-nombre-gimnasio]").first().innerText().catch(() => "");

  await titulo.fill(`Título ${s}`); await mensaje.fill(`Hola desde la prueba ${s}`); await mensaje.blur();
  await guardar();
  chequear((await publicada()).includes(`Título ${s}`), "título: se ve publicado", "el título no llegó a la página");
  chequear(((await g.locator("[data-dato-whatsapp]").first().getAttribute("href").catch(() => "")) ?? "").includes(encodeURIComponent(`Hola desde la prueba ${s}`)), "mensaje de WhatsApp: se ve publicado", "el mensaje no llegó al link");

  await titulo.fill(nombre || tituloAntes); await frase.fill(`Frase ${s}`); await frase.blur();
  await guardar();
  if (nombre) chequear((await publicada()).includes(`Frase ${s}`), "frase: se ve publicada", "la frase no llegó a la página");

  const seccion = d.locator('fieldset section[data-seccion="sobre_nosotros"]');
  if (await seccion.count()) {
    const texto = seccion.locator("textarea").first(), antes = await texto.inputValue();
    await texto.fill(`Sobre nosotros ${s}`); await texto.blur();
    await seccion.locator('input[role="switch"]').setChecked(true, { force: true });
    await guardar();
    chequear((await publicada()).includes(`Sobre nosotros ${s}`), "texto de una sección: se ve publicado", "el texto de la sección no llegó");
    await seccion.locator('input[role="switch"]').setChecked(false, { force: true });
    await guardar();
    chequear(!(await publicada()).includes(`Sobre nosotros ${s}`), "ocultar una sección: deja de verse", "la sección oculta sigue en la página");
    await seccion.locator('input[role="switch"]').setChecked(true, { force: true });
    await texto.fill(antes); await texto.blur();
  }

  // Tocar en la vista previa lleva al control.
  await d.locator('[data-vista-previa] [data-nombre-gimnasio]').first().click();
  chequear(await d.waitForFunction(() => !!document.activeElement?.closest('[data-bloque="portada"]'), null, { timeout: 10000 }).then(() => true, () => false), "tocar el nombre en la vista previa lleva a la portada", "tocar la vista previa no enfocó nada");

  // Se deja como estaba.
  await titulo.fill(tituloAntes); await frase.fill(fraseAntes); await mensaje.fill(mensajeAntes); await mensaje.blur();
  await guardar();
} finally {
  await b.close();
}
resultado();
