// Service worker de Base: solo notificaciones push (PUSH-1). No cachea nada.
self.addEventListener("push", (evento) => {
  let m = { titulo: "Aviso de tu gimnasio", cuerpo: "", url: "/" };
  try { m = { ...m, ...evento.data.json() }; } catch { if (evento.data) m.cuerpo = evento.data.text(); }
  evento.waitUntil(self.registration.showNotification(m.titulo, { body: m.cuerpo, data: { url: m.url }, icon: "/favicon.ico", badge: "/favicon.ico", lang: "es-AR" }));
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const url = new URL(evento.notification.data?.url ?? "/", self.location.origin).href;
  evento.waitUntil((async () => {
    const abiertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const misma = abiertas.find((c) => c.url === url);
    if (misma) return misma.focus();
    const alguna = abiertas.find((c) => new URL(c.url).origin === self.location.origin);
    if (alguna) { await alguna.navigate(url); return alguna.focus(); }
    return self.clients.openWindow(url);
  })());
});

// ── Etapa 15 · C14 (llave app_2): la app del socio sin conexión ──
// Solo si la app lo pide (mensaje {tipo:"offline", on:true}, que manda el gimnasio con la llave prendida): la última versión que se vio de Inicio (con el QR y el
// DNI de respaldo), de Rutina y de Entrenar se sirve del celular cuando no hay señal. Al salir se borra todo. No cachea nada de /panel ni de la API.
const CACHE_OFFLINE = "pase-offline-v1";
const CACHE_FLAG = "pase-flag";
const FLAG = "/__pase_offline_on";
const RUTAS_OFFLINE = ["/app", "/app/rutina", "/app/rutina/entrenar"];
const offlineActivo = async () => !!(await (await caches.open(CACHE_FLAG)).match(FLAG));

self.addEventListener("message", (evento) => {
  const m = evento.data || {};
  if (m.tipo === "offline") {
    evento.waitUntil((async () => {
      const f = await caches.open(CACHE_FLAG);
      if (m.on) await f.put(FLAG, new Response("1"));
      else { await f.delete(FLAG); await caches.delete(CACHE_OFFLINE); }
    })());
  } else if (m.tipo === "limpiar") {
    evento.waitUntil((async () => { await caches.delete(CACHE_OFFLINE); await (await caches.open(CACHE_FLAG)).delete(FLAG); })());
  }
});

self.addEventListener("fetch", (evento) => {
  const req = evento.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const pagina = RUTAS_OFFLINE.includes(url.pathname) && (req.mode === "navigate" || req.headers.get("x-pase-precarga") === "1");
  const estatico = url.pathname.startsWith("/_next/static/");
  if (!pagina && !estatico) return;
  evento.respondWith((async () => {
    if (!(await offlineActivo())) return fetch(req);
    const cache = await caches.open(CACHE_OFFLINE);
    const clave = pagina ? url.origin + url.pathname : req.url;
    if (estatico) {
      const guardado = await cache.match(clave);
      if (guardado) return guardado;
      const r = await fetch(req);
      if (r.ok) cache.put(clave, r.clone());
      return r;
    }
    // Sin señal (o con una señal que no contesta en 2,5 s) y con copia guardada: se abre la copia al instante.
    const guardado = await cache.match(clave);
    if (guardado && self.navigator.onLine === false) return guardado;
    try {
      const r = await (guardado ? Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error("lenta")), 2500))]) : fetch(req));
      if (r.ok && !r.redirected) cache.put(clave, r.clone());
      return r;
    } catch (e) {
      if (guardado) return guardado;
      throw e;
    }
  })());
});
