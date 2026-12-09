// Vuelta 3: los Interesados en CSV (se abre con Excel). Salen de la misma lista que se ve; sin permiso se dice, nunca un archivo vacío.
import { aCsv } from "@/lib/csv";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import type { Prospecto } from "../Prospectos";

export async function GET() {
  const panel = await contextoPanel();
  const g = { p_gimnasio_id: panel.gimnasio.id };
  try {
    await rpc("mi_orden_listas", g);   // la llave y el rol: apagada o sin permiso, error
    const lista = await rpc<(Prospecto & { telefono?: string | null; interes?: string | null; estado: string })[]>("prospectos_panel", g);
    const filas = lista.map((p) => [p.nombre, p.telefono ?? "", p.estado, p.origen, p.campana ?? "", p.interes ?? "", p.creado_en.slice(0, 10), p.ultimo_contacto?.slice(0, 10) ?? "", p.motivo ?? ""]);
    return new Response(aCsv(["Nombre", "Teléfono", "Estado", "Origen", "Campaña", "Qué le interesa", "Llegó", "Último contacto", "Motivo"], filas), {
      headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="interesados-${panel.gimnasio.slug}.csv"`, "cache-control": "no-store" },
    });
  } catch (e) {
    return new Response(`No se pudo exportar: ${(e as Error).message}`, { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}
