"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { rpc } from "@/lib/panel/servidor";

export async function guardarBloquesTv(gimnasioId: string, tvId: string, bloques: string[], desde: string, hasta: string, rotar: number): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("tv_2"))) return { error: "Esta función no está prendida en tu gimnasio." };
    await rpc("configurar_tv_bloques_2", { p_gimnasio_id: gimnasioId, p_tv_id: tvId, p_bloques: bloques, p_noche_desde: desde || undefined, p_noche_hasta: hasta || undefined, p_rotar_segundos: rotar });
    revalidatePath("/panel/clases/tv");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

const sinLlave = { error: "Esta función no está prendida en tu gimnasio." };

/** Etapa 15 · C17: vincular la TV con el código de 6 dígitos que muestra. */
export async function vincularTvCodigo(gimnasioId: string, codigo: string, sedeId: string, nombre: string): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("tv_2"))) return sinLlave;
    await rpc("tv_vincular_codigo", { p_gimnasio_id: gimnasioId, p_codigo: codigo, p_sede_id: sedeId, p_nombre: nombre });
    revalidatePath("/panel/clases/tv");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function guardarPromoTv(gimnasioId: string, id: string | null, titulo: string, precio: string, hasta: string, imagen: string): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("tv_2"))) return sinLlave;
    const n = precio.trim() === "" ? null : Number(precio.replace(",", "."));
    if (n !== null && !Number.isFinite(n)) return { error: "El precio tiene que ser un número." };
    await rpc("guardar_tv_promo", { p_gimnasio_id: gimnasioId, p_id: id, p_titulo: titulo, p_precio: n, p_hasta: hasta || null, p_imagen_url: imagen || null });
    revalidatePath("/panel/clases/tv");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function quitarPromoTv(gimnasioId: string, id: string): Promise<{ error?: string }> {
  try {
    if (!(await llavePrendida("tv_2"))) return sinLlave;
    await rpc("quitar_tv_promo", { p_gimnasio_id: gimnasioId, p_id: id });
    revalidatePath("/panel/clases/tv");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
