/** Ítem 22: un resumen corto del dispositivo ("Android · Chrome"), nunca la huella completa del navegador. */
export function resumenDispositivo(ua: string | null | undefined): string | null {
  if (!ua) return null;
  const so = /iPhone|iPad/.test(ua) ? (/iPad/.test(ua) ? "iPad" : "iPhone") : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows"
    : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : null;
  const nav = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/.test(ua) ? "Firefox"
    : /CriOS|Chrome/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : null;
  const r = [so, nav].filter(Boolean).join(" · ");
  return r || "Otro";
}
