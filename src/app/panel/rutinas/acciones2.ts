"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export async function traerPlantilla(clave: string): Promise<{ error?: string; rutinaId?: string }> {
  try {
    if (!(await llavePrendida("rutinas_2"))) return { error: "Esta función no está prendida en tu gimnasio." };
    const p = await contextoPanel();
    const id = await rpc<string>("traer_plantilla_pase", { p_gimnasio_id: p.gimnasio.id, p_clave: clave });
    revalidatePath("/panel/rutinas");
    return { rutinaId: id };
  } catch (e) { return { error: (e as Error).message }; }
}

/** Etapa 15 · C11c (llave rutinas_2): a quiénes les llegaría una rutina y mandarla de una vez a un grupo, una clase o un plan. */
export type DestinoRutina = { socio_id: string; nombre: string };
export async function verDestinosRutina(tipo: string, valor: string): Promise<{ error?: string; socios?: DestinoRutina[] }> {
  const panel = await contextoPanel();
  try { return { socios: await rpc<DestinoRutina[]>("destinos_rutina", { p_gimnasio_id: panel.gimnasio.id, p_tipo: tipo, p_valor: valor }) }; } catch (e) { return { error: (e as Error).message }; }
}
export async function mandarRutina(rutinaId: string, tipo: string, valor: string, cambiarEn: string | null): Promise<{ error?: string; asignados?: number; omitidos?: number }> {
  try {
    const r = await rpc<{ asignados: number; omitidos: number }>("mandar_rutina", { p_rutina_id: rutinaId, p_tipo: tipo, p_valor: valor, p_cambiar_en: cambiarEn });
    revalidatePath("/panel/rutinas");
    return r;
  } catch (e) { return { error: (e as Error).message }; }
}
