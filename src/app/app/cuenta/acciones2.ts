"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { rpc } from "@/lib/panel/servidor";

const sinLlave = { error: "Esta función no está prendida en tu gimnasio." };

export async function guardarEmergencia(socioId: string, nombre: string, telefono: string): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("app_2"))) return sinLlave;
    await rpc("guardar_contacto_emergencia", { p_socio_id: socioId, p_nombre: nombre, p_telefono: telefono });
    revalidatePath("/app/cuenta");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function guardarWhatsapp(socioId: string, acepta: boolean): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("app_2"))) return sinLlave;
    await rpc("guardar_consentimiento_whatsapp", { p_socio_id: socioId, p_acepta: acepta });
    revalidatePath("/app/cuenta");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function guardarSalirRanking(socioId: string, sale: boolean): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("tv_2"))) return { error: "Esta función no está prendida en tu gimnasio." };
    await rpc("guardar_salir_ranking", { p_socio_id: socioId, p_sale: sale });
    revalidatePath("/app/cuenta");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
