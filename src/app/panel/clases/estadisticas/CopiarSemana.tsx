"use client";
import { useState, useTransition } from "react";
import { Mensaje } from "@/components/ui/Mensaje";
import { copiarSemana } from "./acciones";

export function CopiarSemana({ sedeId, lunes }: { sedeId: string; lunes: { valor: string; texto: string }[] }) {
  const [desde, setDesde] = useState(lunes[1]?.valor ?? "");
  const [hacia, setHacia] = useState(lunes[2]?.valor ?? "");
  const [ocupado, empezar] = useTransition();
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const enviar = () => empezar(async () => {
    const r = await copiarSemana(sedeId, desde, hacia);
    setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: r.copiadas ? `Listo: se copiaron ${r.copiadas} clases.` : "No había clases únicas para copiar (las fijas ya se repiten solas) o ya estaban en esa semana." });
  });
  return (
    <section className="tarjeta p-4 space-y-3" data-copiar-semana>
      <h2 className="titulo text-xl">Copiar una semana</h2>
      <p className="texto-suave">Pasa las clases únicas de una semana a otra. Las que ya están no se duplican y las canceladas no se copian.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1"><span className="etiqueta">Copiar la semana del</span><select className="campo min-h-13" value={desde} onChange={(e) => setDesde(e.target.value)}>{lunes.map((l) => <option key={l.valor} value={l.valor}>{l.texto}</option>)}</select></label>
        <label className="grid gap-1"><span className="etiqueta">A la semana del</span><select className="campo min-h-13" value={hacia} onChange={(e) => setHacia(e.target.value)}>{lunes.map((l) => <option key={l.valor} value={l.valor}>{l.texto}</option>)}</select></label>
      </div>
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
      <button type="button" className="boton boton-principal min-h-13" disabled={ocupado || !desde || !hacia} onClick={enviar} data-copiar-semana-boton>{ocupado ? "Copiando…" : "Copiar semana"}</button>
    </section>
  );
}
