"use client";
// Pase 2.0 · organización (29/11): en el celular los filtros de una lista van en una hoja que se abre con "Filtrar" (antes eran tres
// renglones de pastillas arriba de la lista). En la compu se ven como siempre. Los filtros son links: al tocar uno la página cambia y la
// hoja se cierra sola.
import { useState, type ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";

export function HojaFiltros({ activo, children }: { activo: string | null; children: ReactNode }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <div className="sm:hidden mb-4 flex flex-wrap items-center gap-2">
        <button type="button" className="boton" aria-expanded={abierta} onClick={() => setAbierta(true)} data-abrir-filtros>
          <Icono nombre="lista" /> Filtrar{activo ? `: ${activo}` : ""}
        </button>
      </div>
      {abierta && <button type="button" aria-label="Cerrar los filtros" className="sm:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setAbierta(false)} />}
      <div
        role={abierta ? "dialog" : undefined}
        aria-label={abierta ? "Filtros" : undefined}
        className={abierta
          ? "max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-50 max-sm:max-h-[80dvh] max-sm:overflow-auto max-sm:rounded-t-[var(--radio)] max-sm:bg-[var(--tarjeta)] max-sm:p-4"
          : "max-sm:hidden"}
        data-hoja-filtros={abierta ? "abierta" : "cerrada"}
      >
        {abierta && (
          <div className="sm:hidden flex items-center justify-between mb-3">
            <p className="titulo text-xl">Filtrar</p>
            <button type="button" className="boton" onClick={() => setAbierta(false)} data-cerrar-filtros>Cerrar</button>
          </div>
        )}
        {children}
      </div>
    </>
  );
}
