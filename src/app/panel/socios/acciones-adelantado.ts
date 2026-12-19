"use server";
// Pago adelantado (etapa 15 · C7, llave planes_2): 3, 6 o 12 meses juntos con el descuento del plan. La base decide el total y el candado.
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import { sedeActiva } from "@/lib/panel/sede";

export type OpcionAdelantado = { meses: number; porcentaje: number; cuotas: number; sin_descuento: number; descuento: number; total: number };
export type OpcionesAdelantado = { opciones: OpcionAdelantado[]; ya_tiene: boolean; vigente_hasta?: string | null; plan?: string };

export async function opcionesAdelantado(socioId: string, medio: string): Promise<{ datos?: OpcionesAdelantado; error?: string }> {
  try {
    const panel = await contextoPanel();
    const { sede } = sedeActiva(panel, null);
    return { datos: await rpc<OpcionesAdelantado>("opciones_adelantado", { p_socio_id: socioId, p_sede_id: sede.id, p_medio: medio }, { lectura: true }) };
  } catch (e) { return { error: (e as Error).message }; }
}

export async function cobrarAdelantado(socioId: string, meses: number, medio: string): Promise<{ total?: number; cubre_hasta?: string | null; error?: string }> {
  try {
    const panel = await contextoPanel();
    const { sede } = sedeActiva(panel, null);
    let turno: string | null = null;
    if (medio === "efectivo") {
      const caja = await rpc<{ turno_id: string | null }>("caja_para_cobrar", { p_sede_id: sede.id }, { lectura: true });
      if (!caja.turno_id) return { error: "Para cobrar en efectivo tiene que haber una caja abierta en esta sede." };
      turno = caja.turno_id;
    }
    const r = await rpc<{ total: number; cubre_hasta: string | null; coberturas: number }>("cobrar_adelantado", { p_socio_id: socioId, p_sede_id: sede.id, p_meses: meses, p_medio: medio, p_turno_caja_id: turno });
    if (!r || !(r.coberturas > 0)) return { error: "El cobro no extendió la cobertura: revisalo antes de repetirlo." };
    revalidatePath(`/panel/socios/${socioId}`);
    return { total: r.total, cubre_hasta: r.cubre_hasta };
  } catch (e) { return { error: (e as Error).message }; }
}
