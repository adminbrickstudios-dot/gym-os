"use client";
// Respuesta inmediata al tocar un link del panel: una barra arriba que arranca en el mismo toque y termina cuando llega la pantalla nueva.
// Así ningún toque queda sin reacción visible mientras la ruta carga (menos de 100 ms al primer cambio).
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function Navegando() {
  const ruta = usePathname(), busqueda = useSearchParams().toString();
  const [yendo, setYendo] = useState(false);
  useEffect(() => { setYendo(false); }, [ruta, busqueda]);
  useEffect(() => {
    const alTocar = (ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const a = (ev.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      setYendo(true);
      setTimeout(() => setYendo(false), 15000);   // por si la navegación se cancela: la barra no queda colgada
    };
    document.addEventListener("click", alTocar, true);
    return () => document.removeEventListener("click", alTocar, true);
  }, []);
  return yendo ? <div className="navegando" role="progressbar" aria-label="Cargando la pantalla" data-navegando /> : null;
}
