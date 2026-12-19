"use client";
// Entrenar: ejercicio por ejercicio. Cada serie se guarda en el celular con un id propio y se sube cuando hay conexión (sin duplicar).
import { useCallback, useEffect, useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { enviarSeries, type SerieCola } from "./acciones";

type Item = { ejercicio_id: string; ejercicio: string; grupo: string | null; video_url: string | null; series: number; repeticiones: string; nota: string | null; descanso_seg: number;
  ultimo: { peso: number | null; repeticiones: number | null } | null; sugerido: { peso: number; texto: string } | null; alternativas: { ejercicio_id: string; nombre: string }[]; dia: number; superserie?: number | null; calentamiento?: boolean };
export type DatosEntreno = { rutina: string; dia: number; semana?: number; semanas?: number | null; items: Item[]; hechas: { ejercicio_id: string; serie: number }[] };
type Hecha = { n: number; peso: number | null; reps: number | null };

const CLAVE = (s: string) => `pase.entrenar.cola.${s}`;
const leerCola = (s: string): SerieCola[] => { try { return JSON.parse(localStorage.getItem(CLAVE(s)) ?? "[]"); } catch { return []; } };
const num = (t: string) => { const n = Number(t.replace(",", ".")); return t.trim() === "" || !Number.isFinite(n) ? null : n; };

export function Entrenar({ socioId, datos }: { socioId: string; datos: DatosEntreno }) {
  const [lista, setLista] = useState<Item[]>(datos.items);
  const [idx, setIdx] = useState(0);
  const [hechas, setHechas] = useState<Record<string, Hecha[]>>(() => {
    const m: Record<string, Hecha[]> = {};
    for (const h of datos.hechas) (m[h.ejercicio_id] ??= []).push({ n: h.serie, peso: null, reps: null });
    return m;
  });
  const [peso, setPeso] = useState(""); const [reps, setReps] = useState("");
  const [descanso, setDescanso] = useState<number | null>(null);
  const [pendientes, setPendientes] = useState(0);
  const [enLinea, setEnLinea] = useState(true);
  const [aviso, setAviso] = useState<string | null>(null);
  const [cambiando, setCambiando] = useState(false);
  const subiendo = useRef(false);
  const item = lista[idx];

  const subir = useCallback(async () => {
    if (subiendo.current) return; subiendo.current = true;
    try {
      for (let vuelta = 0; vuelta < 5; vuelta++) {
      const cola = leerCola(socioId);
      if (cola.length === 0) { setPendientes(0); return; }
      const r = await enviarSeries(socioId, cola);
      // Se relee la cola: mientras subía pudo anotarse otra serie, y esa no se puede perder.
      const sacar = new Set([...r.listas, ...r.errores.filter((e) => /no es de este|Anotá|va de|no existe/.test(e.error)).map((e) => e.id)]);
      const quedan = leerCola(socioId).filter((c) => !sacar.has(c.id));
      localStorage.setItem(CLAVE(socioId), JSON.stringify(quedan));
      setPendientes(quedan.length);
      if (r.errores.some((e) => sacar.has(e.id))) setAviso("Una serie no se pudo guardar y se descartó.");
      if (quedan.length === 0 || r.listas.length === 0) return;   // nada nuevo que subir: se espera a la próxima conexión
      }
    } catch { /* sin conexión: queda en el celular */ } finally { subiendo.current = false; }
  }, [socioId]);

  useEffect(() => {
    setPendientes(leerCola(socioId).length); setEnLinea(navigator.onLine);
    const on = () => { setEnLinea(true); void subir(); }; const off = () => setEnLinea(false);
    window.addEventListener("online", on); window.addEventListener("offline", off); void subir();
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, [socioId, subir]);

  useEffect(() => {
    if (descanso == null) return;
    if (descanso <= 0) { setDescanso(null); try { navigator.vibrate?.(300); } catch { /* sin vibración */ } return; }
    const t = setTimeout(() => setDescanso((d) => (d == null ? null : d - 1)), 1000);
    return () => clearTimeout(t);
  }, [descanso]);

  useEffect(() => {
    if (!item) return;
    setPeso(item.sugerido ? String(item.sugerido.peso).replace(".", ",") : item.ultimo?.peso != null ? String(item.ultimo.peso).replace(".", ",") : "");
    setReps(item.ultimo?.repeticiones != null ? String(item.ultimo.repeticiones) : ""); setCambiando(false);
  }, [item?.ejercicio_id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item) return <div className="tarjeta p-5 space-y-2" data-entrenar-fin><p className="titulo text-2xl"><Icono nombre="trofeo" /> ¡Listo por hoy!</p><p className="texto-suave">Terminaste el día. {pendientes > 0 ? `Quedan ${pendientes} series para subir cuando vuelva la conexión.` : "Todo quedó guardado."}</p></div>;

  const hechasItem = hechas[item.ejercicio_id] ?? [];
  const siguienteSerie = Math.min(item.series, hechasItem.length + 1);
  const completo = hechasItem.length >= item.series;
  const registrar = () => {
    const p = num(peso), r = num(reps);
    if (p == null && r == null) { setAviso("Anotá el peso o las repeticiones."); return; }
    setAviso(null);
    const s: SerieCola = { id: crypto.randomUUID(), dia: item.dia, ejercicio_id: item.ejercicio_id, serie: siguienteSerie, peso: p, repeticiones: r == null ? null : Math.round(r) };
    localStorage.setItem(CLAVE(socioId), JSON.stringify([...leerCola(socioId), s])); setPendientes(leerCola(socioId).length);
    setHechas({ ...hechas, [item.ejercicio_id]: [...hechasItem, { n: siguienteSerie, peso: p, reps: s.repeticiones }] });
    setDescanso(item.descanso_seg); void subir();
  };
  const quitar = () => { setLista(lista.filter((_, i) => i !== idx)); setIdx(Math.min(idx, lista.length - 2)); };
  const saltar = () => { const resto = lista.filter((_, i) => i !== idx); setLista([...resto, item]); setIdx(Math.min(idx, resto.length - 1)); };
  const cambiar = (a: { ejercicio_id: string; nombre: string }) => { setLista(lista.map((x, i) => (i === idx ? { ...x, ejercicio_id: a.ejercicio_id, ejercicio: a.nombre, video_url: null, ultimo: null, sugerido: null } : x))); setCambiando(false); };
  const m = (d: number) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-4" data-entrenar>
      <div className="flex items-center justify-between gap-2 texto-suave text-sm">
        <span>{datos.rutina} · {datos.semanas ? `Semana ${datos.semana} de ${datos.semanas} · ` : ""}Día {datos.dia} · {Math.min(idx + 1, lista.length)} de {lista.length}</span>
        <span data-entrenar-estado className={enLinea ? "" : "pildora pildora-amarillo"}>{enLinea ? (pendientes ? `Subiendo ${pendientes}…` : "Todo guardado") : `Sin conexión · ${pendientes} para subir`}</span>
      </div>
      <div className="tarjeta p-5 space-y-3">
        <h1 className="titular text-[26px]" data-entrenar-ejercicio>{item.ejercicio}</h1>
        {(item.calentamiento || item.superserie) && <p className="flex flex-wrap gap-2" data-entrenar-etiquetas>
          {item.calentamiento && <span className="pildora">Calentamiento</span>}
          {item.superserie && <span className="pildora">Superserie {item.superserie}: {lista.filter((x) => x.superserie === item.superserie).map((x) => x.ejercicio).join(" + ")}</span>}</p>}
        <p className="texto-suave">{item.series} series de {item.repeticiones}{item.nota ? ` · ${item.nota}` : ""}</p>
        {item.sugerido && <p className="pildora" data-entrenar-sugerido>{item.sugerido.texto}</p>}
        {item.video_url && <a href={item.video_url} target="_blank" rel="noopener noreferrer" className="boton boton-chico">Ver cómo se hace</a>}
        <div className="flex flex-wrap gap-2" aria-label="Series">{Array.from({ length: item.series }, (_, i) => i + 1).map((n) => <span key={n} className={`pildora !min-h-11 !min-w-11 justify-center ${hechasItem.some((h) => h.n === n) ? "pildora-verde" : ""}`}>{hechasItem.some((h) => h.n === n) ? <Icono nombre="ok" /> : n}</span>)}</div>
        {!completo && (
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1"><span className="etiqueta">Peso (kg)</span><input className="campo text-2xl" inputMode="decimal" value={peso} onChange={(e) => setPeso(e.target.value)} data-entrenar-peso /></label>
            <label className="grid gap-1"><span className="etiqueta">Repeticiones</span><input className="campo text-2xl" inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value.replace(/\D/g, ""))} data-entrenar-reps /></label>
          </div>)}
        {aviso && <p role="alert" className="pildora pildora-rojo whitespace-normal">{aviso}</p>}
        {completo
          ? <button type="button" className="boton boton-principal w-full min-h-14" data-entrenar-siguiente onClick={() => (idx < lista.length - 1 ? setIdx(idx + 1) : setLista([]))}>Siguiente ejercicio</button>
          : <button type="button" className="boton boton-principal w-full min-h-14" data-entrenar-serie onClick={registrar}>Hice la serie {siguienteSerie}</button>}
        {descanso != null && <p className="titulo text-3xl text-center" role="timer" data-entrenar-descanso>Descanso {m(descanso)} <button type="button" className="boton-texto texto-suave text-base" onClick={() => setDescanso(null)}>Saltar</button></p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="boton min-h-11" disabled={idx === 0} onClick={() => setIdx(idx - 1)} data-entrenar-volver>Volver</button>
        <button type="button" className="boton min-h-11" disabled={lista.length < 2} onClick={saltar} data-entrenar-saltar>Saltar</button>
        {item.alternativas.length > 0 && <button type="button" className="boton min-h-11" onClick={() => setCambiando(!cambiando)} data-entrenar-cambiar>Cambiar</button>}
        <button type="button" className="boton min-h-11" onClick={quitar} data-entrenar-borrar>Sacar de hoy</button>
      </div>
      {cambiando && <ul className="grid gap-2" data-entrenar-alternativas>{item.alternativas.map((a) => <li key={a.ejercicio_id}><button type="button" className="boton w-full min-h-11" onClick={() => cambiar(a)}>{a.nombre}</button></li>)}</ul>}
    </div>
  );
}
