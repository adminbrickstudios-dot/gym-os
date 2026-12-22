// Etapa 19 · 1b.5: exportar una lista del panel (Planes, Productos, Rutinas, Clases, Interesados) como CSV, Excel (.xlsx) o PDF.
// Sirve a todas las listas con la misma función de la base (lista_gimnasio), que ya exige dueño o encargado. Con ?ids=a,b exporta solo esos.
import { aCsv } from "@/lib/csv";
import { aPdf } from "@/lib/pdf-tabla";
import { aXlsx } from "@/lib/xlsx";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import { TIPOS_LISTA, type ListaGimnasio } from "../tipos";

const txt = (m: string, status: number) => new Response(m, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function GET(req: Request) {
  const u = new URL(req.url);
  const tipo = u.searchParams.get("tipo") ?? "";
  const formato = u.searchParams.get("formato") ?? "csv";
  if (!(tipo in TIPOS_LISTA)) return txt("Esa lista no existe.", 400);
  if (!["csv", "xlsx", "pdf"].includes(formato)) return txt("Formato no válido.", 400);
  const panel = await contextoPanel();
  let lista: ListaGimnasio;
  try { lista = await rpc<ListaGimnasio>("lista_gimnasio", { p_gimnasio_id: panel.gimnasio.id, p_tipo: tipo, p_papelera: u.searchParams.get("papelera") === "1" }); }
  catch (e) { return txt(`No se pudo exportar: ${(e as Error).message}`, 403); }
  const ids = (u.searchParams.get("ids") ?? "").split(",").filter(Boolean);
  const filas = (ids.length ? lista.filas.filter((f) => ids.includes(f.id)) : lista.filas).map((f) => f.celdas);
  // La última columna («Archivado el») solo tiene sentido en la papelera.
  const papelera = u.searchParams.get("papelera") === "1";
  const titulos = papelera ? lista.titulos : lista.titulos.slice(0, -1);
  const celdas = papelera ? filas : filas.map((f) => f.slice(0, -1));
  if (celdas.length === 0) return txt("No hay nada para exportar.", 400);
  const nombre = `${TIPOS_LISTA[tipo as keyof typeof TIPOS_LISTA].archivo}${papelera ? "-papelera" : ""}`;
  const titulo = `${TIPOS_LISTA[tipo as keyof typeof TIPOS_LISTA].nombre}${papelera ? " (papelera)" : ""} · ${panel.gimnasio.nombre}`;
  if (formato === "xlsx") {
    return new Response(aXlsx(TIPOS_LISTA[tipo as keyof typeof TIPOS_LISTA].nombre, titulos, celdas) as BodyInit, { headers: { "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "content-disposition": `attachment; filename="${nombre}.xlsx"` } });
  }
  if (formato === "pdf") {
    return new Response(aPdf(titulo, titulos, celdas) as BodyInit, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${nombre}.pdf"` } });
  }
  return new Response(aCsv(titulos, celdas), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${nombre}.csv"` } });
}
