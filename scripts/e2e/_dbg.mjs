import { GIMNASIO, CLAVE_DEMO, entrar, navegador, pagina } from "./comun.mjs";
const B = GIMNASIO("demo-temple-clon"); const b = await navegador();
try {
  const d = await pagina(b, { width: 1440, height: 900 }); await entrar(d, "clon-duena@ejemplo.invalid", CLAVE_DEMO, B);
  await d.goto(`${B}/panel/clases`, { waitUntil: "domcontentloaded" }); await d.waitForTimeout(800);
  for (const k of ["prospectos", "rutinas", "planes", "cantina", "caja", "socios"]) {
    const it = d.locator(`[data-item-d2="${k}"]`); if (!(await it.count())) { console.log(k, "sin item"); continue; }
    await it.first().click({ timeout: 4000 }); await d.waitForTimeout(700);
    const url1 = new URL(d.url()).pathname;
    await d.goBack({ timeout: 8000, waitUntil: "domcontentloaded" }).catch(() => {}); await d.waitForTimeout(150);
    console.log(k, "→", url1, "| atrás →", new URL(d.url()).pathname);
    await d.waitForTimeout(700);
  }
} finally { await b.close(); }
