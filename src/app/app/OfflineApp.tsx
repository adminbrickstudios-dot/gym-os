"use client";
// Etapa 15 · C14 (llave app_2): prende el modo sin conexión de la app del socio (service worker) y lo apaga al salir.
import { useEffect } from "react";

export function OfflineApp({ activo }: { activo: boolean }) {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let vivo = true;
    const limpiar = () => { navigator.serviceWorker.controller?.postMessage({ tipo: "limpiar" }); void caches.delete("pase-offline-v1"); void caches.open("pase-flag").then((c) => c.delete("/__pase_offline_on")); };
    // Al salir de la sesión se borra lo guardado en el celular (un celular compartido no deja ver lo del socio anterior).
    const alEnviar = (e: Event) => { const f = e.target as HTMLFormElement | null; if (f?.getAttribute?.("action") === "/salir") limpiar(); };
    document.addEventListener("submit", alEnviar, true);
    void (async () => {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      if (!vivo) return;
      (reg.active ?? navigator.serviceWorker.controller)?.postMessage({ tipo: "offline", on: activo });
      if (activo && navigator.onLine) {
        // Deja a mano la rutina y el entrenar para cuando no haya señal.
        for (const p of ["/app/rutina", "/app/rutina/entrenar"]) void fetch(p, { headers: { "x-pase-precarga": "1" }, credentials: "include" }).catch(() => {});
      }
    })().catch(() => {});
    return () => { vivo = false; document.removeEventListener("submit", alEnviar, true); };
  }, [activo]);
  return null;
}
