// Mi progreso con el diseño 2 (molde docs/base/diseno/app-progreso-referencia.html): entrenos, racha y récords; mis objetivos con su ritmo; la marca de un ejercicio
// a lo largo del tiempo y la semana. Todo sale de progreso_inicio, objetivos_de_socio, ritmo_objetivos y progreso_socio; lo que la base no tiene no se muestra.
import { Icono } from "@/components/ui/Icono";
import type { Objetivo } from "@/components/rutinas/Objetivos";
import type { Progreso } from "@/components/rutinas/Progreso";
import type { ProgresoSocio } from "../ProgresoInicio";
import "@/components/d2/d2.css";

const kg = (n: number) => String(Number(n)).replace(".", ",");

export function ProgresoD2({ nombre, inicio, objetivos, ritmo, marcas }: { nombre: string; inicio: ProgresoSocio | null; objetivos: Objetivo[] | null; ritmo: { objetivo_id: string; texto: string }[] | null; marcas: Progreso | null }) {
  const records = marcas ? marcas.ejercicios.filter((e) => e.marca).length : 0;
  const ej = marcas?.ejercicios.find((e) => e.registros.filter((r) => r.peso != null).length >= 2) ?? null;
  const pts = ej ? ej.registros.filter((r) => r.peso != null).slice(-8) : [];
  const max = Math.max(1, ...pts.map((p) => Number(p.peso))), min = Math.min(...pts.map((p) => Number(p.peso)));
  const x = (i: number) => (pts.length < 2 ? 0 : (260 * i) / (pts.length - 1)) + 10;
  const y = (v: number) => 70 - (max === min ? 30 : ((v - min) / (max - min)) * 56);
  return (
    <div className="d2 d2-app d2-progreso" data-progreso-d2>
      <header className="d2-app-cab"><div><p className="d2-mu">{nombre}</p><h1>Mi progreso <Icono nombre="tendencia" /></h1></div></header>
      <div className="d2-pg-nums" data-numeros-progreso>
        <section><h2>Entrenos</h2><b>{inicio ? inicio.total_entradas : "—"}</b></section>
        <section><h2>Racha</h2><b>{inicio ? `${inicio.semanas_seguidas} sem` : "—"}</b></section>
        <section><h2>Récords</h2><b>{records}</b></section>
      </div>
      <section className="d2-app-card" data-mis-objetivos>
        <div className="d2-cl-lado-cab"><h2 className="d2-h2">Mis objetivos</h2></div>
        {!objetivos || objetivos.length === 0 ? <p className="d2-mu">Todavía no tenés objetivos. Tu profe puede ponerte uno.</p> : (
          <ul>{objetivos.map((o) => {
            const t = o.tipo === "fuerza" ? `${o.ejercicio} · ${kg(o.actual ?? 0)} / ${kg(o.meta ?? 0)} kg` : o.tipo === "asistencia" ? `Venir ${o.meta} veces por semana · ${o.actual ?? 0} / ${o.meta}` : o.texto;
            const pct = o.meta ? Math.min(100, Math.round((100 * Number(o.actual ?? 0)) / Number(o.meta))) : 0;
            const r = ritmo?.find((z) => z.objetivo_id === o.id);
            return (
              <li key={o.id} data-objetivo><div className="d2-ln"><b>{t}</b></div>
                {o.tipo !== "texto" && <i className="d2-pg-barra" aria-hidden><i style={{ width: `${pct}%` }} data-tn={o.cumplido ? "verde" : pct >= 60 ? "verde" : "amarillo"} /></i>}
                {r && <p className="d2-mu">{r.texto}</p>}
                {o.puesto_por && <p className="d2-mu">Objetivo que te puso {o.puesto_por}</p>}</li>);
          })}</ul>
        )}
      </section>
      {ej && pts.length >= 2 && (
        <section className="d2-app-card" data-grafico-marca>
          <div className="d2-cl-lado-cab"><h2 className="d2-h2">{ej.ejercicio}</h2><span className="d2-mu">kg · últimas {pts.length} veces</span></div>
          <svg viewBox="0 0 280 80" role="img" aria-label={`Peso de ${ej.ejercicio} en las últimas ${pts.length} veces`} className="d2-pg-graf">
            <polyline fill="none" stroke="var(--d2-ac)" strokeWidth="2.5" points={pts.map((p, i) => `${x(i)},${y(Number(p.peso))}`).join(" ")} />
            {pts.map((p, i) => <circle key={i} cx={x(i)} cy={y(Number(p.peso))} r="3.5" fill="var(--d2-ac)" />)}
          </svg>
          <p className="d2-mu">{Number(pts[pts.length - 1].peso) - Number(pts[0].peso) >= 0 ? "+" : "−"}{kg(Math.abs(Number(pts[pts.length - 1].peso) - Number(pts[0].peso)))} kg desde la primera</p>
        </section>
      )}
      {inicio && (
        <section className="d2-app-card" data-vine-a-entrenar>
          <div className="d2-cl-lado-cab"><h2 className="d2-h2">Vine a entrenar</h2><span className="d2-mu">esta semana</span></div>
          <div className="d2-pg-sem">{inicio.semana.map((d) => <span key={d.dia} data-vino={d.vino ? "si" : "no"} aria-label={d.vino ? "Vino" : "No vino"} />)}</div>
        </section>
      )}
    </div>
  );
}
