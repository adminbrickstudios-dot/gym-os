"use client";
import { useState, type ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";

/** "Mostrar mi QR": arranca abierto si todavía no puede entrar, y queda como lo dejó el socio: al pagar, la pantalla se actualiza sola y no se le cierra el QR que está mirando. */
export function QrDesplegable({ abierto, titulo, children }: { abierto: boolean; titulo: string; children: ReactNode }) {
  const [abre, setAbre] = useState(abierto);
  return (
    <details className="d2-app-qr" open={abre} onToggle={(e) => setAbre(e.currentTarget.open)} data-abrir-qr>
      <summary className="d2-toque"><Icono nombre="llave" /> {titulo}</summary>
      {children}
    </details>
  );
}
