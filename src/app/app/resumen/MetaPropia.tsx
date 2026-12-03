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
      onSubmit={(e) => { e.preventDefault(); empezar(async () => { const r = await guardarMetaSocio(socioId, meta); setMsj(r.error ?? `Listo: tu meta es ${r.meta} visitas por mes.`); }); }}>
      <label className="block space-y-1"><span className="font-semibold">Mi meta de visitas por mes</span>
        <input className="campo w-full" inputMode="numeric" name="meta" placeholder="Por ejemplo 12 (vacío: la del gimnasio)" value={meta} onChange={(e) => setMeta(e.target.value.replace(/\D/g, "").slice(0, 2))} /></label>
      <button type="submit" className="boton boton-principal w-full" disabled={ocupado}>Guardar mi meta</button>
      {msj && <p className="texto-suave text-sm" role="status">{msj}</p>}
    </form>
  );
}
