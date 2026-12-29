"use client";
import { direccionFinal } from "@/lib/panel/organizacion";
import Link from "@/components/Enlace";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { archivarRutina, guardarRutina, guardarRutina2, type ItemRutina } from "../acciones";
import { nombreGrupo, type Ejercicio } from "../tipos";
import { Icono } from "@/components/ui/Icono";
import { useConfirmar } from "@/components/ui/useConfirmar";
import { useCambiosSinGuardar } from "@/components/ui/useCambiosSinGuardar";
import { BorradorDeEstado, borrarBorradorDe } from "@/components/ui/BorradorDeEstado";

type Item = ItemRutina & { clave: number };
let siguiente = 1;

/** RUT-1: la rutina por días; cada día, sus ejercicios con series y repeticiones. */
export function Editor({ id, inicial, ejercicios, confirmarArchivar = false, completo = false }: { id: string | null; inicial: { nombre: string; descripcion: string; semanas?: number | null; items: ItemRutina[] }; ejercicios: Ejercicio[]; confirmarArchivar?: boolean; completo?: boolean }) {
  const [confirmar, dialogo] = useConfirmar();
  const [nombre, setNombre] = useState(inicial.nombre);
  const [descripcion, setDescripcion] = useState(inicial.descripcion);
  const [items, setItems] = useState<Item[]>(inicial.items.map((x) => ({ ...x, clave: siguiente++ })));
  const [dias, setDias] = useState(Math.max(1, ...inicial.items.map((x) => x.dia)));
  const [semanas, setSemanas] = useState<string>(inicial.semanas ? String(inicial.semanas) : "");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const router = useRouter();
  const activos = ejercicios.filter((e) => e.activo);
  // Regla 7 de FLUIDEZ: si cerrás la pestaña con cambios sin guardar, el navegador pregunta antes de perderlos.
  const huella = JSON.stringify([nombre, descripcion, items.map((x) => [x.dia, x.ejercicio_id, x.series, x.repeticiones, x.nota ?? "", x.superserie ?? "", x.calentamiento ?? false, x.porcentaje_max ?? "", x.semana_desde ?? "", x.semana_hasta ?? ""]), semanas]);
  const [guardada, setGuardada] = useState<string | null>(null);
  const [original] = useState(huella);
  const sinGuardar = huella !== original && guardada !== huella;
  useCambiosSinGuardar(sinGuardar);
  // Regla 7: lo escrito queda como borrador en el dispositivo (7 días) hasta que se guarda.
  const claveBorrador = `rutina-${id ?? "nueva"}`;
  const estadoBorrador = { nombre, descripcion, dias, semanas, items: items.map(({ clave: _c, ...resto }) => resto) };
  const traerBorrador = (b: typeof estadoBorrador) => {
    setNombre(b.nombre); setDescripcion(b.descripcion); setDias(Math.max(1, b.dias)); setSemanas(b.semanas ?? "");
    setItems(b.items.map((x) => ({ ...x, clave: siguiente++ })));
  };
  const cambiar = (clave: number, cambio: Partial<Item>) => setItems((xs) => xs.map((x) => (x.clave === clave ? { ...x, ...cambio } : x)));
  const sumar = (dia: number, ejercicio_id: string) => setItems((xs) => [...xs, { clave: siguiente++, dia, ejercicio_id, series: 3, repeticiones: "12" }]);
  const guardar = () => empezar(async () => {
    const orden = [...items].sort((a, b) => a.dia - b.dia || a.clave - b.clave).map((x) => ({ dia: x.dia, ejercicio_id: x.ejercicio_id, series: x.series, repeticiones: x.repeticiones, nota: x.nota ?? null,
      ...(completo ? { superserie: x.superserie ?? null, calentamiento: !!x.calentamiento, porcentaje_max: x.porcentaje_max ?? null, semana_desde: x.semana_desde ?? null, semana_hasta: x.semana_hasta ?? null } : {}) }));
    const r = completo ? await guardarRutina2(id, nombre, descripcion, semanas.trim() ? Number(semanas) : null, orden) : await guardarRutina(id, nombre, descripcion, orden);
    if (r.error) setError(r.error); else { setGuardada(huella); borrarBorradorDe(claveBorrador); router.push(direccionFinal("/panel/rutinas")); }
  });
  return (
    <div className="space-y-8" data-editor-rutina>
      <BorradorDeEstado clave={claveBorrador} valor={estadoBorrador} aplicar={traerBorrador} />
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="space-y-1"><span className="etiqueta">Nombre</span><input className="campo" autoFocus={!id} value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} placeholder="Fuerza 3 días" /></label>
        <label className="space-y-1"><span className="etiqueta">Para quién o para qué (opcional)</span><input className="campo" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={300} placeholder="Principiantes, hipertrofia…" /></label>
      </div>
      {completo && <label className="space-y-1 block max-w-xs"><span className="etiqueta">Semanas que dura (opcional)</span><input className="campo" inputMode="numeric" value={semanas} onChange={(e) => setSemanas(e.target.value.replace(/\D/g, "").slice(0, 2))} placeholder="Por ejemplo 8" data-rutina-semanas /></label>}
      {Array.from({ length: dias }, (_, i) => i + 1).map((dia) => {
        const delDia = items.filter((x) => x.dia === dia);
        return (
          <section key={dia} className="tarjeta p-4 sm:p-5 space-y-3" data-dia={dia}>
            <h2 className="titulo text-2xl">Día {dia}</h2>
            {delDia.length === 0 && <p className="texto-suave text-sm">Sin ejercicios todavía.</p>}
            <ul className="space-y-2">{delDia.map((x) => {
              const e = ejercicios.find((y) => y.id === x.ejercicio_id);
              return (
                <li key={x.clave} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_5rem_6rem_1fr_auto] gap-2 items-center border-b border-[var(--borde)] pb-2">
                  <span className="min-w-0"><span className="block font-semibold [overflow-wrap:anywhere]">{e?.nombre ?? "Ejercicio"}</span><span className="block text-xs texto-tenue">{e ? nombreGrupo(e.grupo) : ""}</span></span>
                  <button type="button" className="boton-texto texto-suave sm:order-last" aria-label={`Quitar ${e?.nombre ?? "ejercicio"}`} onClick={() => setItems((xs) => xs.filter((y) => y.clave !== x.clave))}><Icono nombre="cerrar" /></button>
                  <label className="text-sm"><span className="sr-only">Series</span><input className="campo !min-h-11" type="number" min={1} max={20} value={x.series} onChange={(ev) => cambiar(x.clave, { series: Number(ev.target.value) })} aria-label="Series" /></label>
                  <label className="text-sm"><span className="sr-only">Repeticiones</span><input className="campo !min-h-11" value={x.repeticiones} maxLength={20} onChange={(ev) => cambiar(x.clave, { repeticiones: ev.target.value })} aria-label="Repeticiones" placeholder="12" /></label>
                  <input className="campo !min-h-11 col-span-2 sm:col-span-1" value={x.nota ?? ""} maxLength={120} onChange={(ev) => cambiar(x.clave, { nota: ev.target.value })} aria-label="Nota" placeholder="Nota (opcional)" />
                  {completo && (
                    <div className="col-span-full flex flex-wrap items-center gap-2 text-sm" data-extras-ejercicio>
                      <label className="inline-flex items-center gap-2 min-h-11"><input type="checkbox" checked={!!x.calentamiento} onChange={(ev) => cambiar(x.clave, { calentamiento: ev.target.checked })} data-calentamiento /> Calentamiento</label>
                      <label className="inline-flex items-center gap-1">Superserie<input className="campo !min-h-11 w-16" inputMode="numeric" value={x.superserie ?? ""} onChange={(ev) => cambiar(x.clave, { superserie: ev.target.value ? Math.min(20, Number(ev.target.value.replace(/\D/g, "")) || 1) : null })} aria-label="Número de superserie" data-superserie /></label>
                      <label className="inline-flex items-center gap-1">% del máx.<input className="campo !min-h-11 w-20" inputMode="decimal" value={x.porcentaje_max ?? ""} onChange={(ev) => cambiar(x.clave, { porcentaje_max: ev.target.value ? Number(ev.target.value.replace(",", ".")) || null : null })} aria-label="Porcentaje del máximo" data-porcentaje /></label>
                      <label className="inline-flex items-center gap-1">Semanas<input className="campo !min-h-11 w-16" inputMode="numeric" value={x.semana_desde ?? ""} onChange={(ev) => cambiar(x.clave, { semana_desde: ev.target.value ? Number(ev.target.value.replace(/\D/g, "")) || null : null })} aria-label="Desde la semana" placeholder="desde" /> a <input className="campo !min-h-11 w-16" inputMode="numeric" value={x.semana_hasta ?? ""} onChange={(ev) => cambiar(x.clave, { semana_hasta: ev.target.value ? Number(ev.target.value.replace(/\D/g, "")) || null : null })} aria-label="Hasta la semana" placeholder="hasta" /></label>
                    </div>)}
                </li>
              );
            })}</ul>
            <label className="block"><span className="sr-only">Sumar ejercicio al día {dia}</span>
              <select className="campo" value="" onChange={(ev) => { if (ev.target.value) sumar(dia, ev.target.value); }} aria-label={`Sumar ejercicio al día ${dia}`}>
                <option value="">Sumar ejercicio…</option>
                {activos.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {nombreGrupo(e.grupo)}</option>)}
              </select></label>
          </section>
        );
      })}
      {dias < 7 && <button type="button" className="boton" onClick={() => setDias(dias + 1)}><Icono nombre="mas" /> Sumar día {dias + 1}</button>}
      {error && <p role="alert" className="pildora pildora-rojo"><Icono nombre="alerta" /> {error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="boton boton-principal" disabled={ocupado || items.length === 0 || nombre.trim().length < 2} onClick={guardar}>{ocupado ? "Guardando…" : "Guardar rutina"}</button>
        <Link href="/panel/rutinas" className="boton">Cancelar</Link>
        {id && <button type="button" className="boton texto-suave ml-auto" disabled={ocupado}
          onClick={async () => {
            if (confirmarArchivar && !(await confirmar(`Archivar “${nombre.trim() || "esta rutina"}”: deja de aparecer en la lista de rutinas.`, { boton: "Archivar", peligro: true }))) return;
            empezar(async () => { const r = await archivarRutina(id); if (r.error) setError(r.error); else router.push(direccionFinal("/panel/rutinas")); });
          }}>Archivar</button>}
      </div>
      {dialogo}
    </div>
  );
}
