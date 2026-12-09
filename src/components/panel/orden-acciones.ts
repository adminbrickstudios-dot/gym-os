"use server";
// Vuelta 3: el orden que cada persona eligió para las listas largas (equipo.preferencias).
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export async function guardarOrden(lista: string, orden: string): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  try {
    await rpc("guardar_orden_lista", { p_gimnasio_id: panel.gimnasio.id, p_lista: lista, p_orden: orden });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/panel", "layout");
  return {};
}
