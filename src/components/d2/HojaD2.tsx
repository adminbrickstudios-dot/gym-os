"use client";
// Diseño 2 · una hoja (dialog nativo) con un botón-píldora que la abre: lo que no entra en la pantalla de 1366×657 sin scroll
// (avisos del dueño, cajas abiertas, ventas para anular…) vive acá, a un toque. Esc la cierra; lo de adentro no se desarma al cerrar.
import { useRef, type ReactNode } from "react";

export function HojaD2({ etiqueta, titulo, children, datos }: { etiqueta: ReactNode; titulo: string; children: ReactNode; datos?: Record<string, string> }) {
  const hoja = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="d2-st d2-toque" data-abrir-hoja-d2 {...datos} onClick={() => hoja.current?.showModal()}>{etiqueta}</button>
      <dialog ref={hoja} aria-label={titulo} data-hoja-d2 className="hoja-dialogo" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="hoja-dialogo-cuerpo d2">
          <div className="flex items-center justify-between gap-3 mb-5">
            <p className="d2-titulo">{titulo}</p>
            <button type="button" className="d2-pildora d2-toque" aria-label="Cerrar" data-cerrar-hoja-d2 onClick={() => hoja.current?.close()}>✕</button>
          </div>
          <div className="d2-extras" style={{ marginTop: 0 }}>{children}</div>
        </div>
      </dialog>
    </>
  );
}
