// Vuelta grande 29/11 · ítems 2 y 3: un solo botón de acceso para todo el panel (Manejo, Inicio, "Más de Entrada", los accesos de cada
// panel). Grande: ícono de color, título y una línea de qué es. El press es CSS (:active), sin JS. Chico: una fila compacta.
import Link from "next/link";
import { Icono } from "@/components/ui/Icono";

export function BotonAcceso({ href, emoji, titulo, linea, chico = false, ...data }: {
  href: string; emoji: string; titulo: string; linea?: string; chico?: boolean; [k: `data-${string}`]: string | undefined;
}) {
  if (chico) {
    return (
      <Link href={href} className="boton-acceso boton-acceso-chico" {...data}>
        <span className="boton-acceso-icono text-xl" aria-hidden><Icono nombre={emoji} sistema /></span>
        <span className="font-semibold truncate">{titulo}</span>
      </Link>
    );
  }
  return (
    <Link href={href} className="boton-acceso" {...data}>
      <span className="boton-acceso-icono text-3xl" aria-hidden><Icono nombre={emoji} sistema /></span>
      <span className="min-w-0">
        <span className="block font-semibold text-lg leading-tight">{titulo}</span>
        {linea && <span className="block texto-suave text-[14px] leading-snug mt-0.5">{linea}</span>}
      </span>
    </Link>
  );
}
