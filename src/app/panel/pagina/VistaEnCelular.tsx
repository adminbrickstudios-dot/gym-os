"use client";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Etapa 23 · 4 · La vista de celular en la compu: la página se dibuja dentro de un marco de 390 px de ancho, para que responda como en un
 * teléfono (las medidas salen del ancho del marco, no de la ventana). Es el mismo componente que se publica.
 */
export function VistaEnCelular({ children }: { children: ReactNode }) {
  const [cuerpo, setCuerpo] = useState<HTMLElement | null>(null);
  const [marco, setMarco] = useState<HTMLIFrameElement | null>(null);
  useEffect(() => {
    const doc = marco?.contentDocument;
    if (!doc) return;
    for (const n of document.querySelectorAll('style, link[rel="stylesheet"]')) doc.head.appendChild(n.cloneNode(true));
    for (const a of document.documentElement.attributes) doc.documentElement.setAttribute(a.name, a.value);
    doc.body.className = document.body.className;
    setCuerpo(doc.body);
  }, [marco]);
  return (
    <div className="h-full flex justify-center" data-vista-celular>
      <iframe ref={setMarco} title="Tu página en un celular" className="w-[390px] h-full rounded-[var(--radio-grande)] border border-[var(--borde)]" />
      {cuerpo && createPortal(children, cuerpo)}
    </div>
  );
}
