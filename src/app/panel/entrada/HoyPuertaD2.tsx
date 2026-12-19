"use client";
// Diseño 2 · la columna "Hoy en la puerta" de la Entrada (entrada-referencia.html): lo que ya mostraba "Hoy", con tres números, filtros y etiquetas.
// Lee la lista que la página ya trajo (ingresos_del_dia): no cuenta nada que la base no haya dicho.
import { useState } from "react";
import { EtiquetaEstado } from "@/components/d2/componentes";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { venceDe } from "@/lib/puerta";
import type { Ingreso } from "./Hoy";

export function HoyPuertaD2({ ingresos, zona, adentro, verControl }: { ingresos: Ingreso[]; zona: string; adentro: number | null; verControl: boolean }) {
  const [filtro, setFiltro] = useState<"todos" | "no_paso">("todos");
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
      <div className="d2-lista">
        {lista.length === 0 ? <p className="d2-vacio">{ingresos.length === 0 ? "Todavía no entró nadie." : "Nadie quedó afuera hoy."}</p> : lista.slice(0, 40).map((i) => {
          const vence = venceDe(i.color, i.texto);
          const etq = i.resultado === "rechazado" ? <EtiquetaEstado clave="no_paso" /> : i.resultado === "forzado" ? <EtiquetaEstado clave="dejo_pasar" />
            : i.color === "verde" ? <EtiquetaEstado clave="al_dia" /> : <EtiquetaEstado clave="vence" texto={(vence ?? i.texto).toUpperCase().slice(0, 18)} />;
          return (
            <div key={i.ingreso_id} className="d2-li" data-ingreso={i.resultado}>
              <span className="d2-h">{hora(i.momento)}</span>
              <b><LinkPanel href={`/panel/socios/${i.socio_id}`} siNoEsta="texto" className="truncate" textoClassName="truncate">{i.socio}</LinkPanel></b>
              {etq}
            </div>
          );
        })}
      </div>
      {verControl ? <LinkPanel href="/panel/entrada/control" siNoEsta="texto" className="d2-ver-todo" textoClassName="d2-ver-todo">Ver toda la puerta de hoy</LinkPanel> : <a href="#hoy" className="d2-ver-todo">Ver toda la puerta de hoy</a>}
    </>
  );
}
