// Etapa 15 · C12 (llave sueldos_2): el recibo de un pago o adelanto de sueldo, para descargar o imprimir. Lo arma la base (solo el dueño).
import { contextoPanel, rpc } from "@/lib/panel/servidor";

type Recibo = { numero: string; gimnasio: string; persona: string; rol: string; tipo: "pago" | "adelanto"; mes: string; monto: number; medio: string; motivo: string | null; pagado_en: string; pagado_por: string; anulado: boolean; anulado_motivo: string | null };
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);
const MEDIO: Record<string, string> = { efectivo: "Efectivo", transferencia: "Transferencia", otro: "Otro" };

export async function GET(req: Request) {
  const panel = await contextoPanel();
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Pedí ?id=", { status: 400, headers: { "content-type": "text/plain; charset=utf-8" } });
  let r: Recibo;
  try { r = await rpc<Recibo>("recibo_sueldo", { p_pago_id: id }); }
  catch (e) { return new Response(`No se pudo armar el recibo: ${(e as Error).message}`, { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } }); }
  const plata = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 }).format(r.monto);
  const fecha = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: panel.gimnasio.zona_horaria }).format(new Date(r.pagado_en));
  const mes = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${r.mes}T12:00:00Z`));
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recibo ${esc(r.numero)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:560px;margin:2rem auto;padding:0 1rem}h1{font-size:1.4rem;margin:0}dl{display:grid;grid-template-columns:auto 1fr;gap:.4rem 1rem}dt{opacity:.7}dd{margin:0;font-weight:600}.monto{font-size:1.8rem;margin:1rem 0}.anulado{font-weight:700;border:2px solid currentColor;display:inline-block;padding:.1rem .6rem}</style></head><body>
<h1>${esc(r.gimnasio)}</h1><p>Recibo N.º ${esc(r.numero)} · ${r.tipo === "adelanto" ? "Adelanto de sueldo" : "Pago de sueldo"}</p>
${r.anulado ? `<p class="anulado">ANULADO: ${esc(r.anulado_motivo ?? "")}</p>` : ""}
<p class="monto">${esc(plata)}</p>
<dl><dt>Recibe</dt><dd>${esc(r.persona)}</dd><dt>Mes</dt><dd>${esc(mes)}</dd><dt>Forma de pago</dt><dd>${esc(MEDIO[r.medio] ?? r.medio)}</dd><dt>Motivo</dt><dd>${esc(r.motivo ?? "—")}</dd><dt>Fecha</dt><dd>${esc(fecha)}</dd><dt>Pagó</dt><dd>${esc(r.pagado_por)}</dd></dl>
</body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "content-disposition": `attachment; filename="recibo-${r.numero}.html"`, "cache-control": "no-store" } });
}
