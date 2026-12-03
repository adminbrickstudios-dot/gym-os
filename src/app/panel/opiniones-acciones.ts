"use server";
import { revalidatePath } from "next/cache";
import { rpc } from "@/lib/panel/servidor";

/** Ítem 20: marcar que alguien habló con el socio que puso de 1 a 3. La base decide quién puede. */
export async function hablarOpinion(id: string): Promise<{ error?: string }> {
  try { await rpc("hablado_opinion", { p_id: id }); revalidatePath("/panel"); return {}; } catch (e) { return { error: (e as Error).message }; }
}
