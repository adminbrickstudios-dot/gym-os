// Etapa 23 · 3 · Con la sesión abierta, el link del gimnasio, /ingresar y /hacete-socio llevan a la cuenta; la sesión se renueva con el
// token vencido y sigue al cerrar y volver a abrir el navegador; el panel recuerda el filtro de cada sección.
import { CELU, COMPU, GIMNASIO, chequear, entrar, navegador, pagina, resultado } from "./comun.mjs";

const G = GIMNASIO();
const b = await navegador();
const ruta = (p) => new URL(p.url()).pathname;

// El token de acceso se da por vencido en la cookie (queda el de renovar): el proxy tiene que renovarlo solo.
async function vencer(ctx) {
  const galletas = await ctx.cookies();
  const partes = galletas.filter((c) => /^sb-.*-auth-token(\.\d+)?$/.test(c.name)).sort((a, z) => a.name.localeCompare(z.name, "en", { numeric: true }));
  if (!partes.length) return false;
  const crudo = partes.map((c) => c.value).join("");
  const sesion = JSON.parse(Buffer.from(crudo.replace(/^base64-/, ""), "base64url").toString("utf8"));
  sesion.expires_at = Math.floor(Date.now() / 1000) - 3600;
  sesion.expires_in = 0;
  const nuevo = "base64-" + Buffer.from(JSON.stringify(sesion)).toString("base64url");
  await ctx.clearCookies({ name: /^sb-.*-auth-token/ });
  await ctx.addCookies([{ ...partes[0], name: partes[0].name.replace(/\.\d+$/, ""), value: nuevo }]);
  return true;
}

try {
  for (const [quien, mail, destino, vista] of [["socio", "socio@ejemplo.invalid", "/app", CELU], ["dueña", "duena@ejemplo.invalid", "/panel", COMPU]]) {
    const p = await pagina(b, vista);
    await entrar(p, mail);
    for (const d of ["/", "/ingresar", "/ingresar?modo=socio", "/hacete-socio"]) {
      await p.goto(`${G}${d}`);
      chequear(ruta(p).startsWith(destino), `${quien}: ${d} → ${destino}`, `${quien}: ${d} terminó en ${ruta(p)}`);
    }
    chequear(await vencer(p.context()), `${quien}: token dado por vencido`, `${quien}: no encontré la cookie de sesión`);
    await p.goto(`${G}/`);
    chequear(ruta(p).startsWith(destino), `${quien}: con el token vencido sigue entrando`, `${quien}: con el token vencido terminó en ${ruta(p)}`);
    // Cerrar el navegador y volver a abrirlo: quedan las cookies que no son de sesión.
    const guardado = await p.context().storageState();
    guardado.cookies = guardado.cookies.filter((c) => c.expires > 0);
    await p.context().close();
    const otra = await pagina(b, vista, { storageState: guardado });
    await otra.goto(`${G}/`);
    chequear(ruta(otra).startsWith(destino), `${quien}: al volver a abrir el navegador sigue adentro`, `${quien}: al reabrir terminó en ${ruta(otra)}`);
    await otra.context().close();
  }

  // Lo suyo como lo dejó: el filtro de Socios sigue al volver desde el menú.
  const d = await pagina(b, COMPU);
  await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/bloque/socios?pestana=socios&estado=debe`);
  await d.locator('[data-item-d2="caja"]').click();
  await d.waitForURL(/caja/, { timeout: 30000 });
  await d.locator('[data-item-d2="socios"]').click();
  await d.waitForURL(/socios/, { timeout: 30000 });
  chequear(d.url().includes("estado=debe"), "el menú vuelve a Socios con el filtro puesto", `volvió a ${d.url()}`);
  await d.context().close();
} finally {
  await b.close();
}
resultado();
