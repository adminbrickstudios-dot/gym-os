"use client";
// Ítem 20 · "¿Cómo estuvo la clase?" del 1 al 5, una vez por clase. Con 5, el link de reseña del gimnasio (si lo cargó).
import { useState, useTransition } from "react";
import { opinarClase } from "./opinion-acciones";

export type ClaseParaOpinar = { clase_id: string; actividad: string; inicio: string };

export function OpinionClase({ socioId, clase }: { socioId: string; clase: ClaseParaOpinar }) {
  const [hecho, setHecho] = useState<{ puntaje: number | null; link: string | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const mandar = (p: number | null) => empezar(async () => {
    const r = await opinarClase(socioId, clase.clase_id, p);
    if (r.error) setError(r.error); else setHecho({ puntaje: p, link: r.link_resena ?? null });
  });
  if (hecho) return (
    <section className="tarjeta p-5 space-y-2" data-opinion-clase="hecha" role="status">
      {hecho.puntaje == null ? <p>Listo, no te preguntamos más por esta clase.</p> : <p className="text-lg">¡Gracias por contarnos!</p>}
      {hecho.puntaje === 5 && hecho.link && <a className="boton boton-principal w-full" href={hecho.link} target="_blank" rel="noopener noreferrer" data-link-resena>Dejanos una reseña en Google</a>}
    </section>
  );
  return (
    <section className="tarjeta p-5 space-y-3" aria-label="Cómo estuvo la clase" data-opinion-clase={clase.clase_id}>
      <h2 className="titulo text-2xl">¿Cómo estuvo {clase.actividad}?</h2>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" className="boton !min-h-12 text-lg" disabled={ocupado} data-puntaje={n} aria-label={`${n} de 5`} onClick={() => mandar(n)}>{n}</button>
        ))}
      </div>
      <button type="button" className="texto-suave underline min-h-11" disabled={ocupado} onClick={() => mandar(null)}>Ahora no</button>
      {error && <p className="texto-error text-sm" role="alert">{error}</p>}
    </section>
  );
}
