"use client";
import { useEffect, useState } from "react";

// Etapa 23 · 3 · Cada uno encuentra lo suyo como lo dejó: el filtro, el orden, la pestaña y el período de cada sección, en este aparato.
const PARAMETROS = ["pestana", "sub", "vista", "estado", "filtro", "orden", "periodo", "mes", "desde", "hasta", "plan", "etiqueta", "sede", "por"];
const CLAVE = "pase.recordado.";

/** La sección de una dirección: la ruta más su pestaña. */
const seccionDe = (ruta: string, q: URLSearchParams) => `${ruta}${q.get("pestana") ? `?pestana=${q.get("pestana")}` : ""}`;

/** Devuelve, por sección, la dirección como se dejó. `quien` separa lo de cada persona en una compu compartida. */
export function useRecordadas(quien: string) {
  const [recordadas, setRecordadas] = useState<Record<string, string>>({});
  useEffect(() => {
    const clave = CLAVE + quien;
    let todas: Record<string, string> = {};
    try { todas = JSON.parse(localStorage.getItem(clave) ?? "{}"); } catch {}
    setRecordadas(todas);
    const guardar = () => {
      const { pathname, search } = window.location;
      if (!pathname.startsWith("/panel/")) return;
      const q = new URLSearchParams(search), limpio = new URLSearchParams();
      for (const [k, v] of q) if (PARAMETROS.includes(k) && v) limpio.append(k, v);
      const texto = limpio.toString();
      const direccion = texto ? `${pathname}?${texto}` : pathname;
      const seccion = seccionDe(pathname, q);
      if (todas[seccion] === direccion) return;
      todas = { ...todas, [seccion]: direccion };
      try { localStorage.setItem(clave, JSON.stringify(todas)); } catch {}
      setRecordadas(todas);
    };
    // Antes de salir de una pantalla (cualquier toque) y al cerrar.
    document.addEventListener("click", guardar, true);
    window.addEventListener("pagehide", guardar);
    return () => { document.removeEventListener("click", guardar, true); window.removeEventListener("pagehide", guardar); };
  }, [quien]);
  return recordadas;
}
