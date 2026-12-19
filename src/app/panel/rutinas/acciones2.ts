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
