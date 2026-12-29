"use client";
import { useState } from "react";

export type Serie = { id: string; nombre: string; puntos: { peso: number; momento: string }[] };
const kg = (n: number) => String(n).replace(".", ",");

/** "Press banca · kg · últimas 8 veces", con el ejercicio a elección y cuánto subió desde la primera que se ve. */
export function GraficoMarca({ series, zona }: { series: Serie[]; zona: string }) {
  const [id, setId] = useState(series[0].id);
  const s = series.find((x) => x.id === id) ?? series[0];
  const pts = s.puntos.slice(-8);
  const pesos = pts.map((p) => p.peso);
  const max = Math.max(...pesos), min = Math.min(...pesos);
  const x = (i: number) => (260 * i) / (pts.length - 1) + 10;
  const y = (v: number) => 70 - (max === min ? 30 : ((v - min) / (max - min)) * 56);
  const sube = pts[pts.length - 1].peso - pts[0].peso;
  const mes = new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: zona }).format(new Date(pts[0].momento));
  return (
    <section className="d2-app-card" data-grafico-marca>
      <div className="d2-app-card-cab"><h2 className="d2-h2">{s.nombre}</h2><span className="d2-mu">kg · últimas {pts.length} veces</span></div>
      <svg viewBox="0 0 280 80" role="img" aria-label={`Peso de ${s.nombre} en las últimas ${pts.length} veces`} className="d2-pg-graf">
        <polyline fill="none" stroke="var(--d2-ac)" strokeWidth="2.5" points={pts.map((p, i) => `${x(i)},${y(p.peso)}`).join(" ")} />
        {pts.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.peso)} r="3.5" fill="var(--d2-ac)" />)}
      </svg>
      <div className="d2-app-card-cab">
        <label className="d2-pg-elegir"><span className="d2-mu">Ejercicio:</span>
          <select value={s.id} onChange={(e) => setId(e.target.value)} data-elegir-ejercicio>{series.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>
        </label>
        <b className="d2-app-hora">{sube >= 0 ? "+" : "−"}{kg(Math.abs(sube))} kg desde {mes}</b>
      </div>
    </section>
  );
}
