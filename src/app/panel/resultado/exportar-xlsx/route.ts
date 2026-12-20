// Etapa 15 · C13 (llave resultado_2): el contador recibe UN .xlsx real, con una hoja de resumen y una hoja por mes (ventas del mes + sus pagos). Solo el dueño.
import { aXlsx, type Celda, type Hoja } from "@/lib/xlsx-libro";
import { contextoPanel, rpc } from "@/lib/panel/servidor";

type Fila = Record<string, string | number | null>;
type Todo = { desde: string; meses: { mes: string; entro: number | string; salio: number | string; quedo: number | string }[]; anios: { anio: number; entro: number | string; salio: number | string; quedo: number | string }[] };
const num = (n: string | number | null | undefined) => (n == null || n === "" ? null : Number(n));
const txt = (m: string, c: string) => new Response(m, { status: c === "400" ? 400 : 403, headers: { "content-type": "text/plain; charset=utf-8" } });
const MAX_HOJAS = 60;

export async function GET(req: Request) {
  const panel = await contextoPanel();
  const u = new URL(req.url);
  const g = { p_gimnasio_id: panel.gimnasio.id };
  let todo: Todo;
  try { todo = await rpc<Todo>("resultado_todo", g); } catch (e) { return txt(`No se pudo exportar: ${(e as Error).message}`, "403"); }
  const desde = /^\d{4}-\d{2}$/.test(u.searchParams.get("desde") ?? "") ? u.searchParams.get("desde")! : null;
  const hasta = /^\d{4}-\d{2}$/.test(u.searchParams.get("hasta") ?? "") ? u.searchParams.get("hasta")! : null;
  const meses = todo.meses.filter((m) => (!desde || m.mes.slice(0, 7) >= desde) && (!hasta || m.mes.slice(0, 7) <= hasta)).slice(-MAX_HOJAS);
  if (meses.length === 0) return txt("No hay meses en ese período.", "400");
  const hojas: Hoja[] = [{ nombre: "Resumen", filas: [
    [`Resultado de ${panel.gimnasio.nombre}`], [],
    ["Año", "Entró", "Salió", "Te quedó"], ...todo.anios.map((a): Celda[] => [a.anio, num(a.entro), num(a.salio), num(a.quedo)]), [],
    ["Mes", "Entró", "Salió", "Te quedó"], ...meses.map((m): Celda[] => [m.mes.slice(0, 7), num(m.entro), num(m.salio), num(m.quedo)]),
  ] }];
  for (const m of meses) {
    const mes = m.mes.slice(0, 7);
    let ventas: Fila[], pagos: Fila[];
    try {
      ventas = await rpc<Fila[]>("exportar_mes", { ...g, p_mes: `${mes}-01`, p_que: "ventas" });
      pagos = await rpc<Fila[]>("exportar_mes", { ...g, p_mes: `${mes}-01`, p_que: "pagos" });
    } catch (e) { return txt(`No se pudo exportar ${mes}: ${(e as Error).message}`, "403"); }
    hojas.push({ nombre: mes, filas: [
      [`Mes ${mes}`, "Entró", num(m.entro), "Salió", num(m.salio), "Te quedó", num(m.quedo)], [],
      ["Ventas"], ["Fecha", "Venta", "Socio", "Detalle", "Bruto", "Descuento", "Total", "Estado", "Cobró", "Sede"],
      ...ventas.map((f): Celda[] => [f.fecha as string, f.venta as string, f.socio as string, f.detalle as string, num(f.bruto), num(f.descuento), num(f.total), f.estado as string, f.cobro as string, f.sede as string]), [],
      ["Pagos"], ["Fecha", "Venta", "Socio", "Medio", "Monto", "Estado", "Quién"],
      ...pagos.map((f): Celda[] => [f.fecha as string, f.venta as string, f.socio as string, f.medio as string, num(f.monto), f.estado as string, f.quien as string]),
    ] });
  }
  const bytes = aXlsx(hojas);
  return new Response(Buffer.from(bytes), { headers: {
    "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "content-disposition": `attachment; filename="resultado-${panel.gimnasio.slug}-${meses[0].mes.slice(0, 7)}-a-${meses[meses.length - 1].mes.slice(0, 7)}.xlsx"`, "cache-control": "no-store" } });
}
