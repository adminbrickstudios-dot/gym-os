"use client";
// Etapa 3 · D.7 (llave caja_2): reabrir una caja cerrada. Solo dueño o encargado, con motivo; la base deja constancia.
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icono } from "@/components/ui/Icono";
import { reabrirCaja } from "./acciones";

export function ReabrirCaja({ turnoId }: { turnoId: string }) {
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const router = useRouter();
  if (!abierto) return <button type="button" className="boton boton-chico" data-reabrir onClick={() => setAbierto(true)}><Icono nombre="candado-abierto" /> Reabrir</button>;
  return (
    <form className="cja-reabrir" data-reabrir-form onSubmit={(e) => { e.preventDefault(); empezar(async () => { const r = await reabrirCaja(turnoId, motivo); if (r.error) setError(r.error); else { setAbierto(false); router.refresh(); } }); }}>
      <input autoFocus className="campo" aria-label="Por qué se reabre" placeholder="Por qué se reabre" maxLength={200} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
      <button type="submit" className="boton boton-principal boton-chico" disabled={ocupado || !motivo.trim()}>{ocupado ? "Reabriendo…" : "Reabrir"}</button>
      <button type="button" className="boton boton-chico" onClick={() => { setAbierto(false); setError(null); }}>Cancelar</button>
      {error && <p role="alert" className="pildora pildora-rojo"><Icono nombre="alerta" /> {error}</p>}
    </form>
  );
}
