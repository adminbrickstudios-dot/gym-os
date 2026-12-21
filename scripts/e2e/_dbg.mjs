import { GIMNASIO, entrar, navegador, pagina, ponerDiseno2 } from "./comun.mjs";
const G = GIMNASIO(); const antes = await ponerDiseno2(true); const b = await navegador();
try {
  const d = await pagina(b, { width: 1366, height: 657 }); await entrar(d, "duena@ejemplo.invalid");
  await d.goto(`${G}/panel/clases`, { waitUntil: "load", timeout: 90000 });
  console.log("abrir:", await d.locator("[data-clase-extra-abrir]").count());
  await d.locator("[data-clase-extra-abrir]").click({ timeout: 8000 }).catch((e) => console.log("click1", e.message.slice(0, 200)));
  await d.waitForTimeout(3000);
  console.log("opts:", await d.locator("[data-extra-actividad] option").count(), await d.locator("[data-clase-extra]").innerText().catch(() => "sin form"));
  await d.screenshot({ path: "/tmp/dbg.png" });
} finally { await b.close(); await ponerDiseno2(antes); }
