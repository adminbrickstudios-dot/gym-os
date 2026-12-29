// Mi progreso (molde docs/base/diseno/app-progreso-referencia.html): entrenos, racha y récords; mis objetivos; la marca de un ejercicio a lo largo
// del tiempo y las últimas cuatro semanas. Todo sale de la base; lo que no está no se muestra.
import Link from "@/components/Enlace";
import { Icono } from "@/components/ui/Icono";
import type { Objetivo } from "@/components/rutinas/Objetivos";
import type { Progreso } from "@/components/rutinas/Progreso";
import type { ProgresoSocio } from "../ProgresoInicio";
import { GraficoMarca } from "./GraficoMarca";
import "@/components/d2/d2.css";

const kg = (n: number) => String(Number(n)).replace(".", ",");
export type Fechas = { desde: string | null; dias: { dia: string; vino: boolean }[] };

export function ProgresoD2({ nombre, inicio, objetivos, ritmo, marcas, fechas, zona, agregar }: {
  nombre: string; inicio: ProgresoSocio | null; objetivos: Objetivo[] | null; ritmo: { objetivo_id: string; texto: string }[] | null; marcas: Progreso | null;
  fechas: Fechas | null; zona: string; agregar: string | null;
}) {
  const records = marcas ? marcas.ejercicios.filter((e) => e.marca).length : 0;
  const series = (marcas?.ejercicios ?? []).map((e) => ({ id: e.ejercicio_id, nombre: e.ejercicio, puntos: e.registros.filter((r) => r.peso != null).map((r) => ({ peso: Number(r.peso), momento: r.momento })) })).filter((e) => e.puntos.length >= 2);
  const desde = fechas?.desde ? new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "UTC" }).format(new Date(`${fechas.desde}T12:00:00Z`)) : null;
  return (
    <div className="d2 d2-app d2-progreso" data-progreso-d2>
      <header className="d2-app-cab"><div><p className="d2-mu">{nombre}{desde ? ` · desde ${desde}` : ""}</p><h1>Mi progreso <Icono nombre="tendencia" /></h1></div></header>
      <div className="d2-pg-nums" data-numeros-progreso>
        <section><h2>Entrenos</h2><b>{inicio ? inicio.total_entradas : "—"}</b></section>
        <section><h2>Racha</h2><b>{inicio ? <>{inicio.semanas_seguidas} sem <Icono nombre="fuego" /></> : "—"}</b></section>
        <section><h2>Récords</h2><b>{records} <Icono nombre="trofeo" /></b></section>
      </div>
      <section className="d2-app-card" data-mis-objetivos>
        <div className="d2-app-card-cab"><h2 className="d2-h2">Mis objetivos</h2>{agregar && <Link href={agregar} className="d2-pildora d2-g d2-toque" data-mas-objetivo><Icono nombre="mas" /> Objetivo</Link>}</div>
        {!objetivos || objetivos.length === 0 ? <p className="d2-mu">Todavía no tenés objetivos. Tu profe puede ponerte uno.</p> : (
          <ul>{objetivos.map((o) => {
            const titulo = o.tipo === "fuerza" ? o.ejercicio : o.tipo === "asistencia" ? `Venir ${o.meta} veces por semana` : o.texto;
            const pct = o.meta ? Math.min(100, Math.round((100 * Number(o.actual ?? 0)) / Number(o.meta))) : 0;
            const r = ritmo?.find((z) => z.objetivo_id === o.id);
            return (
              <li key={o.id} data-objetivo>
                <div className="d2-app-card-cab"><b><Icono nombre={o.tipo === "fuerza" ? "pesa" : o.tipo === "asistencia" ? "calendario" : "objetivo"} /> {titulo}</b>
                  {o.tipo === "fuerza" ? <span className="d2-mu"><b>{kg(o.actual ?? 0)}</b> / {kg(o.meta ?? 0)} kg</span> : o.tipo === "asistencia" ? <span className="d2-mu"><b>{o.actual ?? 0}</b> / {o.meta} esta semana</span> : null}</div>
                {o.tipo !== "texto" && <i className="d2-pg-barra" aria-hidden><i style={{ width: `${pct}%` }} data-tn={o.cumplido || pct >= 70 ? "verde" : "amarillo"} /></i>}
                {r && <p className="d2-mu">{r.texto}</p>}
                {o.puesto_por && <p className="d2-mu">objetivo que te puso {o.puesto_por}</p>}
              </li>);
          })}</ul>
        )}
      </section>
      {series.length > 0 && <GraficoMarca series={series} zona={zona} />}
      {fechas && (
        <section className="d2-app-card" data-vine-a-entrenar>
          <div className="d2-app-card-cab"><h2 className="d2-h2">Vine a entrenar</h2><span className="d2-mu">últimas 4 semanas</span></div>
          <div className="d2-pg-sem">{fechas.dias.map((d) => <span key={d.dia} data-vino={d.vino ? "si" : "no"} aria-label={`${d.dia}: ${d.vino ? "vino" : "no vino"}`} />)}</div>
        </section>
      )}
    </div>
  );
}
