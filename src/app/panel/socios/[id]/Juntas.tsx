// Etapa 6 (llave socios_2): las acciones de la ficha, todas juntas en un solo bloque que se acomoda en renglones. Sin la llave, no envuelve nada.
import type { ReactNode } from "react";

export function Juntas({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return <>{children}</>;
  return <div className="flex flex-wrap items-start gap-3 mt-4 [&>*]:!mt-0 [&>*]:max-w-full" data-acciones-ficha>{children}</div>;
}
