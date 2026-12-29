// Vuelta grande 29/11 · ítems 2 y 3: un solo botón de acceso para todo el panel (Manejo, Inicio, "Más de Entrada", los accesos de cada
// panel). Grande: ícono de color, título y una línea de qué es. El press es CSS (:active), sin JS. Chico: una fila compacta.
import Link from "@/components/Enlace";
import type { CSSProperties } from "react";
import { Icono } from "@/components/ui/Icono";

// Ítem 4: `grupo` (Hoy, Socios, Plata, Gimnasio, Equipo) pinta el ícono con el color de ese grupo (--sec-<grupo>, de los tokens).
const colorGrupo = (grupo?: string): CSSProperties | undefined =>
  grupo ? ({ "--color-acceso": `var(--sec-${grupo.toLowerCase()})` } as CSSProperties) : undefined;

export function BotonAcceso({ href, emoji, titulo, linea, chico = false, grupo, ...data }: {
  href: string; emoji: string; titulo: string; linea?: string; chico?: boolean; grupo?: string; [k: `data-${string}`]: string | undefined;
}) {
  if (chico) {
    return (
      <Link href={href} className="boton-acceso boton-acceso-chico" style={colorGrupo(grupo)} data-grupo-acceso={grupo} {...data}>
        <span className="boton-acceso-icono text-xl" aria-hidden><Icono nombre={emoji} sistema /></span>
        <span className="font-semibold truncate">{titulo}</span>
      </Link>
    );
  }
  return (
    <Link href={href} className="boton-acceso" style={colorGrupo(grupo)} data-grupo-acceso={grupo} {...data}>
      <span className="boton-acceso-icono text-3xl" aria-hidden><Icono nombre={emoji} sistema /></span>
      <span className="min-w-0">
        <span className="block font-semibold text-lg leading-tight">{titulo}</span>
        {linea && <span className="block texto-suave text-[14px] leading-snug mt-0.5">{linea}</span>}
      </span>
    </Link>
  );
}
