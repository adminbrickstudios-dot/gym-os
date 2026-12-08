"use client";
// Ítem 18 · La meta del mes la elige el socio (de 1 a 31 visitas); vacía, vuelve a la del gimnasio. La guarda la base.
import { useState, useTransition } from "react";
import { guardarMetaSocio } from "./acciones";

export function MetaPropia({ socioId }: { socioId: string }) {
  const [meta, setMeta] = useState("");
  const [msj, setMsj] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  return (
    <form className="tarjeta p-5 space-y-2" data-meta-propia
      onSubmit={(e) => { e.preventDefault(); if (meta.trim() && !/^([1-9]|[12][0-9]|3[01])$/.test(meta.trim())) { setMsj("Poné un número del 1 al 31, o dejalo vacío."); return; } empezar(async () => { const r = await guardarMetaSocio(socioId, meta); setMsj(r.error ?? `Listo: tu meta es ${r.meta} visitas por mes.`); }); }}>
      <label className="block space-y-1"><span className="font-semibold">Mi meta de visitas por mes</span>
        <input className="campo w-full" inputMode="numeric" name="meta" placeholder="Por ejemplo 12" value={meta} onChange={(e) => setMeta(e.target.value.slice(0, 4))} /></label>
      <p className="texto-tenue text-sm">Vacío: la del gimnasio.</p>
      <button type="submit" className="boton boton-principal w-full" disabled={ocupado}>Guardar mi meta</button>
      {msj && <p className="texto-suave text-sm" role="status">{msj}</p>}
    </form>
  );
}
