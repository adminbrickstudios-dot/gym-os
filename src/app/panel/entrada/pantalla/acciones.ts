"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

const sinLlave = { error: "Esta función no está prendida en tu gimnasio." };

export async function vincularPantalla(codigo: string, sedeId: string, nombre: string): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("puerta_2"))) return sinLlave;
    const p = await contextoPanel();
    await rpc("vincular_pantalla_puerta", { p_gimnasio_id: p.gimnasio.id, p_codigo: codigo.trim(), p_sede_id: sedeId, p_nombre: nombre.trim() || undefined });
    revalidatePath("/panel/entrada/pantalla");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function ajustarPantalla(id: string, reposo: number, sonido: boolean): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("puerta_2"))) return sinLlave;
    const p = await contextoPanel();
    await rpc("ajustar_pantalla_puerta", { p_gimnasio_id: p.gimnasio.id, p_id: id, p_reposo_segundos: reposo, p_sonido: sonido });
    revalidatePath("/panel/entrada/pantalla");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function desvincularPantalla(id: string): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("puerta_2"))) return sinLlave;
    const p = await contextoPanel();
    await rpc("desvincular_pantalla_puerta", { p_gimnasio_id: p.gimnasio.id, p_id: id });
    revalidatePath("/panel/entrada/pantalla");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
