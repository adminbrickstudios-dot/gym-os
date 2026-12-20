"use client";
import { useState, useTransition } from "react";
import { Mensaje } from "@/components/ui/Mensaje";
import { guardarBloquesTv } from "./acciones-bloques";

export type AjusteTv = { tv_id: string; nombre: string; bloques: string[]; noche_desde: string | null; noche_hasta: string | null; rotar_segundos: number };
const BLOQUES = [["clase", "La clase de ahora y la que sigue"], ["constantes", "Los más constantes del mes"], ["cumples", "Cumpleaños de hoy"], ["novedades", "Novedades del gimnasio"], ["promos", "Promos (las que cargues abajo)"]] as const;

/** Etapa 13 (llave tv_2): qué bloques rotan en cada TV y desde qué hora se apaga de noche. */
export function ConfigBloques({ gimnasioId, ajustes, puedeEditar }: { gimnasioId: string; ajustes: AjusteTv[]; puedeEditar: boolean }) {
  return (
    <section className="space-y-3" data-tv-bloques>
      <h2 className="titulo text-xl">Qué muestra cada TV</h2>
      {ajustes.map((a) => <Fila key={a.tv_id} gimnasioId={gimnasioId} a={a} puedeEditar={puedeEditar} />)}
    </section>
  );
}

function Fila({ gimnasioId, a, puedeEditar }: { gimnasioId: string; a: AjusteTv; puedeEditar: boolean }) {
  const [bl, setBl] = useState<string[]>(a.bloques);
  const [desde, setDesde] = useState(a.noche_desde?.slice(0, 5) ?? ""); const [hasta, setHasta] = useState(a.noche_hasta?.slice(0, 5) ?? "");
  const [rotar, setRotar] = useState(a.rotar_segundos);
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const [ocupado, empezar] = useTransition();
  const alternar = (k: string) => setBl((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));
  return (
    <div className="tarjeta p-4 space-y-3" data-tv-config={a.nombre}>
      <p className="font-semibold">{a.nombre}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {BLOQUES.map(([k, t]) => (
          <label key={k} className="flex items-center gap-3 min-h-11"><input type="checkbox" className="size-6" checked={bl.includes(k)} disabled={!puedeEditar} onChange={() => alternar(k)} data-bloque={k} /> {t}</label>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1"><span className="etiqueta">Modo noche desde</span><input type="time" className="campo min-h-13" value={desde} disabled={!puedeEditar} onChange={(e) => setDesde(e.target.value)} data-noche-desde /></label>
        <label className="grid gap-1"><span className="etiqueta">Hasta</span><input type="time" className="campo min-h-13" value={hasta} disabled={!puedeEditar} onChange={(e) => setHasta(e.target.value)} data-noche-hasta /></label>
        <label className="grid gap-1"><span className="etiqueta">Cambia cada (segundos)</span><input type="number" min={5} max={60} className="campo min-h-13" value={rotar} disabled={!puedeEditar} onChange={(e) => setRotar(Number(e.target.value))} /></label>
      </div>
      {puedeEditar && <button type="button" className="boton boton-principal min-h-13" disabled={ocupado || bl.length === 0} data-guardar-bloques
        onClick={() => empezar(async () => { const r = await guardarBloquesTv(gimnasioId, a.tv_id, bl, desde, hasta, rotar); setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: "Guardado." }); })}>Guardar</button>}
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
    </div>
  );
}
