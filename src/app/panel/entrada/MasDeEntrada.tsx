"use client";
// Vuelta grande 29/11 · ítem 5: la Entrada es un campo y el resultado; todo lo demás (quién entró hoy, invitados, la caja del turno, la
// emergencia, el control de la puerta, la sede) está en "Más de Entrada", una hoja. Es un <dialog> nativo: Esc la cierra, el foco queda
// adentro, y lo de adentro no se desarma al cerrar (lo que se anotó en Invitados sigue ahí al volver a abrirla).
import { useRef, type ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";

export function MasDeEntrada({ children, resumen }: { children: ReactNode; resumen?: string }) {
  const hoja = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="boton w-full sm:w-auto" data-mas-entrada onClick={() => hoja.current?.showModal()}>
        <Icono nombre="grilla" /> Más de Entrada{resumen ? <span className="texto-suave font-normal">· {resumen}</span> : null}
      </button>
      <dialog ref={hoja} aria-label="Más de Entrada" data-hoja-mas-entrada className="hoja-dialogo"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="hoja-dialogo-cuerpo">
          <div className="flex items-center justify-between gap-3 mb-5">
            <p className="titulo text-2xl">Más de Entrada</p>
            <button type="button" className="boton !min-h-11 !px-4" aria-label="Cerrar" data-cerrar-mas-entrada onClick={() => hoja.current?.close()}><Icono nombre="cerrar" /></button>
          </div>
          <div className="space-y-8">{children}</div>
        </div>
      </dialog>
    </>
  );
}
