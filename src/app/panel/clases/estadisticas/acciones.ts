"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export async function copiarSemana(sedeId: string, desde: string, hacia: string): Promise<{ error?: string; copiadas?: number }> {
  try {
    if (!(await llavePrendida("clases_2"))) return { error: "Esta función no está prendida en tu gimnasio." };
    const p = await contextoPanel();
    const n = await rpc<number>("copiar_semana_clases", { p_gimnasio_id: p.gimnasio.id, p_sede_id: sedeId, p_desde: desde, p_hacia: hacia });
    revalidatePath("/panel/clases"); revalidatePath("/panel/clases/grilla");
    return { copiadas: Number(n) };
  } catch (e) { return { error: (e as Error).message }; }
}
