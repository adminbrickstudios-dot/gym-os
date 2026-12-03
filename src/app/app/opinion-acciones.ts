"use server";
import { rpc } from "@/lib/panel/servidor";

/** Ítem 20: la opinión del socio sobre la clase (1 a 5, o null = "Ahora no"). La base valida que vino y que es una sola vez. */
export async function opinarClase(socioId: string, claseId: string, puntaje: number | null): Promise<{ link_resena?: string | null; error?: string }> {
  try { return await rpc<{ link_resena: string | null }>("opinar_clase", { p_socio_id: socioId, p_clase_id: claseId, p_puntaje: puntaje }); }
  catch (e) { return { error: (e as Error).message }; }
}
