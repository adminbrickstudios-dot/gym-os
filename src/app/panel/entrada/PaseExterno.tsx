"use client";
// Vuelta 3 (8/12, llave pases_externos): el que viene por Wellhub o TotalPass se anota con su código. Cuenta como visita; no hay cobro.
import { useActionState, useEffect, useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { Mensaje } from "@/components/ui/Mensaje";
import { entrarPorPase, type EstadoPase } from "./pase-acciones";

export function PaseExterno({ sedeId }: { sedeId: string }) {
  const [estado, accion, enviando] = useActionState<EstadoPase, FormData>(entrarPorPase, {});
  const [proveedor, setProveedor] = useState("wellhub");
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (estado.ok) form.current?.reset(); }, [estado]);
  return (
    <details className="tarjeta p-4" data-pase-externo>
      <summary className="font-semibold cursor-pointer"><Icono nombre="puerta" /> Entra por Wellhub o TotalPass</summary>
      <form ref={form} action={accion} className="flex flex-wrap items-end gap-3 mt-4">
        <input type="hidden" name="sede" value={sedeId} />
        <label className="block space-y-1"><span className="etiqueta">App</span>
          <select name="proveedor" className="campo" value={proveedor} onChange={(e) => setProveedor(e.target.value)}>
            <option value="wellhub">Wellhub</option><option value="totalpass">TotalPass</option>
          </select></label>
        <label className="block space-y-1"><span className="etiqueta">Su código en la app</span>
          <input name="codigo" required minLength={3} maxLength={60} autoComplete="off" className="campo" defaultValue={estado.codigo} /></label>
        {estado.falta_socio && (
          <label className="block space-y-1"><span className="etiqueta">¿De qué socio es?</span>
            <input name="socio" required maxLength={80} placeholder="DNI o nombre" autoComplete="off" className="campo" autoFocus /></label>
        )}
        <button type="submit" disabled={enviando} className="boton boton-principal">{enviando ? "Anotando…" : "Anotar la entrada"}</button>
      </form>
      {estado.error && <Mensaje tipo={estado.falta_socio ? "aviso" : "error"}>{estado.error}</Mensaje>}
      {estado.ok && <p role="status" className="mensaje mensaje-ok mt-3" data-pase-listo><Icono nombre="ok" /> {estado.ok}</p>}
    </details>
  );
}
