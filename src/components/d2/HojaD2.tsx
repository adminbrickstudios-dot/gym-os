"use client";
// Diseño 2 · una hoja (dialog nativo) con un botón-píldora que la abre: lo que no entra en la pantalla de 1366×657 sin scroll
// (avisos del dueño, cajas abiertas, ventas para anular…) vive acá, a un toque. Esc la cierra; lo de adentro no se desarma al cerrar.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icono } from "@/components/ui/Icono";

export function HojaD2({ etiqueta, titulo, children, datos, enLugar = false, abierta = false }: { enLugar?: boolean; abierta?: boolean; etiqueta: ReactNode; titulo: string; children: ReactNode; datos?: Record<string, string> }) {
  const hoja = useRef<HTMLDialogElement>(null);
  // El botón se dibuja en el hueco de la cabecera (data-slot-hoja-d2), para no sumar alto a la pantalla; sin hueco, queda donde está.
  const [hueco, setHueco] = useState<Element | null>(null);
  useEffect(() => { if (!enLugar) setHueco(document.querySelector("[data-slot-hoja-d2]")); }, [enLugar]);
  // Llegó con un pedido en la dirección (por ejemplo ?accion=plata): la hoja ya está abierta.
  useEffect(() => { if (abierta && hoja.current && !hoja.current.open) hoja.current.showModal(); }, [abierta]);
  const boton = <button type="button" className="d2-st d2-toque" data-abrir-hoja-d2 {...datos} onClick={() => hoja.current?.showModal()}>{etiqueta}</button>;
  return (
    <>
      {hueco ? createPortal(boton, hueco) : boton}
      <dialog ref={hoja} aria-label={titulo} data-hoja-d2 className="hoja-dialogo" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="hoja-dialogo-cuerpo d2">
          <div className="flex items-center justify-between gap-3 mb-5">
            <p className="d2-titulo">{titulo}</p>
            <button type="button" className="d2-pildora d2-toque" aria-label="Cerrar" data-cerrar-hoja-d2 onClick={() => hoja.current?.close()}><Icono nombre="cerrar" /></button>
          </div>
          <div className="d2-extras" style={{ marginTop: 0 }}>{children}</div>
        </div>
      </dialog>
    </>
  );
}
