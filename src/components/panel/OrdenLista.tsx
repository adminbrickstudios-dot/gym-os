"use client";
import { useState, useTransition } from "react";
import { Mensaje } from "@/components/ui/Mensaje";
import { guardarOrden } from "./orden-acciones";

export function OrdenLista({ lista, actual, opciones }: { lista: string; actual: string; opciones: [string, string][] }) {
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();
  return (
    <div className="mb-3" data-orden={lista}>
      <label className="inline-flex items-center gap-2 text-sm texto-suave">Ordenar por
        <select className="campo !w-auto" value={actual} disabled={pendiente} onChange={(e) => { const v = e.target.value; empezar(async () => setError((await guardarOrden(lista, v)).error ?? "")); }}>
          {opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </label>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
    </div>
  );
}
