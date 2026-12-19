"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { rpc } from "@/lib/panel/servidor";

export async function guardarBloquesTv(gimnasioId: string, tvId: string, bloques: string[], desde: string, hasta: string, rotar: number): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("tv_2"))) return { error: "Esta función no está prendida en tu gimnasio." };
    await rpc("configurar_tv_bloques", { p_gimnasio_id: gimnasioId, p_tv_id: tvId, p_bloques: bloques, p_noche_desde: desde || undefined, p_noche_hasta: hasta || undefined, p_rotar_segundos: rotar });
    revalidatePath("/panel/clases/tv");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
