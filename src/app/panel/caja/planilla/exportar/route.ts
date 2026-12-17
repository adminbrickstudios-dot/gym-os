// Etapa 3 · B.5: la planilla en CSV (se abre con Excel), "para el contador". Quién puede lo decide la base (planilla_caja: dueño y encargado).
import { aCsv } from "@/lib/csv";
import { sedeActiva } from "@/lib/panel/sede";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import { MEDIOS_PLANILLA, TIPOS, type Planilla } from "../tipos";

const fecha = (x: string | null) => (/^\d{4}-\d{2}-\d{2}$/.test(x ?? "") ? x! : null);

export async function GET(req: Request) {
  const panel = await contextoPanel();
  const sp = new URL(req.url).searchParams;
  let p: Planilla;
  try {
    const { sede } = sedeActiva(panel, sp.get("sede") ?? undefined);
    p = await rpc<Planilla>("planilla_caja", { p_sede_id: sede.id, p_desde: fecha(sp.get("desde")), p_hasta: fecha(sp.get("hasta")) });
  } catch (e) {
    return new Response(`No se pudo exportar: ${(e as Error).message}`, { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const cuando = new Intl.DateTimeFormat("es-AR", { timeZone: panel.gimnasio.zona_horaria, dateStyle: "short", timeStyle: "short" });
  const csv = aCsv(["Cuándo", "Tipo", "Concepto", "Socio", "Medio", "Monto", "Quién", "Estado"],
    p.filas.map((f) => [cuando.format(new Date(f.en)), TIPOS[f.tipo] ?? f.tipo, f.concepto, f.socio, f.medio ? MEDIOS_PLANILLA[f.medio] ?? f.medio : "A cuenta",
      Number(f.monto).toFixed(2).replace(".", ","), f.quien, f.anulada ? "Anulada" : f.pendiente ? "Por aprobar" : ""]));
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="planilla-${panel.gimnasio.slug}-${p.desde}-${p.hasta}.csv"`, "cache-control": "no-store" },
  });
}
