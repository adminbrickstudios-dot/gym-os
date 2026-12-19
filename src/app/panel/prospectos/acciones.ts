"use server";
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export async function cambiarEstado(id: string, estado: string): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  try {
    await rpc("actualizar_prospecto", { p_gimnasio_id: panel.gimnasio.id, p_prospecto_id: id, p_estado: estado, p_nota: null });
    revalidatePath("/panel/prospectos"); revalidatePath("/panel/socios");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** Vuelta 2: deja el hecho (contactado, contestó, vino, no le interesa con motivo, volver a nuevos). */
export async function anotarPaso(id: string, paso: string, motivo?: string): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  try {
    await rpc("anotar_prospecto", { p_gimnasio_id: panel.gimnasio.id, p_prospecto_id: id, p_paso: paso, p_motivo: motivo ?? null });
    revalidatePath("/panel/prospectos"); revalidatePath("/panel/socios");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function agregarProspecto(_: { error?: string; ok?: number }, form: FormData): Promise<{ error?: string; ok?: number }> {
  const panel = await contextoPanel();
  try {
    const quien = String(form.get("recomendado_por") ?? "").trim();
    let referido: string | null = null;
    if (quien) {
      const hallados = await rpc<{ socio_id: string }[]>("buscar_socios", { p_gimnasio_id: panel.gimnasio.id, p_texto: quien, p_limite: 2 });
      if (hallados.length !== 1) return { error: hallados.length === 0 ? "No hay un socio con ese nombre o DNI." : "Hay más de un socio así: escribí el DNI o el nombre completo." };
      referido = hallados[0].socio_id;
    }
    const detectada = String(form.get("campana_detectada") ?? "").trim();
    const campana = detectada || String(form.get("campana") ?? "").trim() || null;
    await rpc("crear_prospecto", {
      p_gimnasio_id: panel.gimnasio.id, p_nombre: String(form.get("nombre") ?? ""), p_telefono: String(form.get("telefono") ?? ""),
      p_interes: String(form.get("interes") ?? "") || null, p_origen: (detectada && String(form.get("origen_detectado") ?? "")) || String(form.get("origen") ?? "recepcion"), p_dni: String(form.get("dni") ?? "") || null,
      ...(campana ? { p_campana: campana } : {}), ...(referido ? { p_referido_por: referido } : {}),
    });
    revalidatePath("/panel/prospectos"); revalidatePath("/panel/socios");
    return { ok: Date.now() };
  } catch (e) { return { error: (e as Error).message }; }
}

/** FA-24: el invitado de un socio pasa a interesado (origen "referido"), con el WhatsApp que escribió la recepción. */
export async function invitadoAInteresado(invitadoId: string, whatsapp: string): Promise<{ error?: string }> {
  await contextoPanel();
  try {
    await rpc("invitado_a_interesado", { p_invitado_id: invitadoId, p_whatsapp: whatsapp });
    revalidatePath("/panel/prospectos"); revalidatePath("/panel/socios");
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** Interesados 3 (llave interesados_2): el código de campaña ("[A12]") que viene en el mensaje pegado, si es de este gimnasio. */
export async function detectarCampana(texto: string): Promise<{ codigo: string; nombre: string; origen: string } | null> {
  try {
    const panel = await contextoPanel();
    return await rpc<{ codigo: string; nombre: string; origen: string } | null>("campana_de_mensaje", { p_gimnasio_id: panel.gimnasio.id, p_texto: texto });
  } catch { return null; }
}
