"use client";
// Ítem 20 · En Para hacer hoy: los que pusieron de 1 a 3 a una clase. WhatsApp (wa.me) para hablar y "Ya hablé" (lo guarda la base).
import { useState, useTransition } from "react";
import { hablarOpinion } from "./opiniones-acciones";

export type OpinionBaja = { id: string; socio_id: string; socio: string; telefono: string | null; puntaje: number; clase: string };

export function OpinionesBajas({ iniciales }: { iniciales: OpinionBaja[] }) {
  const [lista, setLista] = useState(iniciales);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  if (!lista.length) return null;
  return (
    <div className="mt-3 space-y-2" data-opiniones-bajas={lista.length}>
      <h3 className="font-semibold">No quedaron contentos con la clase</h3>
      <ul className="space-y-2">
        {lista.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center gap-2" data-opinion-baja={o.id}>
            <span className="min-w-0 flex-1">{o.socio} · {o.clase} · <strong>{o.puntaje} de 5</strong></span>
            {o.telefono && <a className="boton boton-chico" href={`https://wa.me/${o.telefono.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            <button type="button" className="boton boton-chico" disabled={ocupado} data-ya-hable
              onClick={() => empezar(async () => { const r = await hablarOpinion(o.id); if (r.error) setError(r.error); else setLista((l) => l.filter((x) => x.id !== o.id)); })}>Ya hablé</button>
          </li>
        ))}
      </ul>
      {error && <p className="texto-error text-sm" role="alert">{error}</p>}
    </div>
  );
}
