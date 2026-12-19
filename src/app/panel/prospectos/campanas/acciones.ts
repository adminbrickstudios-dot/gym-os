"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

const sinLlave = { error: "Esta función no está prendida en tu gimnasio." };

export async function guardarCampana(nombre: string, canal: string, codigo: string): Promise<{ error?: string; codigo?: string }> {
  try {
    if (!(await llavePrendida("interesados_2"))) return sinLlave;
    const p = await contextoPanel();
    const cod = await rpc<string>("guardar_campana_interesados", { p_gimnasio_id: p.gimnasio.id, p_codigo: codigo.trim() || undefined as unknown as string, p_nombre: nombre, p_canal: canal, p_activa: true });
    revalidatePath("/panel/prospectos/campanas");
    return { codigo: cod };
  } catch (e) { return { error: (e as Error).message }; }
}

export async function pausarCampana(codigo: string, nombre: string, canal: string, activa: boolean): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("interesados_2"))) return sinLlave;
    const p = await contextoPanel();
    await rpc("guardar_campana_interesados", { p_gimnasio_id: p.gimnasio.id, p_codigo: codigo, p_nombre: nombre, p_canal: canal, p_activa: activa });
    revalidatePath("/panel/prospectos/campanas");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function guardarInversion(codigo: string, mes: string, monto: number): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("interesados_2"))) return sinLlave;
    const p = await contextoPanel();
    await rpc("guardar_inversion_campana", { p_gimnasio_id: p.gimnasio.id, p_codigo: codigo, p_mes: mes, p_monto: monto });
    revalidatePath("/panel/prospectos/campanas");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
