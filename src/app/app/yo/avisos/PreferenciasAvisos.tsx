"use client";
import { useState, useTransition } from "react";
import { guardarPreferencias } from "./acciones";

export type Preferencias = { clases: boolean; vencimiento: boolean; novedades: boolean };
const FILAS: { clave: keyof Preferencias; titulo: string; detalle: string }[] = [
  { clave: "clases", titulo: "Clases", detalle: "Si se libera un lugar o se cancela una clase" },
  { clave: "vencimiento", titulo: "Vencimiento", detalle: "Cuando tu cuota está por vencer o venció" },
  { clave: "novedades", titulo: "Novedades del gimnasio", detalle: "Feriados, horarios y lo que publique el gimnasio" },
];

export function PreferenciasAvisos({ socioId, inicial }: { socioId: string; inicial: Preferencias }) {
  const [p, setP] = useState(inicial);
  const [msj, setMsj] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const cambiar = (clave: keyof Preferencias) => {
    const nuevo = { ...p, [clave]: !p[clave] };
    setP(nuevo);
    empezar(async () => {
      const r = await guardarPreferencias(socioId, nuevo);
      if (r.error) { setP(p); setMsj(r.error); } else { setP(r.preferencias!); setMsj("Guardado."); }
    });
  };
  return (
    <ul className="space-y-2" data-preferencias-avisos>
      {FILAS.map((f) => (
        <li key={f.clave}>
          <label className="tarjeta flex items-center gap-3 px-5 py-4 min-h-[64px]">
            <span className="flex-1 min-w-0"><span className="block font-semibold">{f.titulo}</span><span className="block texto-suave text-sm">{f.detalle}</span></span>
            <input type="checkbox" className="interruptor" checked={p[f.clave]} disabled={ocupado} onChange={() => cambiar(f.clave)} data-aviso={f.clave} />
          </label>
        </li>
      ))}
      {msj && <li className="texto-suave text-sm" role="status">{msj}</li>}
    </ul>
  );
}
