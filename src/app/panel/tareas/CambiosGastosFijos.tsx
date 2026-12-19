"use client";
import { useState, useTransition } from "react";
import { Icono } from "@/components/ui/Icono";
import { Mensaje } from "@/components/ui/Mensaje";
import { formatearPesos } from "@/lib/formato";
import { vistoCambioGastoFijo } from "./acciones";

export type CambioGastoFijo = { id: string; tipo: "nuevo" | "termino" | "cambio"; categoria: string; detalle: string | null; monto_antes: number | string | null; monto_despues: number | string | null };

const texto = (c: CambioGastoFijo) => {
  const que = c.detalle ? `${c.categoria} · ${c.detalle}` : c.categoria;
  if (c.tipo === "nuevo") return `Se sumó un gasto fijo: ${que}, ${formatearPesos(Number(c.monto_despues))} por mes.`;
  if (c.tipo === "termino") return `Un gasto fijo dejó de contar: ${que} (eran ${formatearPesos(Number(c.monto_antes))} por mes).`;
  return `Cambió un gasto fijo: ${que}, de ${formatearPesos(Number(c.monto_antes))} a ${formatearPesos(Number(c.monto_despues))} por mes.`;
};

/** Etapa 15 · C13: avisa a la dueña, en Para hacer hoy, cuando cambia un gasto fijo (nuevo, terminado o con otro monto). */
export function CambiosGastosFijos({ items }: { items: CambioGastoFijo[] }) {
  const [vistos, setVistos] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const lista = items.filter((x) => !vistos.includes(x.id));
  if (lista.length === 0) return null;
  return (
    <section className="mb-8" aria-labelledby="gf-cambios" data-cambios-gastos-fijos={lista.length}>
      <h2 id="gf-cambios" className="titulo text-2xl mb-3"><Icono nombre="alerta" /> Cambió un gasto fijo</h2>
      <ul className="space-y-2">
        {lista.map((c) => (
          <li key={c.id} className="tarjeta p-4 flex flex-wrap items-center gap-3" data-cambio-gasto={c.tipo}>
            <span className="min-w-0 flex-1">{texto(c)}</span>
            <button type="button" className="boton !min-h-11" disabled={ocupado} data-visto-gasto
              onClick={() => empezar(async () => { const r = await vistoCambioGastoFijo(c.id); if (r.error) setError(r.error); else setVistos((v) => [...v, c.id]); })}>Entendido</button>
          </li>
        ))}
      </ul>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
    </section>
  );
}
