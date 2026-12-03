"use client";
// Ítem 7 (2/12): el nombre de un socio en cualquier lista. Tocarlo abre "ver sin entrar" (PanelSocioLateral, por AbrirEnLateral) con las
// acciones rápidas: WhatsApp, Cobrar, Anotar entrada, Ficha y Copiar DNI. Con Ctrl/Cmd va a la ficha; si el rol no ve fichas, es texto.
import type { ReactNode } from "react";
import { LinkPanel } from "./LinkPanel";

export function NombreSocio({ id, children, className = "font-semibold hover:underline" }: { id: string; children: ReactNode; className?: string }) {
  return <LinkPanel href={`/panel/socios/${id}`} siNoEsta="texto" className={className} textoClassName={className.replace("hover:underline", "").trim()}>{children}</LinkPanel>;
}
