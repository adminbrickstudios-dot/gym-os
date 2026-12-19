"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { ponerObjetivo, sacarObjetivo } from "./objetivos-acciones";

export type Objetivo = { id: string; tipo: "fuerza" | "asistencia" | "texto"; texto: string | null; ejercicio: string | null; meta: number | null; puesto_por: string | null; actual: number | null; cumplido: boolean | null };

const titulo = (o: Objetivo) => o.tipo === "fuerza" ? `${o.ejercicio} ${o.meta} kg` : o.tipo === "asistencia" ? `${o.meta} ${o.meta === 1 ? "vez" : "veces"} por semana` : o.texto;

/** Etapa 10 · objetivos del socio: de fuerza (con barra), de asistencia (esta semana) y propios en texto. Los del profe dicen quién los puso. */
export function Objetivos({ socioId, objetivos, ejercicios }: { socioId: string; objetivos: Objetivo[]; ejercicios: { id: string; nombre: string }[] }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [tipo, setTipo] = useState<"fuerza" | "asistencia" | "texto">("texto");
  const [texto, setTexto] = useState(""); const [ejercicio, setEjercicio] = useState(ejercicios[0]?.id ?? ""); const [meta, setMeta] = useState("");
  const [msj, setMsj] = useState<string | null>(null);
  const listo = tipo === "texto" ? texto.trim().length > 0 : tipo === "fuerza" ? !!ejercicio && Number(meta.replace(",", ".")) > 0 : Number(meta) >= 1;
  const resp = (r: { error?: string }) => { setMsj(r.error ?? null); if (!r.error) router.refresh(); };
  return (
    <section className="space-y-3" data-objetivos>
      {objetivos.length > 0 && (
        <ul className="space-y-2">
          {objetivos.map((o) => {
            const pct = o.meta && o.actual != null ? Math.min(100, Math.round((Number(o.actual) / Number(o.meta)) * 100)) : null;
            return (
              <li key={o.id} className="tarjeta p-3 space-y-2" data-objetivo={o.tipo}>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold break-words">{titulo(o)}{o.cumplido ? " · ¡Cumplido!" : ""}</p>
                  <button type="button" className="texto-suave underline min-h-11 px-2" disabled={ocupado} aria-label={`Quitar el objetivo ${titulo(o)}`} onClick={() => empezar(async () => resp(await sacarObjetivo(o.id)))}>Quitar</button>
                </div>
                {pct != null && (
                  <div><div className="h-2 rounded-full bg-[var(--borde)] overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-[var(--acento)]" style={{ width: `${pct}%` }} /></div>
                    <p className="texto-suave text-sm mt-1">{o.tipo === "fuerza" ? `Tu mejor marca: ${o.actual ?? 0} kg` : `Esta semana: ${o.actual ?? 0} de ${o.meta}`}</p></div>
                )}
                {o.puesto_por && <p className="texto-suave text-sm">Lo puso {o.puesto_por}</p>}
              </li>
            );
          })}
        </ul>
      )}
      <div className="tarjeta p-3 space-y-3" data-nuevo-objetivo>
        <p className="font-semibold">Nuevo objetivo</p>
        <label className="grid gap-1"><span className="etiqueta">Tipo</span>
          <select className="campo min-h-13" value={tipo} onChange={(e) => setTipo(e.target.value as typeof tipo)}>
            <option value="texto">Propio, en texto</option><option value="asistencia">De asistencia (veces por semana)</option>{ejercicios.length > 0 && <option value="fuerza">De fuerza (un ejercicio y un peso)</option>}
          </select></label>
        {tipo === "texto" && <label className="grid gap-1"><span className="etiqueta">Objetivo</span><input className="campo min-h-13" maxLength={120} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Correr 5 km sin parar" /></label>}
        {tipo === "fuerza" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1"><span className="etiqueta">Ejercicio</span><select className="campo min-h-13" value={ejercicio} onChange={(e) => setEjercicio(e.target.value)}>{ejercicios.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>
            <label className="grid gap-1"><span className="etiqueta">Peso a llegar (kg)</span><input className="campo min-h-13" inputMode="decimal" value={meta} onChange={(e) => setMeta(e.target.value)} /></label>
          </div>
        )}
        {tipo === "asistencia" && <label className="grid gap-1"><span className="etiqueta">Veces por semana (1 a 7)</span><input className="campo min-h-13" inputMode="numeric" value={meta} onChange={(e) => setMeta(e.target.value)} /></label>}
        <button type="button" className="boton boton-principal min-h-13" disabled={ocupado || !listo} data-agregar-objetivo
          onClick={() => empezar(async () => { const r = await ponerObjetivo(socioId, tipo, texto, tipo === "fuerza" ? ejercicio : null, tipo === "texto" ? null : Number(meta.replace(",", "."))); resp(r); if (!r.error) { setTexto(""); setMeta(""); } })}>Agregar objetivo</button>
        {msj && <Mensaje tipo="error">{msj}</Mensaje>}
      </div>
    </section>
  );
}
