"use server";
import { revalidatePath } from "next/cache";
import { rpc } from "@/lib/panel/servidor";

/** Ítem 18: la meta propia del socio. La base decide quién puede (el socio o el equipo de su gimnasio) y valida el número. */
export async function guardarMetaSocio(socioId: string, meta: string): Promise<{ meta?: number; error?: string }> {
  try {
    const r = await rpc<{ meta: number }>("guardar_meta_socio", { p_socio_id: socioId, p_meta: meta.trim() ? Number(meta) : null });
    revalidatePath("/app"); revalidatePath("/app/resumen");
    return { meta: r.meta };
  } catch (e) { return { error: (e as Error).message }; }
}
