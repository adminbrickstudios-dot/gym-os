"use server";
// Traé un amigo (etapa 15 · C8, llave trae_amigo): el beneficio al primer pago del amigo y las promos con desde y hasta. La base decide quién puede.
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export type BeneficioReferido = { modo: "apagado" | "dias" | "porcentaje"; valor: number; otorgados: { referente: string; amigo: string; tipo: string; valor: number; cupon: string | null; cuando: string }[] };

export async function guardarBeneficioReferido(modo: string, valor: number): Promise<{ error?: string }> {
  try {
    const panel = await contextoPanel();
    await rpc("guardar_beneficio_referido", { p_gimnasio_id: panel.gimnasio.id, p_modo: modo, p_valor: valor });
    revalidatePath("/panel/cupones");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function guardarPromo(d: { codigo: string; tipo: string; valor: number; desde: string; hasta: string; tope: number | null }): Promise<{ error?: string }> {
  try {
    const panel = await contextoPanel();
    await rpc("guardar_promo", { p_gimnasio_id: panel.gimnasio.id, p_codigo: d.codigo, p_tipo: d.tipo, p_valor: d.valor, p_desde: d.desde, p_hasta: d.hasta, p_tope_usos: d.tope });
    revalidatePath("/panel/cupones");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
