"use client";
import { useEffect } from "react";
import { Icono } from "@/components/ui/Icono";

/** Imprime lo que se ve (la hoja .recibo-hoja); con `auto` abre la impresión al llegar. */
export function BotonImprimir({ auto = false, texto = "Imprimir" }: { auto?: boolean; texto?: string }) {
  useEffect(() => { if (auto) { const t = setTimeout(() => window.print(), 400); return () => clearTimeout(t); } }, [auto]);
  return <button type="button" className="boton boton-chico" data-no-imprimir data-imprimir onClick={() => window.print()}><Icono nombre="documento" /> {texto}</button>;
}
