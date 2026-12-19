"use server";
// Pase 2.0 · organización (26/11): tildar a mano lo que no tiene un hecho propio ("ya lo llamé", un interesado escrito) y deshacer el último.
// La base exige la llave y el rol, y no deja tildar a mano lo que sale de un hecho (cobro, aviso, respuesta, tarea). Deshacer = anular.
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export async function tildarHecho(referencia: string, texto: string): Promise<{ error?: string }> {
  try {
    const panel = await contextoPanel();
    await rpc<string>("tildar_hecho", { p_gimnasio_id: panel.gimnasio.id, p_referencia: referencia, p_texto: texto });
    revalidatePath("/panel/bloque/hoy");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function deshacerUltimoHecho(): Promise<{ error?: string }> {
  try {
    const panel = await contextoPanel();
    await rpc<string>("deshacer_ultimo_hecho", { p_gimnasio_id: panel.gimnasio.id });
    revalidatePath("/panel/bloque/hoy");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** Etapa 5 (llave hoy_2) · «¿Qué te dijo?»: Va a pagar el… / Respondió / No contestó (vuelve en N días) / Se da de baja (con motivo). */
export type Respuesta = { resultado: "va_a_pagar" | "respondio" | "no_contesto" | "se_da_de_baja"; fecha?: string; dias?: number; motivo?: string };
export async function anotarRespuesta(socioId: string, r: Respuesta): Promise<{ error?: string }> {
  try {
    const panel = await contextoPanel();
    await rpc<string>("anotar_respuesta_aviso", { p_gimnasio_id: panel.gimnasio.id, p_socio_id: socioId, p_resultado: r.resultado, p_fecha: r.fecha, p_dias: r.dias, p_motivo: r.motivo });
    revalidatePath("/panel/bloque/hoy");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** Cuántos días no se vuelve a avisar a quien ya se avisó (dueño o encargado). */
export async function guardarNoMolestar(dias: number): Promise<{ error?: string }> {
  try {
    const panel = await contextoPanel();
    await rpc<void>("guardar_ajustes_hoy", { p_gimnasio_id: panel.gimnasio.id, p_no_molestar_dias: dias });
    revalidatePath("/panel/bloque/hoy");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}
