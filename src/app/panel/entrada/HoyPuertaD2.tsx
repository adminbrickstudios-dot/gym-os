"use client";
// Diseño 2 · la columna "Hoy en la puerta" de la Entrada (entrada-referencia.html): lo que ya mostraba "Hoy", con tres números, filtros y etiquetas.
// Lee la lista que la página ya trajo (ingresos_del_dia): no cuenta nada que la base no haya dicho.
import { useState, useTransition } from "react";
import { anularEntrada } from "./acciones";
import { Icono } from "@/components/ui/Icono";
import { EtiquetaEstado } from "@/components/d2/componentes";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { venceDe } from "@/lib/puerta";
import type { Ingreso } from "./Hoy";

export function HoyPuertaD2({ ingresos, zona, adentro, verControl }: { ingresos: Ingreso[]; zona: string; adentro: number | null; verControl: boolean }) {
  const [filtro, setFiltro] = useState<"todos" | "no_paso">("todos");
  // Etapa 22: «Anular la entrada» con motivo, por fila (la recepción solo en los primeros 5 minutos: lo decide la base).
  const [anulando, setAnulando] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
  const entraron = new Set(ingresos.filter((i) => i.resultado !== "rechazado").map((i) => i.socio_id)).size;
  const noPasaron = ingresos.filter((i) => i.resultado === "rechazado").length;
  const lista = filtro === "no_paso" ? ingresos.filter((i) => i.resultado === "rechazado") : ingresos;
  return (
    <>
      <div className="d2-tt"><h2>Hoy en la puerta <span className="d2-nuevo">NUEVO</span></h2><span className="d2-vivo">● en vivo</span></div>
      <div className="d2-mini" data-hoy-puerta={ingresos.length}>
        <div><span>Entraron</span><b>{entraron}</b></div>
        <div><span>Adentro</span><b>{adentro ?? "—"}</b></div>
        <div><span>No pasaron</span><b style={{ color: "var(--d2-ro)" }}>{noPasaron}</b></div>
      </div>
      <div className="d2-chips">
        <button type="button" className="d2-chip d2-toque" aria-pressed={filtro === "todos"} onClick={() => setFiltro("todos")}>Todos</button>
        <button type="button" className="d2-chip d2-toque" aria-pressed={filtro === "no_paso"} onClick={() => setFiltro("no_paso")}>No pasaron <em>{noPasaron}</em></button>
      </div>
      {error && <p role="alert" className="mensaje mensaje-error" data-anular-error>{error}</p>}
      <div className="d2-lista">
        {lista.length === 0 ? <p className="d2-vacio">{ingresos.length === 0 ? "Todavía no entró nadie." : "Nadie quedó afuera hoy."}</p> : lista.slice(0, 40).map((i) => {
          const vence = venceDe(i.color, i.texto);
          const etq = i.resultado === "rechazado" ? <EtiquetaEstado clave="no_paso" /> : i.resultado === "forzado" ? <EtiquetaEstado clave="dejo_pasar" />
            : i.color === "verde" ? <EtiquetaEstado clave="al_dia" /> : <EtiquetaEstado clave="vence" texto={(vence ?? i.texto).toUpperCase().slice(0, 18)} />;
          if (anulando === i.ingreso_id) return (
            <form key={i.ingreso_id} className="d2-anular" data-anular-form onSubmit={(e) => { e.preventDefault(); empezar(async () => {
              const r = await anularEntrada(i.ingreso_id, motivo);
              if (r.error) setError(r.error); else { setAnulando(null); setError(null); }
            }); }}>
              <input autoFocus className="campo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder={`¿Por qué se anula la de ${i.socio}?`} aria-label="Por qué se anula la entrada" />
              <button type="submit" className="d2-pildora d2-p d2-toque" disabled={ocupado || !motivo.trim()}>Anular</button>
              <button type="button" className="d2-pildora d2-toque" onClick={() => setAnulando(null)}>No</button>
            </form>
          );
          return (
            <div key={i.ingreso_id} className="d2-li" data-ingreso={i.resultado}>
              <span className="d2-h">{hora(i.momento)}</span>
              <b><LinkPanel href={`/panel/socios/${i.socio_id}`} siNoEsta="texto" className="truncate" textoClassName="truncate">{i.socio}</LinkPanel></b>
              {etq}
              {i.resultado !== "rechazado" && <button type="button" className="d2-anular-b d2-toque" aria-label={`Anular la entrada de ${i.socio}`} data-anular-entrada onClick={() => { setAnulando(i.ingreso_id); setMotivo(""); setError(null); }}><Icono nombre="papelera" /></button>}
            </div>
          );
        })}
      </div>
      {verControl ? <LinkPanel href="/panel/entrada/control" siNoEsta="texto" className="d2-ver-todo" textoClassName="d2-ver-todo">Ver toda la puerta de hoy</LinkPanel> : <a href="#hoy" className="d2-ver-todo">Ver toda la puerta de hoy</a>}
    </>
  );
}
