"use client";
import { useActionState } from "react";
import { Icono } from "@/components/ui/Icono";
import { Mensaje } from "@/components/ui/Mensaje";
import { cambiarClase } from "./cambiar-acciones";

export function CambiarSoloEsta({ claseId, cuando, minutos, cupo, profes, profeActual }: { claseId: string; cuando: string; minutos: number; cupo: number | null; profes: { id: string; nombre: string }[]; profeActual: string | null }) {
  const [r, accion, enviando] = useActionState(cambiarClase.bind(null, claseId), {});
  return (
    <details className="tarjeta p-4 mb-6" data-cambiar-clase>
      <summary className="font-semibold cursor-pointer"><Icono nombre="calendario" /> Cambiar solo esta</summary>
      <p className="texto-suave text-sm mt-2">Cambia esta fecha y nada más: la serie sigue igual. Los anotados conservan su lugar y, si cambia la hora, les llega el aviso.</p>
      <form action={accion} className="flex flex-wrap items-end gap-3 mt-3">
        <label className="block space-y-1"><span className="etiqueta">Día y hora</span><input type="datetime-local" name="cuando" required defaultValue={cuando} className="campo" /></label>
        <label className="block space-y-1"><span className="etiqueta">Minutos</span><input type="number" name="minutos" required min={10} max={600} defaultValue={minutos} className="campo !w-28" /></label>
        <label className="block space-y-1"><span className="etiqueta">Cupo</span><input type="number" name="cupo" min={1} max={500} defaultValue={cupo ?? ""} placeholder="Sin límite" className="campo !w-32" /></label>
        <label className="block space-y-1"><span className="etiqueta">Profe</span>
          <select name="profe" className="campo" defaultValue={profes.find((p) => p.nombre === profeActual)?.id ?? ""}>
            <option value="">Sin profe</option>
            {profes.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select></label>
        <button type="submit" className="boton boton-principal" disabled={enviando}>{enviando ? "Cambiando…" : "Cambiar esta clase"}</button>
      </form>
      {r.error && <Mensaje tipo="error">{r.error}</Mensaje>}
    </details>
  );
}
