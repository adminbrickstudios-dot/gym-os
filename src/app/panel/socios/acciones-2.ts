"use server";
// Socios 2 (etapa 15, llave socios_2): cambio de plan en lote desde el próximo vencimiento, transferir de sede, consentimiento de WhatsApp y emergencia.
// La base decide quién puede y cuánto; acá solo se llama y se refresca.
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import { sedeActiva } from "@/lib/panel/sede";
import { llavePrendida } from "@/lib/panel/llaves";

type R = { error?: string };
const apagada = "Esta función no está prendida para este gimnasio.";

export async function planesParaLote(): Promise<{ planes?: { id: string; nombre: string }[]; error?: string }> {
  try {
    if (!(await llavePrendida("socios_2"))) return { error: apagada };
    const panel = await contextoPanel();
    const { sede } = sedeActiva(panel, "");
    const p = await rpc<{ plan_id: string; nombre: string }[]>("planes_para_alta", { p_sede_id: sede.id });
    return { planes: p.map((x) => ({ id: x.plan_id, nombre: x.nombre })) };
  } catch (e) { return { error: (e as Error).message }; }
}

export async function programarCambioPlanLote(planId: string, ids: string[]): Promise<{ programados: number; saltados: { socio_id: string; motivo: string }[]; plan?: string; error?: string }> {
  try {
    if (!(await llavePrendida("socios_2"))) return { programados: 0, saltados: [], error: apagada };
    const panel = await contextoPanel();
    const r = await rpc<{ programados: number; saltados: { socio_id: string; motivo: string }[]; plan: string }>("programar_cambio_plan_lote", { p_gimnasio_id: panel.gimnasio.id, p_plan_id: planId, p_socios: [...new Set(ids)] });
    revalidatePath("/panel/socios");
    return r;
  } catch (e) { return { programados: 0, saltados: [], error: (e as Error).message }; }
}

export type CambioProgramado = { id: string; socio_id: string; socio: string; plan: string; aplicar_desde: string; error: string | null };
export async function cambiosProgramados(): Promise<{ lista?: CambioProgramado[]; error?: string }> {
  try { const panel = await contextoPanel(); return { lista: await rpc<CambioProgramado[]>("cambios_plan_programados_gimnasio", { p_gimnasio_id: panel.gimnasio.id }) }; }
  catch (e) { return { error: (e as Error).message }; }
}
export async function anularCambioProgramado(id: string): Promise<R> {
  try { const panel = await contextoPanel(); await rpc("anular_cambio_plan_programado", { p_gimnasio_id: panel.gimnasio.id, p_id: id }); revalidatePath("/panel/socios"); return {}; }
  catch (e) { return { error: (e as Error).message }; }
}

export async function transferirSede(socioId: string, sedeId: string, motivo: string): Promise<R> {
  try { await rpc("transferir_sede_socio", { p_socio_id: socioId, p_sede_id: sedeId, p_motivo: motivo || null }); revalidatePath(`/panel/socios/${socioId}`); return {}; }
  catch (e) { return { error: (e as Error).message }; }
}
export async function consentimientoWhatsapp(socioId: string, acepta: boolean): Promise<R> {
  try { await rpc("registrar_consentimiento_whatsapp", { p_socio_id: socioId, p_acepta: acepta }); revalidatePath(`/panel/socios/${socioId}`); return {}; }
  catch (e) { return { error: (e as Error).message }; }
}

/** Para la ficha rápida (también la ve el profe). Sin la llave o sin permiso devuelve null: la ficha rápida sigue como siempre. */
export async function contactoEmergencia(socioId: string): Promise<{ nombre: string | null; telefono: string | null } | null> {
  try {
    if (!(await llavePrendida("socios_2"))) return null;
    const r = await rpc<{ nombre: string | null; telefono: string | null; hay: boolean }>("contacto_emergencia_socio", { p_socio_id: socioId }, { lectura: true });
    return r.hay ? { nombre: r.nombre, telefono: r.telefono } : null;
  } catch { return null; }
}
