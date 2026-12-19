"use server";
// Cantina 2 (etapa 15, llave cantina_2): combos, precio por cantidad, vencimientos. La base decide quién puede; acá solo se llama y se refresca.
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

type R = { error?: string };
const listo = (): R => { revalidatePath("/panel/cantina"); return {}; };
const falla = (e: unknown): R => ({ error: (e as Error).message });

export type ProductoC2 = { producto_id: string; nombre: string; precio: number; categoria: string | null; foto_path: string | null; codigo_barras: string | null; vence_en: string | null;
  es_combo: boolean; lleva_stock: boolean; desde: number | null; precio_cantidad: number | null };
export type Combo = { combo_id: string; nombre: string; precio: number; componentes: { producto_id: string; nombre: string; cantidad: number }[] | null };

export async function guardarCombo(comboId: string, componentes: { producto_id: string; cantidad: number }[]): Promise<R> {
  try { await rpc("guardar_combo", { p_combo_id: comboId, p_componentes: componentes }); return listo(); } catch (e) { return falla(e); }
}
export async function guardarPrecioCantidad(productoId: string, desde: number | null, precio: number | null): Promise<R> {
  try { await rpc("guardar_precio_cantidad", { p_producto_id: productoId, p_desde: desde, p_precio: precio }); return listo(); } catch (e) { return falla(e); }
}
export async function guardarVencimiento(productoId: string, vence: string | null): Promise<R> {
  try { await rpc("guardar_vencimiento_producto", { p_producto_id: productoId, p_vence: vence }); return listo(); } catch (e) { return falla(e); }
}

/** Para el carrito del mostrador: {producto_id: {desde, precio}}. Sin la llave o sin permiso, vacío (el carrito sigue como siempre). */
export async function preciosPorCantidad(): Promise<Record<string, { desde: number; precio: number }>> {
  try { const panel = await contextoPanel(); return await rpc("precios_cantidad", { p_gimnasio_id: panel.gimnasio.id }, { lectura: true }); } catch { return {}; }
}
