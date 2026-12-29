"use client";
// Etapa 22 · mover una clase (arrastrando a otro día o con «Mover» en la clase elegida, para el celular) y cancelar un día. La base decide quién puede.
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { HojaD2 } from "@/components/d2/HojaD2";
import { cancelarDia, deshacerMover, moverClase, moverClaseA } from "./acciones-2";

const MS_DIA = 86400000;
type Cartel = { texto: string; mov?: string; error?: boolean };

function CartelMovida({ cartel, poner }: { cartel: Cartel; poner: (c: Cartel | null) => void }) {
  const router = useRouter();
  return (
    <div role={cartel.error ? "alert" : "status"} className="tarjeta p-3 flex flex-wrap items-center gap-3" data-cartel-mover>
      <span className="flex-1">{cartel.texto}</span>
      {cartel.mov && <button type="button" className="d2-pildora d2-p d2-toque" data-deshacer-mover onClick={async () => {
        const r = await deshacerMover(cartel.mov!); poner(r.error ? { texto: r.error, error: true } : { texto: "Listo: la clase volvió a su horario." }); router.refresh(); }}>Deshacer</button>}
      <button type="button" className="d2-pildora d2-toque" onClick={() => poner(null)}>Cerrar</button>
    </div>
  );
}
const MOVIDA = "Clase movida. Los anotados se mudan con ella y quedan en Para hacer hoy para avisarles.";
// Al mover, la clase vieja queda cancelada y la elegida cambia: el cartel con «Deshacer» vive en la grilla, que no se desarma.
const AVISO = "pase:clase-movida";

export function ArrastreClases() {
  const router = useRouter();
  const [cartel, setCartel] = useState<Cartel | null>(null);
  const arrastrada = useRef<{ id: string; inicio: string; dia: string } | null>(null);
  useEffect(() => {
    const movida = (e: Event) => setCartel((e as CustomEvent<Cartel>).detail);
    window.addEventListener(AVISO, movida);
    const ini = (e: DragEvent) => {
      const c = (e.target as HTMLElement).closest?.<HTMLElement>("[data-clase-movible]");
      if (c) { arrastrada.current = { id: c.dataset.claseD2!, inicio: c.dataset.claseInicio!, dia: c.dataset.claseDia! }; e.dataTransfer?.setData("text/plain", c.dataset.claseD2!); }
    };
    const sobre = (e: DragEvent) => { if (arrastrada.current && (e.target as HTMLElement).closest?.("[data-dia-destino]")) e.preventDefault(); };
    const soltar = async (e: DragEvent) => {
      const dest = (e.target as HTMLElement).closest?.<HTMLElement>("[data-dia-destino]"); const a = arrastrada.current;
      if (!dest || !a) return;
      e.preventDefault(); arrastrada.current = null;
      const dif = Math.round((Date.parse(`${dest.dataset.diaDestino}T12:00:00Z`) - Date.parse(`${a.dia}T12:00:00Z`)) / MS_DIA);
      if (dif === 0) return;
      const r = await moverClase(a.id, new Date(Date.parse(a.inicio) + dif * MS_DIA).toISOString());
      if (r.error) setCartel({ texto: r.error, error: true }); else { setCartel({ texto: MOVIDA, mov: r.movimiento_id }); router.refresh(); }
    };
    document.addEventListener("dragstart", ini); document.addEventListener("dragover", sobre); document.addEventListener("drop", soltar);
    return () => { window.removeEventListener(AVISO, movida); document.removeEventListener("dragstart", ini); document.removeEventListener("dragover", sobre); document.removeEventListener("drop", soltar); };
  }, [router]);
  return cartel ? <CartelMovida cartel={cartel} poner={setCartel} /> : null;
}

/** En la clase elegida: elegir el nuevo día y hora. */
export function MoverClase({ claseId, cuando }: { claseId: string; cuando: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [nuevo, setNuevo] = useState(cuando);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  return (
    <div className="space-y-2" data-mover-clase>
      {!abierto && <button type="button" className="d2-pildora d2-g d2-toque" data-mover-abrir onClick={() => { setNuevo(cuando); setAbierto(true); }}>Mover</button>}
      {abierto && (
        <div className="flex flex-wrap items-center gap-2">
          <input type="datetime-local" className="campo" aria-label="Nuevo día y hora" value={nuevo} onChange={(e) => setNuevo(e.target.value)} data-mover-cuando />
          <button type="button" className="d2-pildora d2-p d2-toque" disabled={ocupado} data-mover-confirmar onClick={() => empezar(async () => {
            const r = await moverClaseA(claseId, nuevo);
            if (r.error) { setError(r.error); return; }
            setError(null); window.dispatchEvent(new CustomEvent<Cartel>(AVISO, { detail: { texto: MOVIDA, mov: r.movimiento_id } })); setAbierto(false); router.refresh(); })}>Mover</button>
          <button type="button" className="d2-pildora d2-toque" onClick={() => setAbierto(false)}>No</button>
        </div>
      )}
      {error && <p role="alert" className="tarjeta p-3">{error}</p>}
    </div>
  );
}

/** Cancelar todas las clases de un día (o un feriado). Les queda un aviso a los anotados. */
export function CancelarDia({ dia, sedeId }: { dia: string; sedeId: string }) {
  const router = useRouter();
  const [cual, setCual] = useState(dia);
  useEffect(() => setCual(dia), [dia]);
  const [motivo, setMotivo] = useState("");
  const [feriado, setFeriado] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [ocupado, empezar] = useTransition();
  return (
    <HojaD2 enLugar etiqueta="Cancelar el día" titulo="Cancelar las clases de un día" datos={{ "data-cancelar-dia-abrir": "" }}>
      <section className="space-y-3" data-cancelar-dia>
        <label className="grid gap-1"><span className="etiqueta">Día</span><input type="date" className="campo" value={cual} onChange={(e) => { setCual(e.target.value); setMsg({}); }} data-cancelar-fecha /></label>
        <label className="grid gap-1"><span className="etiqueta">Motivo (les llega a los anotados)</span><input className="campo" value={motivo} maxLength={80} onChange={(e) => setMotivo(e.target.value)} data-cancelar-motivo /></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={feriado} onChange={(e) => setFeriado(e.target.checked)} data-cancelar-feriado /> Es un feriado (queda cargado como cierre si no hay otro ese día)</label>
        <button type="button" className="d2-pildora d2-p d2-toque" disabled={ocupado || !motivo.trim() || !cual} data-cancelar-confirmar onClick={() => empezar(async () => {
          const r = await cancelarDia(cual, motivo, feriado, sedeId);
          if (r.error) setMsg({ error: r.error });
          else { setMsg({ ok: `Se cancelaron ${r.canceladas} clases (${r.anotados} anotados)${r.cierre_creado ? "; el feriado quedó como cierre" : r.cierre_existente ? "; ya había un cierre ese día" : ""}.` }); router.refresh(); } })}>Cancelar las clases</button>
        {msg.error && <p role="alert" className="tarjeta p-3" data-cancelar-error>{msg.error}</p>}
        {msg.ok && <p role="status" className="tarjeta p-3" data-cancelar-ok>{msg.ok}</p>}
      </section>
    </HojaD2>
  );
}
