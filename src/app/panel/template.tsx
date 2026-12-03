import type { ReactNode } from "react";

/** Ítem 14: se vuelve a montar en cada navegación, así la pantalla nueva entra con un fundido corto (solo CSS, sin JS). */
export default function Plantilla({ children }: { children: ReactNode }) {
  return <div className="pantalla-entra">{children}</div>;
}
