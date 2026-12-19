"use server";
import { revalidatePath } from "next/cache";
import { leerMonto } from "@/lib/formato";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import { errorSiHaySalud } from "@/lib/salud";

type Resp = { error?: string };
const hacer = async <T,>(f: () => Promise<T>): Promise<{ error?: string; dato?: T }> => {
  try {
    if (!(await llavePrendida("cantina"))) return { error: "La Cantina no está prendida en este gimnasio." };
    const dato = await f(); revalidatePath("/panel/cantina"); return { dato };
  } catch (e) { return { error: (e as Error).message }; }
};
const entero = (v: FormDataEntryValue | null) => { const n = Number(String(v ?? "").replace(/\D/g, "")); return Number.isFinite(n) ? n : 0; };

export async function registrarMerma(d: FormData): Promise<Resp> {
  const motivo = String(d.get("motivo") ?? "");
  const sal = errorSiHaySalud(motivo); if (sal) return { error: sal };
  const r = await hacer(() => rpc("registrar_merma", { p_producto_id: String(d.get("producto") ?? ""), p_cantidad: entero(d.get("cantidad")), p_causa: String(d.get("causa") ?? ""), p_motivo: motivo || null }));
  return r.error ? { error: r.error } : {};
}

export async function llegoMercaderia(d: FormData): Promise<Resp & { costo?: number; stock?: number }> {
  const costo = leerMonto(String(d.get("costo") ?? ""));
  if (Number.isNaN(costo)) return { error: "No entiendo el costo: escribilo como 1.250 o 1250,50" };
  const r = await hacer(() => rpc<{ stock: number; costo: number }>("llego_mercaderia", { p_producto_id: String(d.get("producto") ?? ""), p_cantidad: entero(d.get("cantidad")), p_costo_unitario: costo, p_proveedor_id: String(d.get("proveedor") ?? "") || null }));
  return r.error ? { error: r.error } : { costo: Number(r.dato?.costo), stock: Number(r.dato?.stock) };
}

export async function guardarProveedor(d: FormData): Promise<Resp> {
  const r = await hacer(async () => {
    const p = await contextoPanel();
    const dias = String(d.get("dias") ?? "").trim();
    return rpc("guardar_proveedor_cantina", { p_gimnasio_id: p.gimnasio.id, p_id: String(d.get("id") ?? "") || null, p_nombre: String(d.get("nombre") ?? ""), p_telefono: String(d.get("telefono") ?? "") || null,
      p_contacto: String(d.get("contacto") ?? "") || null, p_que_compro: String(d.get("que") ?? "") || null, p_dias_entrega: dias === "" ? null : entero(dias) });
  });
  return r.error ? { error: r.error } : {};
}

export async function contarStockProductos(filas: { id: string; contado: number }[]): Promise<Resp & { hechos?: number }> {
  if (filas.length === 0 || filas.length > 300) return { error: "Elegí entre 1 y 300 productos." };
  let hechos = 0;
  const r = await hacer(async () => { for (const f of filas) { await rpc("contar_stock", { p_producto_id: f.id, p_contado: f.contado }); hechos++; } return hechos; });
  return r.error ? { error: hechos ? `Se ajustaron ${hechos} y se cortó: ${r.error}` : r.error, hechos } : { hechos };
}

export async function aplicarListaPrecios(items: { producto_id: string; costo: number }[]): Promise<Resp & { lote?: string; cambiados?: number }> {
  const r = await hacer(async () => { const p = await contextoPanel(); revalidatePath("/panel/vender"); return rpc<{ lote_id: string; cambiados: number }>("aplicar_lista_precios", { p_gimnasio_id: p.gimnasio.id, p_items: items }); });
  return r.error ? { error: r.error } : { lote: r.dato?.lote_id, cambiados: r.dato?.cambiados };
}

export async function deshacerListaPrecios(lote: string): Promise<Resp & { restaurados?: number; omitidos?: number }> {
  const r = await hacer(async () => { revalidatePath("/panel/vender"); return rpc<{ restaurados: number; omitidos: number }>("deshacer_lista_precios", { p_lote_id: lote }); });
  return r.error ? { error: r.error } : { restaurados: r.dato?.restaurados, omitidos: r.dato?.omitidos };
}
