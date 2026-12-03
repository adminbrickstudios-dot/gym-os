"use client";
import { useEffect, type ReactNode } from "react";

/**
 * Ítem 14: se vuelve a montar en cada navegación, así la pantalla nueva entra con un fundido corto. Nunca en la primera carga (un fundido
 * desde opacidad 0 atrasa el primer pintado grande, LCP): la marca data-navego se pone recién después de montar la primera pantalla.
 */
export default function Plantilla({ children }: { children: ReactNode }) {
  useEffect(() => { document.documentElement.dataset.navego = "si"; }, []);
  return <div className="pantalla-entra">{children}</div>;
}
