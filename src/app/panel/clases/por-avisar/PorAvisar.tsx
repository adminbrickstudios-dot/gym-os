"use client";
import { useState, useTransition } from "react";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { avisarAnotados, type MensajeAnotado, type PorAvisar as Item } from "../acciones-2";

export function PorAvisar({ lista, zona }: { lista: Item[]; zona: string }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const [mensajes, setMensajes] = useState<Record<string, MensajeAnotado[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const f = (d: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(d));
  const texto = (c: Item) => c.cancelada ? `Hola {nombre}! Te avisamos que se canceló {clase} del {dia}${c.motivo ? `: ${c.motivo}` : ""}. Perdón por la molestia.` : "Hola {nombre}! {clase} cambió de horario: ahora es el {dia}. Tu lugar sigue reservado.";
  return (
    <ul className="space-y-3" data-por-avisar={lista.length}>{lista.map((c) => (
      <li key={c.clase_id} className="tarjeta p-4 space-y-2" data-por-avisar-clase={c.clase_id}>
        <p><b>{c.actividad}</b> · {f(c.inicio)} · {c.cancelada ? `cancelada${c.motivo ? ` (${c.motivo})` : ""}` : "cambió de horario"} · {c.anotados} {c.anotados === 1 ? "anotado" : "anotados"}</p>
        {mensajes[c.clase_id] ? (
          <ul className="flex flex-wrap gap-2">{mensajes[c.clase_id].map((m) => { const wa = linkWhatsappSocio(m.telefono, m.mensaje);
            return <li key={m.socio_id}>{wa ? <a className="boton boton-chico" href={wa} target="_blank" rel="noopener noreferrer">{m.nombre}</a> : <span className="pildora">{m.nombre} · sin celular</span>}</li>; })}</ul>
        ) : abierta === c.clase_id ? (
          <button type="button" className="boton boton-principal min-h-11" disabled={ocupado} data-por-avisar-armar
            onClick={() => empezar(async () => { const r = await avisarAnotados(c.clase_id, texto(c)); if (r.error) setError(r.error); else { setError(null); setMensajes({ ...mensajes, [c.clase_id]: r.mensajes ?? [] }); } })}>Armar los {c.anotados} mensajes</button>
        ) : <button type="button" className="boton min-h-11" onClick={() => setAbierta(c.clase_id)} data-por-avisar-abrir>Avisar</button>}
      </li>))}
      {error && <li role="alert" className="tarjeta p-3">{error}</li>}
    </ul>
  );
}
