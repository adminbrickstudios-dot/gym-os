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

/** Etapa 17 · clase extra: una clase suelta fuera de la grilla (solo dueño y encargado; la base lo exige). */
export async function actividadesParaExtra(gimnasioId: string): Promise<{ lista?: { id: string; nombre: string }[]; error?: string }> {
  try { const a = await rpc<{ actividad_id: string; nombre: string; activa: boolean }[]>("actividades_gimnasio", { p_gimnasio_id: gimnasioId }); return { lista: a.filter((x) => x.activa !== false).map((x) => ({ id: x.actividad_id, nombre: x.nombre })) }; }
  catch (e) { return { error: (e as Error).message }; }
}
/** "2026-12-22T19:00" en la zona del gimnasio → instante UTC (sirve con o sin horario de verano). */
function instante(local: string, zona: string): string {
  const [f, h] = local.split("T"); const [a, m, d] = f.split("-").map(Number); const [hh, mm] = h.split(":").map(Number);
  const guess = Date.UTC(a, m - 1, d, hh, mm);
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: zona, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess));
  const g = (t: string) => Number(partes.find((x) => x.type === t)?.value);
  const visto = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
  return new Date(guess - (visto - guess)).toISOString();
}
export async function crearClaseExtra(sedeId: string, actividadId: string, inicioLocal: string, duracionMin: number, cupo: number | null): Promise<{ error?: string; id?: string }> {
  try {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(inicioLocal)) return { error: "Elegí el día y la hora." };
    const { gimnasio } = await contextoPanel();
    const inicio = instante(inicioLocal, gimnasio.zona_horaria);
    const id = await rpc<string>("crear_clase_extra", { p_sede_id: sedeId, p_actividad_id: actividadId, p_inicio: inicio, p_duracion_min: duracionMin, p_cupo: cupo });
    revalidatePath("/panel/clases"); return { id };
  } catch (e) { return { error: (e as Error).message }; }
}
/** Etapa 22 · mover eligiendo día y hora (la del gimnasio). */
export async function moverClaseA(claseId: string, inicioLocal: string): Promise<R & { movimiento_id?: string }> {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(inicioLocal)) return { error: "Elegí el día y la hora." };
  const { gimnasio } = await contextoPanel();
  return moverClase(claseId, instante(inicioLocal, gimnasio.zona_horaria));
}
