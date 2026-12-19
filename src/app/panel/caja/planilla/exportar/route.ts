// Etapa 3 · B.5: la planilla en Excel (.xlsx, con los montos como números) o en CSV (?formato=csv), "para el contador". Quién puede lo decide la base (planilla_caja: dueño y encargado).
import { aCsv } from "@/lib/csv";
import { aXlsx } from "@/lib/xlsx";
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
  const filas = p.filas.map((f) => [cuando.format(new Date(f.en)), TIPOS[f.tipo] ?? f.tipo, f.concepto, f.socio, f.medio ? MEDIOS_PLANILLA[f.medio] ?? f.medio : "A cuenta", Number(f.monto), f.quien, f.anulada ? "Anulada" : f.pendiente ? "Por aprobar" : ""]);
  const base = `planilla-${panel.gimnasio.slug}-${p.desde}-${p.hasta}`;
  if (sp.get("formato") !== "csv") {
    return new Response(Buffer.from(aXlsx("Planilla", ["Cuándo", "Tipo", "Concepto", "Socio", "Medio", "Monto", "Quién", "Estado"], filas)), {
      headers: { "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "content-disposition": `attachment; filename="${base}.xlsx"`, "cache-control": "no-store" },
    });
  }
  const csv = aCsv(["Cuándo", "Tipo", "Concepto", "Socio", "Medio", "Monto", "Quién", "Estado"], filas.map((f) => f.map((x, i) => (i === 5 ? (x as number).toFixed(2).replace(".", ",") : String(x ?? "")))));
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${base}.csv"`, "cache-control": "no-store" },
  });
}
