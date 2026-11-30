"use server";
// Vuelta grande 29/11 · ítem 2: el dueño elige qué va en el lateral para cada rol (guardar_lateral valida y exige ser dueño).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

export async function guardarLateral(datos: FormData): Promise<void> {
  const panel = await contextoPanel();
  const rol = String(datos.get("rol") ?? "");
  const volver = datos.get("volver") === "si";
  const bloques = datos.getAll("bloque").map(String);
  let error = "";
  try {
    await rpc("guardar_lateral", { p_gimnasio_id: panel.gimnasio.id, p_rol: rol, p_bloques: volver ? null : bloques });
  } catch (e) { error = (e as Error).message; }
  revalidatePath("/panel", "layout");
  redirect(`/panel/manejo?rol=${encodeURIComponent(rol)}${error ? `&error=${encodeURIComponent(error)}` : "&guardado=1"}#lateral`);
}
