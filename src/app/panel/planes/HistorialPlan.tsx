"use client";
// Etapa 22 · «Historial y adelantado» de un plan: cómo cambió su precio y los descuentos por pagar 3, 6 o 12 meses juntos. El cobro se hace en la ficha del socio.
import { useEffect, useState, useTransition } from "react";
import { Mensaje } from "@/components/ui/Mensaje";
import { formatearPesos } from "@/lib/formato";
import { detallePlan, guardarAdelantado, type Historial } from "./acciones2";

export function HistorialPlan({ planId, tipo, puedeDescontar, zona, cerrar }: { planId: string; tipo: string; puedeDescontar: boolean; zona: string; cerrar: () => void }) {
  const [hist, setHist] = useState<Historial | null>(null);
  const [desc, setDesc] = useState<Record<string, string>>({});
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const [ocupado, empezar] = useTransition();
  useEffect(() => { void detallePlan(planId).then((r) => {
    if (r.error) { setMsj({ tipo: "error", texto: r.error }); return; }
    setHist(r.historial ?? []); setDesc(Object.fromEntries(Object.entries(r.descuentos ?? {}).map(([k, v]) => [k, String(v)])));
  }); }, [planId]);
  const guardar = (meses: number) => empezar(async () => {
    const v = (desc[String(meses)] ?? "").replace(",", ".").trim();
    const n = v === "" ? null : Number(v);
    if (n !== null && !Number.isFinite(n)) { setMsj({ tipo: "error", texto: "Escribí el descuento como un número, por ejemplo 10." }); return; }
    const r = await guardarAdelantado(planId, meses, n);
    setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: n ? `Guardado: ${n}% por pagar ${meses} meses juntos.` : `Sacaste el descuento de ${meses} meses.` });
  });
  const fecha = (d: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "numeric", month: "numeric", year: "numeric" }).format(new Date(d));
  return (
    <div className="space-y-3 mt-3" data-detalle-abierto>
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
      <div><h3 className="d2-h2">Historial de precios</h3>
        {!hist ? <p className="d2-mu">Cargando…</p> : hist.length === 0 ? <p className="d2-mu">Todavía no tiene precios cargados.</p> : (
          <ul className="divide-y divide-[var(--borde)]" data-historial-precios>{hist.map((h, i) => (
            <li key={i} className="flex flex-wrap justify-between gap-2 py-2"><span className="d2-mu">{fecha(h.desde)}{h.sede ? ` · ${h.sede}` : ""}{h.medio_pago ? ` · ${h.medio_pago}` : ""}{h.quien ? ` · ${h.quien}` : ""}</span><span className="numero">{formatearPesos(h.monto)}</span></li>))}</ul>)}
      </div>
      {tipo === "membresia" && hist && (
        <div><h3 className="d2-h2">Pago adelantado</h3>
          <p className="d2-mu">Descuento por pagar varios meses juntos. Se cobra desde la ficha del socio.</p>
          <div className="grid gap-3">{[3, 6, 12].map((m) => (
            <label key={m} className="grid gap-1"><span className="etiqueta">{m} meses (%)</span>
              <span className="flex gap-2"><input inputMode="decimal" className="campo w-full" value={desc[String(m)] ?? ""} disabled={!puedeDescontar} onChange={(e) => setDesc({ ...desc, [String(m)]: e.target.value })} aria-label={`Descuento por ${m} meses`} />
                <button type="button" className="d2-pildora d2-g d2-toque" data-guardar-adelantado={m} disabled={ocupado || !puedeDescontar} onClick={() => guardar(m)}>Guardar</button></span></label>))}</div>
          {!puedeDescontar && <p className="d2-mu">Los descuentos los carga la persona dueña.</p>}
        </div>)}
      <button type="button" className="d2-pildora d2-toque" onClick={cerrar}>Cerrar</button>
    </div>
  );
}
