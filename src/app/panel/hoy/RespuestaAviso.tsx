"use client";
// Etapa 5 (llave hoy_2) · «¿Qué te dijo?»: después de avisarle o llamarle, se anota qué respondió. Va a pagar el… (queda la promesa y no se lo
// vuelve a molestar hasta ese día), Respondió, No contestó (vuelve en N días) y Se da de baja (con motivo: queda para la estadística).
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { anotarRespuesta, type Respuesta } from "./acciones";

const OPCIONES: [Respuesta["resultado"], string][] = [["va_a_pagar", "Va a pagar el…"], ["respondio", "Respondió"], ["no_contesto", "No contestó"], ["se_da_de_baja", "Se da de baja"]];

export function RespuestaAviso({ socioId, nombre, diasPorDefecto }: { socioId: string; nombre: string; diasPorDefecto: number }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [eleccion, setEleccion] = useState<Respuesta["resultado"] | null>(null);
  const [fecha, setFecha] = useState(""), [dias, setDias] = useState(String(Math.max(1, diasPorDefecto))), [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const guardar = () => {
    if (!eleccion) return;
    setError(null);
    empezar(async () => {
      const r = await anotarRespuesta(socioId, { resultado: eleccion, fecha: fecha || undefined, dias: eleccion === "no_contesto" ? Number(dias) : undefined, motivo: motivo || undefined })
        .catch((e: Error) => ({ error: e.message }));
      if (r.error) { setError(r.error); return; }
      setAbierto(false); setEleccion(null); setFecha(""); setMotivo("");
      router.refresh();
    });
  };
  if (!abierto) return <button type="button" className="boton boton-suave min-h-11" onClick={() => setAbierto(true)} data-que-te-dijo>¿Qué te dijo?</button>;
  return (
    <div className="basis-full rounded-[var(--radio)] bg-[var(--tarjeta-alta)] p-3 space-y-3" role="group" aria-label={`Qué te dijo ${nombre}`} data-panel-respuesta>
      <p className="font-semibold">¿Qué te dijo {nombre}?</p>
      <div className="flex flex-wrap gap-2">
        {OPCIONES.map(([v, t]) => (
          <button key={v} type="button" className="boton min-h-11" aria-pressed={eleccion === v} onClick={() => setEleccion(v)} data-respuesta={v}>{t}</button>
        ))}
      </div>
      {eleccion === "va_a_pagar" && <label className="block space-y-1"><span className="etiqueta">¿Qué día?</span><input type="date" className="campo" value={fecha} onChange={(e) => setFecha(e.target.value)} data-respuesta-fecha /></label>}
      {eleccion === "no_contesto" && <label className="block space-y-1"><span className="etiqueta">Volver a avisarle en (días)</span><input type="number" min={1} max={60} className="campo" value={dias} onChange={(e) => setDias(e.target.value)} data-respuesta-dias /></label>}
      {eleccion === "se_da_de_baja" && <label className="block space-y-1"><span className="etiqueta">Motivo de la baja</span><input className="campo" value={motivo} maxLength={200} onChange={(e) => setMotivo(e.target.value)} data-respuesta-motivo /></label>}
      {error && <p role="alert" className="mensaje mensaje-error">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="boton boton-principal min-h-11" disabled={!eleccion || ocupado} onClick={guardar} data-respuesta-guardar>{ocupado ? "Guardando…" : "Anotar"}</button>
        <button type="button" className="boton min-h-11" onClick={() => { setAbierto(false); setEleccion(null); setError(null); }}>Cerrar</button>
      </div>
    </div>
  );
}
