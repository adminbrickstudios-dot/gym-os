// Pase 2.0 · organización (29/11): en el celular los filtros de una lista van en una hoja que se abre con "Filtrar" (antes eran tres
// renglones de pastillas arriba de la lista). En la compu se ven como siempre. Sin JS en el navegador (una casilla y CSS, `peer-checked`):
// no suma al tope de JS de la ruta. Los filtros son links: al tocar uno la página cambia y la hoja se cierra sola.
import type { ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";

export function HojaFiltros({ activo, children }: { activo: string | null; children: ReactNode }) {
  return (
    <div className="relative">
      <input type="checkbox" id="hoja-filtros" className="peer sr-only" aria-label="Abrir los filtros" data-hoja-filtros-casilla />
      <label htmlFor="hoja-filtros" className="sm:hidden boton mb-4 cursor-pointer" data-abrir-filtros>
        <Icono nombre="lista" /> Filtrar{activo ? `: ${activo}` : ""}
      </label>
      <label htmlFor="hoja-filtros" aria-label="Cerrar los filtros" className="hidden peer-checked:max-sm:block fixed inset-0 z-40 bg-black/50" />
      <div className="max-sm:hidden peer-checked:max-sm:block peer-checked:max-sm:fixed peer-checked:max-sm:inset-x-0 peer-checked:max-sm:bottom-0 peer-checked:max-sm:z-50 peer-checked:max-sm:max-h-[80dvh] peer-checked:max-sm:overflow-auto peer-checked:max-sm:rounded-t-[var(--radio)] peer-checked:max-sm:bg-[var(--tarjeta)] peer-checked:max-sm:p-4" data-hoja-filtros>
        <div className="sm:hidden flex items-center justify-between mb-3">
          <p className="titulo text-xl">Filtrar</p>
          <label htmlFor="hoja-filtros" className="boton cursor-pointer" data-cerrar-filtros>Cerrar</label>
        </div>
        {children}
      </div>
    </div>
  );
}
