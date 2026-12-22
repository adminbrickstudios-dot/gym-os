"use server";
// Etapa 19 · papelera, elegir varios e importar: las mismas acciones para todas las listas (la base decide los permisos).
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import { TIPOS_LISTA, type ListaGimnasio, type TipoLista } from "./tipos";

type R<T> = { error?: string } & T;
const valido = (tipo: string): tipo is TipoLista => tipo in TIPOS_LISTA;
const mensaje = (e: unknown) => (e instanceof Error ? e.message : "No se pudo");

export async function cargarLista(tipo: string, papelera: boolean): Promise<R<{ lista?: ListaGimnasio }>> {
  if (!valido(tipo)) return { error: "Esa lista no existe" };
  try {
    const p = await contextoPanel();
    return { lista: await rpc<ListaGimnasio>("lista_gimnasio", { p_gimnasio_id: p.gimnasio.id, p_tipo: tipo, p_papelera: papelera }) };
  } catch (e) { return { error: mensaje(e) }; }
}

async function lote(funcion: "archivar_lote" | "restaurar_lote", tipo: string, ids: string[]): Promise<R<{ n?: number }>> {
  if (!valido(tipo)) return { error: "Esa lista no existe" };
  try {
    const p = await contextoPanel();
    const n = await rpc<number>(funcion, { p_gimnasio_id: p.gimnasio.id, p_tipo: tipo, p_ids: ids });
    revalidatePath(TIPOS_LISTA[tipo].ruta);
    return { n };
  } catch (e) { return { error: mensaje(e) }; }
}
export async function archivarLote(tipo: string, ids: string[]): Promise<R<{ n?: number }>> { return lote("archivar_lote", tipo, ids); }
export async function restaurarLote(tipo: string, ids: string[]): Promise<R<{ n?: number }>> { return lote("restaurar_lote", tipo, ids); }

export type FilaVista = { fila: number; ok: boolean; motivo: string | null; valores: Record<string, string | number | null> | null };
export async function vistaPreviaImportar(tipo: string, filas: Record<string, string>[]): Promise<R<{ vista?: FilaVista[] }>> {
  if (tipo !== "interesados" && tipo !== "productos") return { error: "Esa lista no se importa" };
  try {
    const p = await contextoPanel();
    return { vista: await rpc<FilaVista[]>("importar_vista_previa", { p_gimnasio_id: p.gimnasio.id, p_tipo: tipo, p_filas: filas }) };
  } catch (e) { return { error: mensaje(e) }; }
}
export async function confirmarImportar(tipo: string, filas: Record<string, string>[]): Promise<R<{ importadas?: number; omitidas?: number; ids?: string[] }>> {
  if (tipo !== "interesados" && tipo !== "productos") return { error: "Esa lista no se importa" };
  try {
    const p = await contextoPanel();
    const r = await rpc<{ importadas: number; omitidas: number; ids: string[] }>("importar_confirmar", { p_gimnasio_id: p.gimnasio.id, p_tipo: tipo, p_filas: filas });
    revalidatePath(TIPOS_LISTA[tipo].ruta);
    return r;
  } catch (e) { return { error: mensaje(e) }; }
}
