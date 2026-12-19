"use server";
// Entrenar (etapa 15 · C11a, llave rutinas_2): las series que el celular tenía guardadas se mandan de a una; cada una lleva su id, así que reintentar no duplica.
import { rpc } from "@/lib/panel/servidor";

export type SerieCola = { id: string; dia: number; ejercicio_id: string; serie: number; peso: number | null; repeticiones: number | null };

/** Devuelve los ids que la base ya tiene (nuevos o repetidos) y los que fallaron con su motivo. */
export async function enviarSeries(socioId: string, series: SerieCola[]): Promise<{ listas: string[]; errores: { id: string; error: string }[] }> {
  const listas: string[] = []; const errores: { id: string; error: string }[] = [];
  for (const s of series) {
    try {
      await rpc("entrenar_serie", { p_socio_id: socioId, p_id: s.id, p_dia: s.dia, p_ejercicio_id: s.ejercicio_id, p_serie: s.serie, p_peso: s.peso, p_repeticiones: s.repeticiones });
      listas.push(s.id);
    } catch (e) { errores.push({ id: s.id, error: (e as Error).message }); }
  }
  return { listas, errores };
}
