"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { rpc } from "@/lib/panel/servidor";

const sinLlave = { error: "Esta función no está prendida en tu gimnasio." };
const refrescar = () => { revalidatePath("/app/rutina"); revalidatePath("/panel/rutinas/socio"); };

export async function ponerObjetivo(socioId: string, tipo: string, texto: string, ejercicioId: string | null, meta: number | null): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("rutinas_2"))) return sinLlave;
    await rpc("crear_objetivo", { p_socio_id: socioId, p_tipo: tipo, p_texto: texto.trim() || undefined, p_ejercicio_id: ejercicioId ?? undefined, p_meta: meta ?? undefined });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function sacarObjetivo(objetivoId: string): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("rutinas_2"))) return sinLlave;
    await rpc("quitar_objetivo", { p_objetivo_id: objetivoId });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
