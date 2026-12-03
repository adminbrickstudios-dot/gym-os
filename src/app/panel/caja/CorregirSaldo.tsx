"use client";
// Ítem 9 (2/12): la caja se abrió sola con el saldo que quedó del turno anterior. Si en el cajón hay otra cosa, se corrige acá, mientras
// el turno sigue abierto. Es plata: nada optimista, se muestra lo que la base guardó.
import { useState, useTransition } from "react";
import { formatearPesos, leerMonto } from "@/lib/formato";
import { Icono } from "@/components/ui/Icono";
import { corregirFondo } from "./acciones";

export function CorregirSaldo({ turnoId, fondo, sinContar, corregido }: { turnoId: string; fondo: number; sinContar: boolean; corregido: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [monto, setMonto] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const valor = monto.trim() === "" ? null : leerMonto(monto);
  return (
    <div className="pildora pildora-amarillo !rounded-[var(--radio)] !px-4 !py-3 w-full whitespace-normal flex flex-wrap items-center gap-3" data-corregir-saldo>
      <span className="flex-1 min-w-48"><Icono nombre="plata" /> Se abrió sola con {formatearPesos(fondo)}{sinContar ? ", lo que quedó del turno anterior sin contar" : ""}{corregido ? " (corregido)" : ""}.</span>
      {!abierto ? <button type="button" className="boton" onClick={() => setAbierto(true)} data-corregir-abrir>Corregir el saldo</button> : (
        <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (valor == null || Number.isNaN(valor)) return; empezar(async () => { setError(null); const r = await corregirFondo(turnoId, valor); if (r.error) setError(r.error); else setAbierto(false); }); }}>
          <input className="campo !min-h-11 w-36" inputMode="decimal" placeholder="Lo que hay" aria-label="Saldo en el cajón" value={monto} onChange={(e) => setMonto(e.target.value)} autoFocus />
          <button type="submit" className="boton boton-principal" disabled={ocupado || valor == null || Number.isNaN(valor)}>{ocupado ? "Guardando…" : "Guardar"}</button>
          <button type="button" className="boton" onClick={() => setAbierto(false)}>Cancelar</button>
        </form>
      )}
      {error && <p role="alert" className="w-full">{error}</p>}
    </div>
  );
}
