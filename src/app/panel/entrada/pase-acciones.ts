"use server";
// Vuelta 3: registrar la visita de Wellhub o TotalPass. La base decide; acá solo se busca al socio la primera vez.
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export type EstadoPase = { ok?: string; error?: string; falta_socio?: boolean; codigo?: string };

export async function entrarPorPase(_: EstadoPase, form: FormData): Promise<EstadoPase> {
  const panel = await contextoPanel();
  const codigo = String(form.get("codigo") ?? "").trim();
  const quien = String(form.get("socio") ?? "").trim();
  try {
    let socio: string | null = null;
    if (quien) {
      const hallados = await rpc<{ socio_id: string }[]>("buscar_socios", { p_gimnasio_id: panel.gimnasio.id, p_texto: quien, p_limite: 2 });
      if (hallados.length !== 1) return { codigo, falta_socio: true, error: hallados.length === 0 ? "No hay un socio con ese nombre o DNI." : "Hay más de un socio así: escribí el DNI o el nombre completo." };
      socio = hallados[0].socio_id;
    }
    const r = await rpc<{ nombre: string; texto: string; ya: boolean }>("registrar_pase_externo", {
      p_gimnasio_id: panel.gimnasio.id, p_proveedor: String(form.get("proveedor") ?? ""), p_codigo: codigo,
      p_sede_id: String(form.get("sede") ?? "") || null, ...(socio ? { p_socio_id: socio } : {}),
    });
    revalidatePath("/panel/entrada");
    return { ok: `${r.nombre}: ${r.texto}${r.ya ? " (ya estaba anotado hoy)" : ""}` };
  } catch (e) {
    const m = (e as Error).message;
    return { codigo, error: m, falta_socio: /todavía no está asignado/.test(m) };
  }
}
