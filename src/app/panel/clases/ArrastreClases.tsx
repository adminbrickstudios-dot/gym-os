"use client";
// Arrastrar una clase sobre otro día de la barra para moverla (misma hora). Sale un cartel con «Deshacer».
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deshacerMover, moverClase } from "./acciones-2";

const MS_DIA = 86400000;
export function ArrastreClases({ dia }: { dia: string }) {
  const router = useRouter();
  const [cartel, setCartel] = useState<{ texto: string; mov?: string; error?: boolean } | null>(null);
  const arrastrada = useRef<{ id: string; inicio: string } | null>(null);
  useEffect(() => {
    const ini = (e: DragEvent) => { const li = (e.target as HTMLElement).closest<HTMLElement>("[data-clase-id][data-clase-movible]"); if (li) { arrastrada.current = { id: li.dataset.claseId!, inicio: li.dataset.claseInicio! }; e.dataTransfer?.setData("text/plain", li.dataset.claseId!); } };
    const sobre = (e: DragEvent) => { if (arrastrada.current && (e.target as HTMLElement).closest("[data-dia-destino]")) e.preventDefault(); };
    const soltar = async (e: DragEvent) => {
      const dest = (e.target as HTMLElement).closest<HTMLElement>("[data-dia-destino]"); const a = arrastrada.current;
      if (!dest || !a) return; e.preventDefault(); arrastrada.current = null;
      const dif = Math.round((Date.parse(`${dest.dataset.diaDestino}T12:00:00Z`) - Date.parse(`${dia}T12:00:00Z`)) / MS_DIA);
      if (dif === 0) return;
      const nuevo = new Date(Date.parse(a.inicio) + dif * MS_DIA).toISOString();
      const r = await moverClase(a.id, nuevo);
      if (r.error) setCartel({ texto: r.error, error: true }); else { setCartel({ texto: "Clase movida. Los anotados se mudan con ella y se les avisa.", mov: r.movimiento_id }); router.refresh(); }
    };
    document.addEventListener("dragstart", ini); document.addEventListener("dragover", sobre); document.addEventListener("drop", soltar);
    return () => { document.removeEventListener("dragstart", ini); document.removeEventListener("dragover", sobre); document.removeEventListener("drop", soltar); };
  }, [dia, router]);
  if (!cartel) return null;
  return (
    <div role={cartel.error ? "alert" : "status"} className="tarjeta p-3 mb-4 flex flex-wrap items-center gap-3" data-cartel-mover>
      <span className="flex-1">{cartel.texto}</span>
      {cartel.mov && <button type="button" className="boton min-h-11" data-deshacer-mover onClick={async () => { const r = await deshacerMover(cartel.mov!); setCartel(r.error ? { texto: r.error, error: true } : { texto: "Listo: la clase volvió a su horario." }); router.refresh(); }}>Deshacer</button>}
      <button type="button" className="boton-texto texto-suave" onClick={() => setCartel(null)}>Cerrar</button>
    </div>
  );
}
