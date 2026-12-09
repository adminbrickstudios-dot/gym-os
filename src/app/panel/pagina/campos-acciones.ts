"use server";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export async function guardarCamposAlta(c: { dni: boolean; nacimiento: boolean; mail: boolean }): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  try {
    await rpc("guardar_campos_alta", { p_gimnasio_id: panel.gimnasio.id, p_dni: c.dni, p_nacimiento: c.nacimiento, p_mail: c.mail });
    return {};
  } catch (e) {
    return { error: (e as Error).message };
  }
}
