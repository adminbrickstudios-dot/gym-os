// Pase 2.0 · organización (29/11): lo que le falta a la página publicada del gimnasio para que alguien sepa dónde queda, cuándo abre y
// cómo escribir. Se mira la página y la agenda que ya ve la gente (las dos en caché, no suman viajes a la base). Cada falta lleva a donde se
// completa en Configuración. No se inventa nada: solo se avisa.
import type { Agenda } from "@/lib/horarios";
import type { Landing } from "@/lib/landing";

export type FaltaPagina = { clave: "direccion" | "horario" | "whatsapp"; texto: string; href: string };

export function faltasDePagina(landing: Landing | null, agenda: Agenda | null): FaltaPagina[] {
  if (!landing || !landing.publicada) return [];
  const faltas: FaltaPagina[] = [];
  if (!landing.sedes?.some((s) => (s.direccion ?? "").trim() !== "")) faltas.push({ clave: "direccion", texto: "la dirección", href: "/panel/configuracion?pestana=gimnasio#sedes" });
  if (!agenda || !agenda.sedes.some((s) => s.franjas.length > 0 || (s.texto ?? "").trim() !== "")) faltas.push({ clave: "horario", texto: "el horario", href: "/panel/configuracion?pestana=horarios" });
  if (!(landing.contacto?.whatsapp ?? "").trim()) faltas.push({ clave: "whatsapp", texto: "el WhatsApp", href: "/panel/configuracion?pestana=gimnasio#datos-gimnasio" });
  return faltas;
}
