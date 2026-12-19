"use client";
// Se piden recién al abrirlas: en una lista larga no cuesta ningún viaje.
import { useState, useTransition } from "react";
import { Icono } from "@/components/ui/Icono";
import { Mensaje } from "@/components/ui/Mensaje";
import { notas, type RespuestaNotas } from "./notas-acciones";

export function Notas({ sobre, id, alCambiar, abierta = false }: { sobre: "clase" | "turno_caja" | "gasto" | "venta" | "movimiento_caja"; id: string; alCambiar?: () => void; abierta?: boolean }) {
  const [r, setR] = useState<RespuestaNotas>({});
  const [texto, setTexto] = useState("");
  const [pendiente, empezar] = useTransition();
  const pedir = (cambio?: { agregar?: string; sacar?: string }) => empezar(async () => {
    const x = await notas(sobre, id, cambio);
    setR((antes) => (x.error ? { ...antes, error: x.error } : x));
    if (!x.error && cambio?.agregar != null) setTexto("");
    if (!x.error && cambio) alCambiar?.();
  });
  return (
    <details className="mt-3 w-full" data-notas={sobre} open={abierta || undefined} onToggle={(e) => { if (e.currentTarget.open && !r.notas) pedir(); }}>
      <summary className="boton boton-chico list-none cursor-pointer inline-flex"><Icono nombre="lista" /> Notas del equipo</summary>
      <div className="mt-3 space-y-2">
        {r.notas?.map((n) => (
          <p key={n.id} className="flex flex-wrap items-baseline gap-2" data-nota>
            <span className="flex-1 min-w-0">{n.texto} <span className="texto-tenue text-sm">· {n.autor}, {new Date(n.creada_en).toLocaleDateString("es-AR", { day: "numeric", month: "numeric" })}</span></span>
            <button type="button" className="boton boton-chico" disabled={pendiente} onClick={() => pedir({ sacar: n.id })}>Sacar</button>
          </p>
        ))}
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); pedir({ agregar: texto }); }}>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} required maxLength={500} aria-label="Nota nueva" placeholder="Escribí una nota para el equipo" className="campo flex-1 min-w-0" />
          <button type="submit" className="boton" disabled={pendiente}>Guardar</button>
        </form>
        {r.error && <Mensaje tipo="error">{r.error}</Mensaje>}
      </div>
    </details>
  );
}
