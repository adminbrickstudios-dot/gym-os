"use client";
// Etapa 3 · D.6 (llave caja_2): si el cierre tuvo diferencia, se pide el motivo y queda escrito en el turno.
import { useState, useTransition } from "react";
import { Icono } from "@/components/ui/Icono";
import { anotarMotivoCierre } from "./acciones";

export function MotivoDiferencia({ turnoId, alAnotar }: { turnoId: string; alAnotar: () => void }) {
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [anotado, setAnotado] = useState(false);
  const [ocupado, empezar] = useTransition();
  if (anotado) return <p className="pildora pildora-verde" data-motivo-anotado><Icono nombre="ok" /> Motivo anotado</p>;
  return (
    <form className="mt-6 space-y-3" data-motivo-diferencia onSubmit={(e) => { e.preventDefault(); empezar(async () => { const r = await anotarMotivoCierre(turnoId, motivo); if (r.error) setError(r.error); else { setAnotado(true); alAnotar(); } }); }}>
      <label className="font-semibold block" htmlFor="motivo-dif">Hay una diferencia: ¿qué pasó?</label>
      <input id="motivo-dif" className="campo" maxLength={200} placeholder="Ej: se dio mal un vuelto" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      {error && <p role="alert" className="pildora pildora-rojo"><Icono nombre="alerta" /> {error}</p>}
      <button type="submit" className="boton boton-principal" disabled={ocupado || !motivo.trim()}>{ocupado ? "Anotando…" : "Anotar el motivo"}</button>
    </form>
  );
}
