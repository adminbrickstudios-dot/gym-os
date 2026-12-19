"use client";
import { useState, useTransition } from "react";
import { mandarRutina, verDestinosRutina, type DestinoRutina } from "../acciones2";
import { Icono } from "@/components/ui/Icono";

export type OpcionesMandar = Record<"grupo" | "clase" | "plan", { id: string; nombre: string }[]>;
const TIPOS: [keyof OpcionesMandar, string][] = [["grupo", "Un grupo"], ["clase", "Los de una clase"], ["plan", "Los de un plan"]];

/** «Mandar a…»: se elige a quiénes (grupo, clase o plan), se ve la lista y se manda la rutina de una vez. */
export function MandarA({ rutinaId, opciones }: { rutinaId: string; opciones: OpcionesMandar }) {
  const disponibles = TIPOS.filter(([k]) => opciones[k].length > 0);
  const [tipo, setTipo] = useState<keyof OpcionesMandar | "">(disponibles[0]?.[0] ?? "");
  const [valor, setValor] = useState("");
  const [lista, setLista] = useState<DestinoRutina[] | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  if (disponibles.length === 0) return null;
  const ver = (t: string, v: string) => { setValor(v); setLista(null); setAviso(null); setError(null); if (v) empezar(async () => { const r = await verDestinosRutina(t, v); if (r.error) setError(r.error); else setLista(r.socios ?? []); }); };
  return (
    <section className="tarjeta p-4 sm:p-5 space-y-3" data-mandar-a>
      <h2 className="titulo text-2xl"><Icono nombre="mensaje" /> Mandar a…</h2>
      <p className="texto-suave text-sm">Dásela de una vez a un grupo, a los que van a una clase o a los de un plan. Antes de mandar ves la lista.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <select className="campo" value={tipo} aria-label="A quiénes" data-mandar-tipo onChange={(e) => { setTipo(e.target.value as keyof OpcionesMandar); ver(e.target.value, ""); }}>
          {disponibles.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
        <select className="campo" value={valor} aria-label="Cuál" data-mandar-valor onChange={(e) => ver(tipo, e.target.value)}>
          <option value="">Elegí…</option>
          {tipo && opciones[tipo].map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
        </select>
      </div>
      {lista && lista.length === 0 && <p className="texto-suave" data-mandar-vacio>No hay socios ahí.</p>}
      {lista && lista.length > 0 && (
        <div className="space-y-2" data-mandar-lista={lista.length}>
          <p className="texto-suave">{lista.length === 1 ? "1 socio" : `${lista.length} socios`}: {lista.map((x) => x.nombre).join(", ")}</p>
          <button type="button" className="boton boton-principal" disabled={ocupado} data-mandar-confirmar
            onClick={() => empezar(async () => { const r = await mandarRutina(rutinaId, tipo, valor, null); if (r.error) setError(r.error); else setAviso(`Mandada a ${r.asignados} ${r.asignados === 1 ? "socio" : "socios"}${r.omitidos ? ` (${r.omitidos} no se pudo)` : ""}.`); })}>
            {ocupado ? "Mandando…" : `Mandar a ${lista.length}`}</button>
        </div>)}
      {aviso && <p role="status" className="pildora pildora-verde whitespace-normal" data-mandar-aviso>{aviso}</p>}
      {error && <p role="alert" className="pildora pildora-rojo whitespace-normal"><Icono nombre="alerta" /> {error}</p>}
    </section>
  );
}
