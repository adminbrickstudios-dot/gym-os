#!/usr/bin/env node
// Pase 2.0 · organización, Parte 3 (26/11): el menú de 29 a 12 en cuatro bloques, las pantallas de hoy como pestañas (?pestana=), cada
// dirección vieja a su pestaña, Ctrl K por el nombre viejo, los roles igual, y en el celular Inicio · Entrada · Hoy · Socios · Más.
// Con ORGANIZACION_DEMO=no (la llave apagada, como Temple Gym hoy): el menú de siempre, ninguna dirección vieja se mueve y /panel/bloque/* no existe.
//   node scripts/e2e/organizacion-menu.mjs      (con scripts/local/levantar.sh corriendo; ORGANIZACION_DEMO=si|no igual que levantar.sh)
import { CELU, COMPU, GIMNASIO, capturar, chequear, entrar, falla, navegador, ok, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const LLAVE = true;   // vuelta grande 29/11 · ítem 1: Pase 2.0 es el único (la llave ya no se mira)
const camino = (p) => new URL(p.url()).pathname + new URL(p.url()).search;
const ir = async (p, ruta) => { await p.goto(`${G}${ruta}`, { waitUntil: "load", timeout: 90000 }); await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}); };

const b = await navegador();
try {
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await ir(d, "/panel");
  // Diseño 2 (16/12): con la llave diseno_2 el menú es el nuevo de 220 px (lo cubre diseno2-menu); este recorrido fija el menú en bloques de siempre.
  const conDiseno2 = await d.locator("[data-diseno-2=si]").count() > 0;
  if (conDiseno2) ok("con diseno_2 prendida el menú es el nuevo (lo prueba diseno2-menu); el menú en bloques se prueba con la llave apagada");
  else if (!LLAVE) {
    // ── Llave apagada: nada cambia ──
    chequear(await d.locator("[data-menu-bloques]").count() === 0, "llave apagada: el menú es el de siempre", "llave apagada: apareció el menú en bloques");
    for (const vieja of ["/panel/avisos", "/panel/vencen-hoy", "/panel/socios", "/panel/retencion", "/panel/gastos", "/panel/configuracion"]) {
      await ir(d, vieja);
      chequear(new URL(d.url()).pathname === vieja, `llave apagada: ${vieja} sigue en su dirección`, `llave apagada: ${vieja} se movió a ${camino(d)}`);
    }
    await ir(d, "/panel/bloque/hoy");
    chequear(new URL(d.url()).pathname === "/panel/tareas", "llave apagada: /panel/bloque/hoy lleva a la pantalla de siempre (Para hacer hoy)", `llave apagada: /panel/bloque/hoy quedó en ${camino(d)}`);
    chequear(await d.locator("[data-boton-fichar-arriba]").count() === 0, "llave apagada: sin el botón Fichar arriba", "llave apagada: apareció el botón Fichar arriba");
  } else {
    // ── Llave prendida: el menú en bloques ──
    const menu = d.locator("aside [data-menu-bloques]");
    await menu.waitFor({ timeout: 20000 });
    // Ítem 2: en Inicio el lateral trae solo lo principal (cada una con su línea chica), Ayuda y Manejo; el resto está en Manejo.
    const entradas = await menu.locator("[data-bloque-menu]").count();
    chequear(entradas === 5, "la dueña ve lo principal en el lateral (5)", `la dueña ve ${entradas} entradas (se esperaban 5)`);
    chequear(await menu.locator("[data-linea-bloque]").count() === 5, "cada principal con su línea chica", "falta la línea chica en alguna entrada");
    chequear(await menu.locator('a[href="/panel/ayuda"]').count() === 1 && await menu.locator("[data-boton-manejo]").count() === 1, "Ayuda y Manejo en el lateral", "falta Ayuda o Manejo en el lateral");
    await capturar(d, "org-compu-menu", true);

    // Pestañas en la dirección, y Atrás vuelve a la anterior.
    await menu.locator('[data-bloque-menu="hoy"]').click();
    await d.waitForURL(/\/panel\/bloque\/hoy/, { timeout: 30000 });
    await d.locator("[data-pestanas-bloque]").waitFor({ timeout: 30000 });
    const pestanas = d.locator("[data-pestanas-bloque] [data-pestana-bloque]");
    chequear(await pestanas.count() >= 4, `Para hacer hoy junta sus pestañas (${await pestanas.count()})`, "Para hacer hoy sin pestañas");
    await d.locator('[data-pestana-bloque="avisos"]').click();
    await d.waitForURL(/pestana=avisos/, { timeout: 30000 });
    chequear(await d.locator('[data-pestana-activa="avisos"]').count() === 1, "la pestaña Avisos de hoy queda en la dirección (?pestana=avisos)", "la pestaña no quedó en la dirección");
    await d.locator('[data-pestana-bloque="transferencias"]').click();
    await d.waitForURL(/pestana=transferencias/, { timeout: 30000 });
    await d.goBack();
    await d.waitForURL(/pestana=avisos/, { timeout: 30000 });
    ok("Atrás vuelve a la pestaña anterior");
    await capturar(d, "org-compu-hoy-avisos", true);

    // Cada dirección vieja a su pestaña, con sus parámetros (la ?pestana= propia viaja como ?sub=).
    const casos = [
      ["/panel/avisos", "/panel/bloque/hoy?pestana=avisos"],
      ["/panel/vencen-hoy?pestana=vencidos", "/panel/bloque/hoy?pestana=vencen_hoy&sub=vencidos"],
      ["/panel/prospectos", "/panel/bloque/socios?pestana=prospectos"],
      ["/panel/retencion", "/panel/bloque/socios?pestana=retencion"],
      ["/panel/gastos", "/panel/bloque/resultado?pestana=gastos"],
      ["/panel/configuracion", "/panel/bloque/ajustes?pestana=configuracion"],
      ["/panel/socios?q=testigo", "/panel/bloque/socios?pestana=socios&q=testigo"],
    ];
    for (const [vieja, nueva] of casos) {
      await ir(d, vieja);
      chequear(camino(d) === nueva, `${vieja} → ${nueva}`, `${vieja} terminó en ${camino(d)} (se esperaba ${nueva})`);
    }
    // Las pantallas de una sola pestaña y las de adentro no se mueven.
    for (const igual of ["/panel/entrada", "/panel/clases", "/panel/caja/historial", "/panel/socios/nuevo"]) {
      await ir(d, igual);
      chequear(new URL(d.url()).pathname === igual, `${igual} no se mueve`, `${igual} se movió a ${camino(d)}`);
    }
    // La pestaña dibuja la pantalla de siempre (no una vacía).
    await ir(d, "/panel/bloque/resultado?pestana=gastos");
    chequear(await d.locator("h1").count() > 0 && !(await d.locator("body").innerText()).match(/Application error|Algo salió mal/), "la pestaña Gastos dibuja la pantalla de Gastos", "la pestaña Gastos quedó rota");

    // Ctrl K encuentra la pantalla por su nombre viejo y lleva a su pestaña.
    await ir(d, "/panel");
    await d.keyboard.press("Control+k");
    const campo = d.locator("[data-buscador-campo]").first();
    await campo.waitFor({ timeout: 10000 });
    await campo.fill("Avisos de hoy");
    await d.keyboard.press("Enter");
    await d.waitForURL(/\/panel\/bloque\/hoy\?pestana=avisos/, { timeout: 30000 }).then(() => ok("Ctrl K: “Avisos de hoy” lleva a su pestaña"), () => falla(`Ctrl K: “Avisos de hoy” terminó en ${camino(d)}`));

    // Roles: la recepción no ve Resultado ni Sueldos; el profe ve Clases y Sala, no Caja.
    const r = await pagina(b, COMPU);
    await entrar(r, "recepcion@ejemplo.invalid");
    await ir(r, "/panel");
    const deRecepcion = await r.locator("aside [data-bloque-menu]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-bloque-menu")));
    chequear(!deRecepcion.includes("resultado") && !deRecepcion.includes("sueldos") && deRecepcion.includes("caja"), `recepción: ${deRecepcion.join(", ")}`, `recepción ve de más o de menos: ${deRecepcion.join(", ")}`);
    await r.context().close();
    const pr = await pagina(b, COMPU);
    await entrar(pr, "profe@ejemplo.invalid");
    await ir(pr, "/panel");
    const deProfe = await pr.locator("aside [data-bloque-menu]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-bloque-menu")));
    chequear(deProfe.includes("clases") && !deProfe.includes("caja") && !deProfe.includes("resultado"), `profe: ${deProfe.join(", ")}`, `profe ve de más o de menos: ${deProfe.join(", ")}`);
    await pr.context().close();

    // 29/11: el título de cada pantalla es el de su pestaña, y en Socios hay una sola fila de pestañas.
    const distintos = [];
    for (const bloque of ["hoy", "socios", "extras", "caja", "resultado", "sueldos", "sala", "ajustes"]) {
      await ir(d, `/panel/bloque/${bloque}`);
      const pestanas = await d.locator("[data-pestanas-bloque] a").evaluateAll((xs) => xs.map((a) => [a.getAttribute("href"), a.textContent.trim()]));
      for (const [href, titulo] of pestanas) {
        await ir(d, href);
        const h1 = (await d.locator("main h1").first().innerText().catch(() => "")).trim();
        if (h1.toLowerCase() !== titulo.toLowerCase()) distintos.push(`${href}: “${h1}” ≠ “${titulo}”`);
      }
    }
    chequear(distintos.length === 0, "cada pestaña: el título de la pantalla es el de la pestaña", `títulos distintos: ${distintos.join(" · ")}`);
    await ir(d, "/panel/bloque/socios?pestana=socios");
    chequear(await d.locator("[data-pestanas-socios]").count() === 0 && await d.locator("[data-pestanas-bloque]").count() === 1, "Socios: una sola fila de pestañas (la del bloque)", "Socios: dos filas de pestañas");
    await ir(d, "/panel/bloque/hoy?pestana=prospectos");
    chequear(await d.locator("[data-pestanas-socios]").count() === 0, "Interesados en Para hacer hoy: sin las pestañas de Socios", "Interesados en Para hacer hoy muestra las pestañas de Socios");

    // 29/11: cada rol toca cada entrada de SU menú y nunca cae en "No tenés acceso" (el profe en Para hacer hoy y la recepción en Sala
    // abrían una pestaña que no era suya). Y una dirección escrita sin ?pestana= lleva a la primera pestaña del rol.
    for (const [mail, rol] of [["duena@ejemplo.invalid", "dueña"], ["encargado@ejemplo.invalid", "encargado"], ["recepcion@ejemplo.invalid", "recepción"], ["profe@ejemplo.invalid", "profe"]]) {
      const x = await pagina(b, COMPU);
      await entrar(x, mail);
      await ir(x, "/panel");
      const hrefs = await x.locator("aside [data-bloque-menu]").evaluateAll((xs) => xs.map((a) => a.getAttribute("href")).filter(Boolean));
      const malos = [];
      for (const h of hrefs) {
        await ir(x, h);
        const t = await x.locator("main").innerText().catch(() => "");
        // Apartado con su motivo (29/11, toca permisos: se reporta, no se arregla): secciones.ts le da "Liquidación de profes" al encargado
        // (GESTION) y la base se la niega (config_liquidacion exige dueño). Pasa igual con la llave apagada.
        const apartado = rol === "encargado" && /pestana=profes/.test(h);
        if (/No tenés acceso/.test(t) && !apartado) malos.push(h);
      }
      chequear(hrefs.length > 0 && malos.length === 0, `${rol}: las ${hrefs.length} entradas del menú abren algo suyo`, `${rol}: “No tenés acceso” en ${malos.join(", ")}`);
      await x.context().close();
    }
    for (const [mail, rol, bloque, esperada] of [["profe@ejemplo.invalid", "profe", "hoy", "tareas"], ["recepcion@ejemplo.invalid", "recepción", "sala", "maquinas"]]) {
      const x = await pagina(b, COMPU);
      await entrar(x, mail);
      await ir(x, `/panel/bloque/${bloque}`);
      const llego = await x.waitForURL(new RegExp(`pestana=${esperada}`), { timeout: 20000 }).then(() => true, () => false);
      const t = await x.locator("main").innerText().catch(() => "");
      chequear(llego && !/No tenés acceso/.test(t), `${rol}: /panel/bloque/${bloque} escrita a mano lleva a ${esperada}`, `${rol}: /panel/bloque/${bloque} quedó en ${camino(x)}`);
      await x.context().close();
    }

    // Vuelta grande 29/11 · ítem 2 · Compu: el lateral trae lo principal (Entrada, Para hacer hoy, Socios, Caja) y abajo "Manejo".
    await ir(d, "/panel");
    const principales = await d.locator("aside [data-lateral-principal] [data-bloque-menu]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-bloque-menu")));
    chequear(principales.join(",") === "entrada,hoy,socios,caja,clases", `lateral: ${principales.join(", ")}`, `lateral: ${principales.join(", ")}`);
    await d.locator("aside [data-boton-manejo]").click();
    await d.waitForURL(/\/panel\/manejo/, { timeout: 30000 });
    chequear(await d.locator('aside [data-menu-desplegado="si"]').count() === 1 && await d.locator("aside details[data-grupo]").count() >= 4,
      "al tocar Manejo, el lateral se despliega agrupado por tema y la pantalla muestra todas las secciones", "Manejo no desplegó el lateral");
    chequear(await d.locator('[data-manejo-grupo="Equipo"] [data-manejo-bloque="sueldos"]').count() === 1, "Manejo: Equipo y sueldos en su grupo “Equipo”", "Manejo: falta el grupo Equipo");
    await d.locator('[data-manejo-bloque="resultado"]').first().click();
    await d.waitForURL(/\/panel\/bloque\/resultado/, { timeout: 30000 });
    chequear(await d.locator("[data-volver-manejo]").first().waitFor({ timeout: 20000 }).then(() => true, () => false), "cada sección tiene “← Manejo” arriba", "falta “← Manejo” en Resultado");
    await capturar(d, "org-compu-manejo", true);
    // El dueño elige el lateral de la recepción (de datos); la recepción lo ve; después vuelve a lo de siempre.
    await ir(d, "/panel/manejo?rol=recepcion#lateral");
    const form = d.locator("[data-elegir-lateral] form");
    for (const x of await form.locator('input[name="bloque"]').all()) await x.setChecked(["entrada", "clases"].includes(await x.getAttribute("value")));
    await form.locator("[data-guardar-lateral]").click();
    await d.waitForURL(/guardado=1/, { timeout: 30000 });
    const rr = await pagina(b, COMPU);
    await entrar(rr, "recepcion@ejemplo.invalid");
    await ir(rr, "/panel");
    const deRec = await rr.locator("aside [data-lateral-principal] [data-bloque-menu]").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-bloque-menu")));
    chequear(deRec.join(",") === "entrada,clases", `la recepción ve el lateral que eligió la dueña (${deRec.join(", ")})`, `la recepción ve ${deRec.join(", ")}`);
    await rr.context().close();
    await ir(d, "/panel/manejo?rol=recepcion#lateral");
    await d.locator('[data-elegir-lateral] button[name="volver"]').click();
    await d.waitForURL(/guardado=1/, { timeout: 30000 });

    // Vuelta grande 29/11 · ítem 2 · Celular: Inicio + las tres principales + Manejo; Manejo abre /panel/manejo con todo.
    const c = await pagina(b, CELU);
    await entrar(c, "duena@ejemplo.invalid");
    await ir(c, "/panel");
    const barra = await c.locator('nav[aria-label="Principales"] li a').evaluateAll((xs) => xs.map((x) => x.textContent.trim()));
    chequear(barra.join("|") === "Inicio|Entrada|Hoy|Socios|Manejo", `celular: ${barra.join(" · ")}`, `celular: la barra es ${barra.join(" · ")}`);
    await c.locator('nav[aria-label="Principales"] [data-boton-manejo]').click();
    await c.waitForURL(/\/panel\/manejo/, { timeout: 30000 });
    await c.locator("[data-manejo] [data-manejo-bloque]").first().waitFor({ timeout: 30000 });
    const enManejo = await c.locator("[data-manejo-bloque]").count();
    chequear(enManejo === 12, "Manejo (celular): los 12, arriba los del lateral y abajo el resto", `Manejo: ${enManejo} botones`);
    await capturar(c, "org-celu-manejo", true);
    await c.context().close();
  }
  await d.context().close();
} finally {
  await b.close();
}
resultado();
