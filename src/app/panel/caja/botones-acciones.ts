"use server";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import type { Botones } from "./botones";

export async function guardarBotones(b: Botones): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  try {
    await rpc("guardar_botones_caja", { p_gimnasio_id: panel.gimnasio.id, p_orden: b.orden, p_ocultos: b.ocultos });
    return {};
  } catch (e) {
    return { error: (e as Error).message };
  }
}
