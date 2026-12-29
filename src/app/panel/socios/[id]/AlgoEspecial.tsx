"use client";
// Ítem 11 (2/12) · "Algo especial" en la ficha: un precio acordado por un tiempo, días extra (las cortesías de siempre, más abajo) y un plan
// a medida (un plan privado solo para este socio, en Planes). Detrás de la llave algo_especial. Es plata: nada optimista, se muestra lo que
// la base guardó; el cobro lo aplica solo.
import Link from "@/components/Enlace";
import { useState, useTransition } from "react";
import { formatearPesos, leerMonto } from "@/lib/formato";
import { Icono } from "@/components/ui/Icono";
import { anularPrecioAcordado, darPrecioAcordado } from "../acciones";

export type DatosAlgoEspecial = {
  activa: boolean; puede: boolean;
  vigente: { tipo: string; valor: number; hasta: string | null; etiqueta?: string; nombre: string } | null;
  acuerdos: { id: string; monto: number; desde: string; hasta: string | null; motivo: string | null; anulado: boolean; quien: string | null }[];
  planes_privados: { plan_id: string; nombre: string }[];
};

export function AlgoEspecial({ socioId, datos: d, zona, hoy }: { socioId: string; datos: DatosAlgoEspecial; zona: string; hoy: string }) {
  const [abierto, setAbierto] = useState(false);
  const [monto, setMonto] = useState("");
  const [desde, setDesde] = useState(hoy);
  const [hasta, setHasta] = useState("");
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  if (!d.activa) return null;
  const dia = (x: string, menos = false) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "2-digit", month: "2-digit", year: "2-digit" })
    .format(new Date(new Date(x).getTime() - (menos ? 3600_000 : 0)));
  const vivos = d.acuerdos.filter((a) => !a.anulado && (!a.hasta || new Date(a.hasta) > new Date()));
  const valor = monto.trim() === "" ? null : leerMonto(monto);
  const correr = (fn: () => Promise<{ error?: string }>, cerrar = false) => empezar(async () => {
    const r = await fn(); if (r.error) setError(r.error); else { setError(null); if (cerrar) { setAbierto(false); setMonto(""); setMotivo(""); setHasta(""); } }
  });
  return (
    <section className="mt-4 tarjeta p-4 space-y-3" data-algo-especial>
      <div className="flex flex-wrap items-center gap-2">
        <p className="titulo text-lg flex-1"><Icono nombre="regalo" /> Algo especial</p>
        {d.puede && !abierto && <button type="button" className="boton" onClick={() => setAbierto(true)} data-precio-acordado-abrir>Acordar un precio</button>}
        <button type="button" className="boton" onClick={() => document.querySelector("[data-cortesias]")?.scrollIntoView({ behavior: "smooth", block: "center" })}>Días extra</button>
        {d.puede && <Link href={`/panel/planes?privado_para=${socioId}`} className="boton" data-plan-a-medida>Plan a medida</Link>}
      </div>
      {d.vigente?.tipo === "precio" && (
        <p className="pildora pildora-verde whitespace-normal" data-precio-acordado-vigente>
          Paga {formatearPesos(d.vigente.valor)} por cuota{d.vigente.hasta ? ` hasta el ${dia(d.vigente.hasta, true)}` : ""}. El cobro lo aplica solo.
        </p>
      )}
      {vivos.length > 0 && (
        <ul className="space-y-1" data-acuerdos={vivos.length}>
          {vivos.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-2 text-[15px]">
              <span className="numero">{formatearPesos(a.monto)}</span>
              <span className="texto-suave flex-1 min-w-40">desde el {dia(a.desde)}{a.hasta ? ` hasta el ${dia(a.hasta, true)}` : ", sin fin"}{a.motivo ? ` · ${a.motivo}` : ""}{a.quien ? ` · ${a.quien}` : ""}</span>
              {d.puede && <button type="button" className="text-sm texto-tenue underline" disabled={ocupado} onClick={() => correr(() => anularPrecioAcordado(socioId, a.id))}>Anular</button>}
            </li>
          ))}
        </ul>
      )}
      {d.planes_privados.length > 0 && <p className="texto-suave text-sm">Planes privados que puede tener: {d.planes_privados.map((p) => p.nombre).join(", ")}.</p>}
      {abierto && (
        <form className="grid gap-2 sm:grid-cols-5 items-end" data-precio-acordado-form
          onSubmit={(e) => { e.preventDefault(); if (valor == null || Number.isNaN(valor)) return; correr(() => darPrecioAcordado(socioId, valor, desde, hasta, motivo), true); }}>
          <label className="space-y-1"><span className="etiqueta">Precio por cuota</span><input className="campo" inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} autoFocus aria-label="Precio acordado" /></label>
          <label className="space-y-1"><span className="etiqueta">Desde</span><input type="date" className="campo" value={desde} onChange={(e) => setDesde(e.target.value)} /></label>
          <label className="space-y-1"><span className="etiqueta">Hasta (opcional)</span><input type="date" className="campo" min={desde} value={hasta} onChange={(e) => setHasta(e.target.value)} /></label>
          <label className="space-y-1"><span className="etiqueta">Por qué (opcional)</span><input className="campo" maxLength={200} value={motivo} onChange={(e) => setMotivo(e.target.value)} /></label>
          <div className="flex gap-2"><button type="submit" className="boton boton-principal" disabled={ocupado || valor == null || Number.isNaN(valor)}>{ocupado ? "Guardando…" : "Guardar"}</button>
            <button type="button" className="boton" onClick={() => setAbierto(false)}>Cancelar</button></div>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
