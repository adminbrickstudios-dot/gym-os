"use server";
// Vuelta 3: notas del equipo en una clase, un turno de caja o un gasto. La base decide quién puede.
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export type Nota = { id: string; texto: string; autor: string; creada_en: string };
export type RespuestaNotas = { notas?: Nota[]; error?: string };

export async function notas(sobre: string, sobreId: string, cambio?: { agregar?: string; sacar?: string }): Promise<RespuestaNotas> {
  const panel = await contextoPanel();
  const g = panel.gimnasio.id;
  try {
    if (cambio?.agregar != null) await rpc("agregar_nota_sobre", { p_gimnasio_id: g, p_sobre: sobre, p_sobre_id: sobreId, p_texto: cambio.agregar });
    if (cambio?.sacar) await rpc("anular_nota_sobre", { p_gimnasio_id: g, p_nota_id: cambio.sacar });
    return { notas: await rpc<Nota[]>("notas_de", { p_gimnasio_id: g, p_sobre: sobre, p_sobre_id: sobreId }) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
