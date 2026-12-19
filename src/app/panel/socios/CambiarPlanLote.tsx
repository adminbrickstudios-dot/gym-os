"use client";
// Cambiar de plan a los elegidos: el plan nuevo empieza en el próximo vencimiento de cada uno. No cobra ni devuelve nada hoy (decisión del 19/12).
import { useEffect, useState, useTransition } from "react";
import { programarCambioPlanLote, planesParaLote } from "./acciones-2";

export function CambiarPlanLote({ ids, alTerminar }: { ids: string[]; alTerminar: (m: { tipo: "exito" | "error"; texto: string }) => void }) {
  const [planes, setPlanes] = useState<{ id: string; nombre: string }[] | null>(null);
  const [plan, setPlan] = useState("");
  const [ocupado, empezar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { planesParaLote().then((r) => { if (r.error) setError(r.error); else setPlanes(r.planes ?? []); }); }, []);
  return (
    <div className="space-y-2" data-panel-plan>
      {error && <p className="texto-suave text-sm" role="alert">{error}</p>}
      <label className="grid gap-1"><span className="etiqueta">Plan nuevo para los {ids.length}</span>
        <select className="campo" value={plan} onChange={(e) => setPlan(e.target.value)} data-plan-lote disabled={!planes}>
          <option value="">Elegí un plan…</option>
          {(planes ?? []).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select></label>
      <p className="texto-suave text-sm">Empieza en el próximo vencimiento de cada uno. No cobra ni devuelve nada hoy: los que ya vencieron se saltan (cambiales el plan desde su ficha).</p>
      <button type="button" className="boton boton-principal min-h-11" disabled={ocupado || !plan} data-plan-confirmar
        onClick={() => empezar(async () => {
          const r = await programarCambioPlanLote(plan, ids);
          if (r.error) { alTerminar({ tipo: "error", texto: r.error }); return; }
          alTerminar({ tipo: "exito", texto: `Listo: ${r.programados} ${r.programados === 1 ? "cambio programado" : "cambios programados"} a ${r.plan}${r.saltados.length ? ` · ${r.saltados.length} se saltaron (${[...new Set(r.saltados.map((s) => s.motivo))].join("; ")})` : ""}.` });
        })}>{ocupado ? "Programando…" : `Programar el cambio de ${ids.length}`}</button>
    </div>
  );
}
