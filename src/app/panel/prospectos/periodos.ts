// Vuelta 2 (8/12) · lo que comparten la pantalla de Interesados y su carga: períodos y palabras.
import { hoyEnZona } from "@/lib/landing-estilo";

export type DatosEmbudo = {
  llegaron: number; hablamos: number; vinieron: number; socios: number;
  por_origen: { origen: string; campana: string | null; llegaron: number; socios: number }[];
  no_vinieron: { motivo: string; cantidad: number }[];
  respuesta: { horas_mediana: number | null; medidos: number; sin_contestar: number };
};
export type Periodo = { clave: "semana" | "mes" | "elegido"; desde: string; hasta: string };

export const ORIGEN: Record<string, string> = {
  pagina: "Página", instagram: "Instagram", facebook: "Facebook", anuncio: "Anuncio", referido: "Recomendado", recepcion: "Mostrador", whatsapp: "WhatsApp", otro: "Otro",
};
export const MOTIVOS: [string, string][] = [
  ["precio", "El precio"], ["horarios", "Los horarios"], ["lejos", "Le queda lejos"], ["otro_gimnasio", "Se fue a otro gimnasio"], ["no_contesta", "No contesta"], ["otro", "Otro motivo"],
];

const DIA = /^\d{4}-\d{2}-\d{2}$/;

/** Esta semana (desde el lunes), este mes o las fechas elegidas, en días del gimnasio. */
export function periodoDe(zona: string, sp: { periodo?: string; desde?: string; hasta?: string }, ahora = new Date()): Periodo {
  const hoy = hoyEnZona(zona, ahora);
  if (sp.periodo === "elegido" && DIA.test(sp.desde ?? "") && DIA.test(sp.hasta ?? "") && sp.desde! <= sp.hasta!) {
    return { clave: "elegido", desde: sp.desde!, hasta: sp.hasta! };
  }
  if (sp.periodo === "semana") {
    const d = new Date(`${hoy}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return { clave: "semana", desde: d.toISOString().slice(0, 10), hasta: hoy };
  }
  return { clave: "mes", desde: `${hoy.slice(0, 8)}01`, hasta: hoy };
}
