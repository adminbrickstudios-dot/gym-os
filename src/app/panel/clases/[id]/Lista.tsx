"use client";
import { NombreSocio } from "@/components/panel/NombreSocio";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { buscarSociosRapido, type ResultadoSocio } from "@/app/panel/acciones";
import { PuntoEstado } from "@/components/panel/Estado";
import { anotar, cancelarClase, deshacerPresente, perdonarFalta, presente } from "../acciones";
import { AvisoSalud } from "@/components/ui/AvisoSalud";
import { detectarSalud } from "@/lib/salud";
import { Mensaje } from "@/components/ui/Mensaje";
import { Vacio } from "@/components/ui/Vacio";
import { Icono } from "@/components/ui/Icono";
import { formatearCelular } from "@/lib/formato";

type Fila = { socio_id: string; nombre: string; estado: string; posicion: number | null; presente: boolean; telefono?: string | null };
const ESTADO: Record<string, string> = { confirmada: "Reservó", espera: "En espera", sin_reserva: "Vino sin reservar" };

export type FaltaClase = { socio_id: string; perdonada: boolean; motivo: string | null };
/** Ítem 19: lo calcula la base (antes_de_clase). La nota no se muestra si parece de salud. */
export type AntesDeClase = { socio_id: string; primera_vez: boolean; cumple: boolean; hito: number | null; vuelve_dias: number | null; nota: string | null };

function Antes({ a }: { a?: AntesDeClase }) {
  if (!a) return null;
  const chips = ([a.primera_vez && ["estrella", "Primera vez"], a.cumple && ["regalo", "Cumple hoy"], a.hito && ["trofeo", `Llega a ${a.hito} visitas`],
    a.vuelve_dias && ["deshacer", `Vuelve después de ${a.vuelve_dias} días`]].filter(Boolean) as [string, string][]);
  const nota = a.nota && !detectarSalud(a.nota) ? a.nota : null;
  if (!chips.length && !nota) return null;
  return (
    <span className="flex flex-wrap gap-1 mt-1" data-antes-de-clase>
      {chips.map(([i, c]) => <span key={c} className="pildora !text-xs"><Icono nombre={i} /> {c}</span>)}
      {nota && <span className="block w-full text-sm texto-suave italic" data-nota-equipo>“{nota}”</span>}
    </span>
  );
}

export function Lista({ claseId, filas, reserva, puedeCancelar, cancelada, buscaSocios, soloPresente = false, soloLectura = false, faltas = [], fotos = {}, antes = {} }: { soloLectura?: boolean; soloPresente?: boolean; antes?: Record<string, AntesDeClase>; claseId: string; filas: Fila[]; reserva: boolean; puedeCancelar: boolean; cancelada: boolean; buscaSocios: boolean; faltas?: FaltaClase[]; fotos?: Record<string, string> }) {
  const [error, setError] = useState<string | null>(null);
  // VD-46Q: perdonar una falta desde la lista (solo llega `faltas` al dueño y al encargado, con la clase ya terminada).
  const [perdonando, setPerdonando] = useState<string | null>(null);
  const [motivoPerdon, setMotivoPerdon] = useState("");
  const [ocupado, empezar] = useTransition();
  // F0.4 · "Presente" se ve al instante; si la base lo rechaza, vuelve atrás y dice por qué.
  // Reservar o marcar presente a alguien que todavía no está en la lista lo suma al instante (con su estado provisorio).
  const [filasYa, marcarYa] = useOptimistic(filas, (act: Fila[], q: { id: string; nombre: string; estado: "presente" | "reservar" }) => {
    const esta = act.some((x) => x.socio_id === q.id);
    if (q.estado === "presente") return esta ? act.map((x) => (x.socio_id === q.id ? { ...x, presente: true } : x)) : [...act, { socio_id: q.id, nombre: q.nombre, estado: "sin_reserva", posicion: null, presente: true }];
    return esta ? act : [...act, { socio_id: q.id, nombre: q.nombre, estado: "confirmada", posicion: null, presente: false }];
  });
  const [texto, setTexto] = useState("");
  const [encontrados, setEncontrados] = useState<ResultadoSocio[]>([]);
  const [cancelando, setCancelando] = useState(false);
  const [motivo, setMotivo] = useState("");
  // CLA-7: deshacer un presente (se pide el motivo en la misma fila).
  const [deshaciendo, setDeshaciendo] = useState<string | null>(null);
  const [porQue, setPorQue] = useState("");
  const correr = (f: () => Promise<{ error?: string }>, ya?: { id: string; nombre: string; estado: "presente" | "reservar" }) => empezar(async () => { if (ya) marcarYa(ya); const r = await f(); setError(r.error ?? null); if (!r.error) { setTexto(""); setEncontrados([]); } });

  useEffect(() => {
    if (!buscaSocios || texto.trim().length < 2) { setEncontrados([]); return; }
    const t = setTimeout(async () => setEncontrados((await buscarSociosRapido(texto.trim())).socios ?? []), 150);
    return () => clearTimeout(t);
  }, [texto, buscaSocios]);

  return (
    <div className="space-y-8">
      {error && <Mensaje tipo="error">{error}</Mensaje>}
      {filasYa.length === 0 ? <Vacio icono="persona" titulo="Todavía no se anotó nadie">Los socios se anotan desde su app{buscaSocios ? "; también los podés sumar acá." : "; en la recepción también los pueden sumar."}</Vacio> : (
        <ul className="space-y-2">
          {filasYa.map((f) => (
            <li key={f.socio_id} className="tarjeta flex flex-wrap items-center gap-4 px-4 py-3 min-h-[64px]">
              {/* FA-11: la foto de cada anotado (o sus iniciales), para reconocerlo en la sala. */}
              <span className="flex-none size-12 rounded-[var(--radio)] overflow-hidden grid place-items-center titulo text-xl bg-[var(--tarjeta-alta)]" data-foto-anotado={fotos[f.socio_id] ? "si" : "no"} aria-hidden>
                {fotos[f.socio_id]
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={`/panel/socios/${f.socio_id}/foto?v=${fotos[f.socio_id]}`} alt="" loading="lazy" className="w-full h-full object-cover" />
                  : f.nombre.trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate"><NombreSocio id={f.socio_id} className="font-semibold text-lg hover:underline">{f.nombre}</NombreSocio></span>
                <Antes a={antes[f.socio_id]} />
                {f.telefono && <a href={`https://wa.me/${f.telefono.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="block text-sm texto-suave underline" data-telefono-lista><Icono nombre="mensaje" /> {formatearCelular(f.telefono)}</a>}
                <span className="block texto-suave text-sm">{f.estado === "espera" && f.posicion ? `${f.posicion}° en espera` : ESTADO[f.estado] ?? f.estado}</span>
              </span>
              {f.presente && deshaciendo === f.socio_id ? (
                <form className="flex flex-wrap items-center gap-2 basis-full sm:basis-auto" onSubmit={(e) => { e.preventDefault(); if (porQue.trim()) correr(() => deshacerPresente(claseId, f.socio_id, porQue)); setDeshaciendo(null); setPorQue(""); }}>
                  <input autoFocus className="campo !w-auto flex-1 min-w-40" value={porQue} onChange={(e) => setPorQue(e.target.value)} placeholder="¿Por qué? Ej: lo marqué por error" aria-label={`Por qué se deshace el presente de ${f.nombre}`} />
                  <button type="submit" className="boton !min-h-11" disabled={!porQue.trim() || ocupado}>Deshacer</button>
                  <button type="button" className="boton-texto texto-suave" onClick={() => setDeshaciendo(null)}>Volver</button>
                </form>
              ) : f.presente ? (
                <span className="flex items-center gap-2">
                  <span className="pildora pildora-verde"><Icono nombre="ok" /> Presente</span>
                  {!soloLectura && <button type="button" className="boton-texto texto-suave text-sm" onClick={() => setDeshaciendo(f.socio_id)} aria-label={`Deshacer el presente de ${f.nombre}`}><Icono nombre="deshacer" /> Deshacer</button>}
                </span>
              )
                : !cancelada && !soloLectura && f.estado !== "espera" && <button type="button" disabled={ocupado} className="boton !min-h-11" onClick={() => correr(() => presente(claseId, f.socio_id), { id: f.socio_id, nombre: f.nombre, estado: "presente" })}><Icono nombre="ok" /> Presente</button>}
              {!f.presente && !soloLectura && faltas.find((x) => x.socio_id === f.socio_id) && (() => {
                const x = faltas.find((y) => y.socio_id === f.socio_id)!;
                if (x.perdonada) return <span className="pildora basis-full sm:basis-auto" data-falta-perdonada><Icono nombre="usuarios" /> Falta perdonada: {x.motivo}</span>;
                if (perdonando !== f.socio_id) return <button type="button" className="boton !min-h-11" onClick={() => { setPerdonando(f.socio_id); setMotivoPerdon(""); }} data-perdonar-falta aria-label={`Perdonar la falta de ${f.nombre}`}><Icono nombre="usuarios" /> Perdonar falta</button>;
                return (
                  <form className="flex flex-wrap items-center gap-2 basis-full" onSubmit={(e) => { e.preventDefault(); if (motivoPerdon.trim().length >= 3 && !detectarSalud(motivoPerdon)) { const m = motivoPerdon.trim(); setPerdonando(null); correr(() => perdonarFalta(claseId, f.socio_id, m)); } }} data-form-perdon>
                    <input autoFocus className="campo !w-auto flex-1 min-w-40" maxLength={300} value={motivoPerdon} onChange={(e) => setMotivoPerdon(e.target.value)} placeholder="¿Por qué? Ej: avisó por teléfono" aria-label={`Motivo para perdonar la falta de ${f.nombre}`} />
                    <button type="submit" className="boton !min-h-11" disabled={motivoPerdon.trim().length < 3 || !!detectarSalud(motivoPerdon) || ocupado} data-confirmar-perdon>Perdonar</button>
                    <button type="button" className="boton-texto texto-suave" onClick={() => setPerdonando(null)}>Volver</button>
                    <span className="basis-full"><AvisoSalud texto={motivoPerdon} /></span>
                  </form>
                );
              })()}
            </li>
          ))}
        </ul>
      )}

      {!cancelada && buscaSocios && (
        <section>
          <p className="titulo text-xl mb-2"><Icono nombre="mas" /> Agregar a alguien</p>
          <input value={texto} onChange={(e) => setTexto(e.target.value)} className="campo" placeholder="Buscar socio" aria-label="Buscar socio para la clase" />
          <ul className="mt-2 space-y-1">
            {encontrados.map((s) => (
              <li key={s.socio_id} className="flex items-center gap-3 px-2 py-2">
                <PuntoEstado color={s.color} />
                <span className="flex-1 truncate font-semibold">{s.nombre}</span>
                {reserva && !soloPresente && <button type="button" disabled={ocupado} className="boton boton-chico" onClick={() => correr(() => anotar(claseId, s.socio_id), { id: s.socio_id, nombre: s.nombre, estado: "reservar" })}>Reservar</button>}
                <button type="button" disabled={ocupado} className="boton boton-chico" onClick={() => correr(() => presente(claseId, s.socio_id), { id: s.socio_id, nombre: s.nombre, estado: "presente" })}>Presente</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!cancelada && puedeCancelar && (
        cancelando ? (
          <form className="tarjeta p-4 space-y-3" onSubmit={(e) => { e.preventDefault(); if (motivo.trim()) correr(() => cancelarClase(claseId, motivo)); }}>
            <p className="font-semibold">¿Por qué se cancela? Les llega a los anotados.</p>
            <input autoFocus className="campo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej: el profe está enfermo" />
            <div className="flex gap-2"><button type="submit" className="boton boton-peligro" disabled={!motivo.trim() || ocupado}>Cancelar la clase</button><button type="button" className="boton" onClick={() => setCancelando(false)}>Volver</button></div>
          </form>
        ) : <button type="button" className="boton texto-suave" onClick={() => setCancelando(true)}><Icono nombre="prohibido" /> Cancelar esta clase</button>
      )}
    </div>
  );
}
