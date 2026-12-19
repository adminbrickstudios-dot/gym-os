"use server";
import { revalidatePath } from "next/cache";
import { llavePrendida } from "@/lib/panel/llaves";
import { rpc } from "@/lib/panel/servidor";

export type Historial = { desde: string; monto: number; medio_pago: string | null; sede: string | null; quien: string | null }[];
type Resp = { error?: string };
const con = async <T,>(f: () => Promise<T>): Promise<{ error?: string; dato?: T }> => {
  try { if (!(await llavePrendida("planes_2"))) return { error: "Esta función no está prendida en tu gimnasio." }; return { dato: await f() }; }
  catch (e) { return { error: (e as Error).message }; }
};

export async function duplicarPlan(planId: string): Promise<Resp> {
  const r = await con(() => rpc<string>("duplicar_plan", { p_plan_id: planId }));
  if (!r.error) revalidatePath("/panel/planes");
  return r.error ? { error: r.error } : {};
}

export async function detallePlan(planId: string): Promise<Resp & { historial?: Historial; descuentos?: Record<string, number> }> {
  const r = await con(async () => ({
    historial: await rpc<Historial>("historial_precios_plan", { p_plan_id: planId }),
    descuentos: await rpc<Record<string, number>>("descuentos_adelantado_plan", { p_plan_id: planId }),
  }));
  return r.error ? { error: r.error } : r.dato!;
}

export async function guardarAdelantado(planId: string, meses: number, porcentaje: number | null): Promise<Resp> {
  const r = await con(() => rpc("guardar_descuento_adelantado", { p_plan_id: planId, p_meses: meses, p_porcentaje: porcentaje }));
  return r.error ? { error: r.error } : {};
}
