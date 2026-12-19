import { CELU, GIMNASIO, entrar, navegador, pagina } from "./comun.mjs";
const G = GIMNASIO(); const b = await navegador();
const p = await pagina(b, CELU);
await entrar(p, "socio@ejemplo.invalid");
await p.goto(`${G}/app`); await p.waitForLoadState("networkidle").catch(() => {});
await p.waitForTimeout(3000);
console.log(await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistrations(); return JSON.stringify({ regs: r.map((x) => [x.scope, x.active?.state]), ctl: !!navigator.serviceWorker.controller, caches: await caches.keys() }); }));
await p.reload(); await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(2000);
console.log(await p.evaluate(async () => { const c = await caches.keys(); const out = {}; for (const k of c) out[k] = (await (await caches.open(k)).keys()).map((x) => x.url).slice(0, 5); return JSON.stringify({ ctl: !!navigator.serviceWorker.controller, out }); }));
console.log(await p.evaluate(async()=>(await (await caches.open("pase-offline-v1")).keys()).map(x=>x.url).filter(u=>!u.includes("_next")).join(",")));
await p.context().setOffline(true);
const t0=Date.now();
try{ await p.goto(G + "/app",{waitUntil:"commit",timeout:15000}); console.log("commit",Date.now()-t0); await p.waitForLoadState("domcontentloaded",{timeout:15000}); console.log("dcl",Date.now()-t0, (await p.title()), (await p.locator("main").count())); }catch(e){console.log("ERR",Date.now()-t0,e.message.slice(0,200));}
await b.close();
