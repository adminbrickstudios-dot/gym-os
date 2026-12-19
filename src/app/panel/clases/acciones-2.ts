"use server";
// Clases 2 (etapa 15 · C9, llave clases_2): mover arrastrando con Deshacer, cancelar un día o un feriado y avisar a los anotados. La base decide quién puede.
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

type R = { error?: string };
const listo = () => { revalidatePath("/panel/clases"); };
const falla = (e: unknown): R => ({ error: (e as Error).message });
export type PorAvisar = { clase_id: string; actividad: string; inicio: string; motivo: string | null; cancelada: boolean; anotados: number };
export type MensajeAnotado = { socio_id: string; nombre: string; telefono: string | null; mensaje: string };

export async function moverClase(claseId: string, inicio: string): Promise<R & { movimiento_id?: string }> {
  try { const r = await rpc<{ clase_id: string; movimiento_id: string }>("mover_clase_2", { p_clase_id: claseId, p_inicio: inicio }); listo(); return { movimiento_id: r.movimiento_id }; } catch (e) { return falla(e); }
}
export async function deshacerMover(movimientoId: string): Promise<R> {
  try { await rpc("deshacer_mover_clase_2", { p_movimiento_id: movimientoId }); listo(); return {}; } catch (e) { return falla(e); }
}
export async function cancelarDia(dia: string, motivo: string, feriado: boolean, sedeId: string | null): Promise<R & { canceladas?: number; anotados?: number; cierre_creado?: boolean; cierre_existente?: boolean }> {
  try {
    const panel = await contextoPanel();
    const r = await rpc<{ canceladas: number; anotados: number; cierre_creado: boolean; cierre_existente: boolean }>("cancelar_dia_clases", { p_gimnasio_id: panel.gimnasio.id, p_dia: dia, p_motivo: motivo, p_feriado: feriado, p_sede_id: sedeId });
    listo(); return r;
  } catch (e) { return falla(e); }
}
export async function avisarAnotados(claseId: string, texto: string): Promise<R & { mensajes?: MensajeAnotado[] }> {
  try { const r = await rpc<{ mensajes: MensajeAnotado[] }>("avisar_anotados_clase", { p_clase_id: claseId, p_texto: texto }); revalidatePath("/panel"); revalidatePath("/panel/clases/por-avisar"); return { mensajes: r.mensajes }; } catch (e) { return falla(e); }
}
