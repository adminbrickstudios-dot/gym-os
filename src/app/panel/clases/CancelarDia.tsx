"use client";
// Cancelar todas las clases de un día (o un feriado) aunque ya haya cierres cargados. Les llega un aviso a los anotados.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelarDia } from "./acciones-2";

export function CancelarDia({ dia, sedeId }: { dia: string; sedeId: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [feriado, setFeriado] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [ocupado, empezar] = useTransition();
  if (!abierto) return <button type="button" className="boton" onClick={() => setAbierto(true)} data-cancelar-dia-abrir>Cancelar el día</button>;
  return (
    <section className="tarjeta p-4 space-y-3 mb-4" data-cancelar-dia>
      <h2 className="titulo text-lg">Cancelar las clases del {dia.split("-").reverse().join("/")}</h2>
      <label className="grid gap-1"><span className="etiqueta">Motivo (les llega a los anotados)</span><input className="campo" value={motivo} maxLength={80} onChange={(e) => setMotivo(e.target.value)} data-cancelar-motivo /></label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={feriado} onChange={(e) => setFeriado(e.target.checked)} data-cancelar-feriado /> Es un feriado (queda cargado como cierre si no hay otro ese día)</label>
      <div className="flex gap-2">
        <button type="button" className="boton boton-principal min-h-11" disabled={ocupado || !motivo.trim()} data-cancelar-confirmar
          onClick={() => empezar(async () => { const r = await cancelarDia(dia, motivo, feriado, sedeId); if (r.error) setMsg({ error: r.error }); else { setMsg({ ok: `Se cancelaron ${r.canceladas} clases (${r.anotados} anotados)${r.cierre_creado ? "; el feriado quedó como cierre" : r.cierre_existente ? "; ya había un cierre ese día" : ""}.` }); router.refresh(); } })}>Cancelar las clases</button>
        <button type="button" className="boton" onClick={() => setAbierto(false)}>Cerrar</button>
      </div>
      {msg.error && <p role="alert" className="tarjeta p-3" data-cancelar-error>{msg.error}</p>}
      {msg.ok && <p role="status" className="tarjeta p-3" data-cancelar-ok>{msg.ok}</p>}
    </section>
  );
}
