"use server";
// Vuelta 3: cambiar una sola clase sin tocar la serie. La hora viene en la del gimnasio.
import { redirect } from "next/navigation";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

/** "2026-12-10T19:00" en la zona del gimnasio → instante. */
function enZona(local: string, zona: string) {
  const base = new Date(local + ":00Z").getTime();
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zona, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(new Date(base)).map((x) => [x.type, x.value]));
  const alla = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  return new Date(base - (alla - base)).toISOString();
}

export async function cambiarClase(claseId: string, _: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  const cuando = String(form.get("cuando") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(cuando)) return { error: "Elegí el día y la hora." };
  const cupo = String(form.get("cupo") ?? "").trim();
  let nueva: string;
  try {
    nueva = await rpc<string>("cambiar_clase", {
      p_clase_id: claseId, p_inicio: enZona(cuando, panel.gimnasio.zona_horaria), p_minutos: Number(form.get("minutos")),
      p_cupo: cupo ? Number(cupo) : null, p_profe_id: String(form.get("profe") ?? "") || null,
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(`/panel/clases/${nueva}`);
}
