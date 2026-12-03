"use server";
import { rpc } from "@/lib/panel/servidor";
import type { Preferencias } from "./PreferenciasAvisos";

/** Ítem 21: guarda lo que el socio eligió. La base decide que sea el propio socio y saca "clases" de sus dispositivos si lo apagó. */
export async function guardarPreferencias(socioId: string, p: Preferencias): Promise<{ preferencias?: Preferencias; error?: string }> {
  try {
    return { preferencias: await rpc<Preferencias>("guardar_avisos_preferencias", { p_socio_id: socioId, p_clases: p.clases, p_vencimiento: p.vencimiento, p_novedades: p.novedades }) };
  } catch (e) { return { error: (e as Error).message }; }
}
