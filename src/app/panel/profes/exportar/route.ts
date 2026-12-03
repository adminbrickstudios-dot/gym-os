// Ítem 13 · Sueldos del mes en CSV (para el contador). Lo arma la base (liquidacion_profes: el dueño, y el encargado si el dueño lo
// permitió); sin permiso, se dice. Los importes salen tal cual de la base: acá no se suma nada.
import { aCsv } from "@/lib/csv";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import type { FilaProfe } from "../Liquidacion";

const plata = (n: number | undefined) => Number(n ?? 0).toFixed(2).replace(".", ",");

export async function GET(req: Request) {
  const panel = await contextoPanel();
  const mes = new URL(req.url).searchParams.get("mes") ?? "";
  if (!/^\d{4}-\d{2}$/.test(mes)) return new Response("Pedí ?mes=AAAA-MM", { status: 400, headers: { "content-type": "text/plain; charset=utf-8" } });
  let r: { profes: FilaProfe[] };
  try {
    r = await rpc<{ profes: FilaProfe[] }>("liquidacion_profes", { p_gimnasio_id: panel.gimnasio.id, p_mes: `${mes}-01` });
  } catch (e) {
    return new Response(`No se pudo exportar: ${(e as Error).message}`, { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const csv = aCsv(["Persona", "Rol", "Forma de pago", "Valor", "Clases", "Presentes", "Horas", "Se le debe", "Adelantos", "Pagado", "Falta"],
    r.profes.map((p) => [p.nombre, p.rol, p.regla?.modo ?? "", p.regla ? plata(p.regla.monto) : "", p.clases, p.presentes,
      String(p.horas_cargadas ?? p.horas_clases).replace(".", ","), plata(p.total), plata(p.adelantos), plata(p.pagado), plata(p.pendiente)]));
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="sueldos-${panel.gimnasio.slug}-${mes}.csv"`, "cache-control": "no-store" },
  });
}
