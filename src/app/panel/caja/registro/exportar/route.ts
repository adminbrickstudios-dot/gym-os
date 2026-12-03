// Ítem 13 · El registro de caja en CSV (se abre con Excel), con los mismos filtros que la pantalla. Quién puede lo decide la base
// (registro_caja: dueño y encargado); sin permiso, se dice. Los montos salen tal cual de la base: acá no se suma nada.
import { aCsv } from "@/lib/csv";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

type Mov = { en: string; que: string; medio: string; monto: number; estado: string | null; quien: string | null; caja: string | null; socio: string | null; detalle: string | null };
const plata = (n: number) => Number(n).toFixed(2).replace(".", ",");
const fecha = (x: string | null) => (/^\d{4}-\d{2}-\d{2}$/.test(x ?? "") ? x! : null);
const texto = (m: string, status: number) => new Response(m, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function GET(req: Request) {
  const panel = await contextoPanel();
  const sp = new URL(req.url).searchParams;
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria }).format(new Date());
  const desde = fecha(sp.get("desde")) ?? hoy, hasta = fecha(sp.get("hasta")) ?? hoy;
  const quien = /^[0-9a-f-]{36}$/.test(sp.get("quien") ?? "") ? sp.get("quien") : null;
  let movs: Mov[];
  try {
    movs = await rpc<Mov[]>("registro_caja", { p_gimnasio_id: panel.gimnasio.id, p_desde: desde, p_hasta: hasta, p_que: sp.get("que") || null, p_quien: quien });
  } catch (e) {
    return texto(`No se pudo exportar: ${(e as Error).message}`, 403);
  }
  const hora = new Intl.DateTimeFormat("es-AR", { timeZone: panel.gimnasio.zona_horaria, dateStyle: "short", timeStyle: "short" });
  const csv = aCsv(["Cuándo", "Qué", "Medio", "Monto", "Estado", "Quién", "Caja", "Socio", "Detalle"],
    movs.map((m) => [hora.format(new Date(m.en)), m.que, m.medio, plata(m.monto), m.estado, m.quien ?? "El sistema", m.caja, m.socio, m.detalle]));
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="caja-${panel.gimnasio.slug}-${desde}-${hasta}.csv"`, "cache-control": "no-store" },
  });
}
