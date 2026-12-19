"use client";
import { useActionState } from "react";
import { anotarInteresado, type EstadoInteresado } from "./acciones";
import { Icono } from "@/components/ui/Icono";
import { CampoAntiRobot } from "@/components/cuentas/CampoAntiRobot";

/** Tres campos: nombre, WhatsApp y qué busca. El interesado queda con la campaña de este link. */
export function FormInteresado({ codigo }: { codigo: string }) {
  const [estado, accion, enviando] = useActionState<EstadoInteresado, FormData>(anotarInteresado.bind(null, codigo), {});
  if (estado.ok) {
    return (
      <div className="tarjeta p-6 space-y-2" role="status" data-interesado-listo>
        <p className="titulo text-2xl"><Icono nombre="persona" /> ¡Listo, {estado.nombre}!</p>
        <p className="texto-suave text-lg">Recibimos tus datos. Te escribimos por WhatsApp para coordinar tu clase de prueba.</p>
      </div>
    );
  }
  return (
    <form action={accion} className="tarjeta p-6 space-y-4" data-form-interesado>
      <label className="block space-y-1"><span className="etiqueta">Tu nombre</span>
        <input name="nombre" required maxLength={80} autoComplete="name" className="campo" defaultValue={estado.datos?.nombre} /></label>
      <label className="block space-y-1"><span className="etiqueta">Tu WhatsApp</span>
        <input name="telefono" required type="tel" inputMode="tel" autoComplete="tel" placeholder="387 555 1234" className="campo" defaultValue={estado.datos?.telefono} /></label>
      <label className="block space-y-1"><span className="etiqueta">¿Qué te gustaría entrenar? <span className="texto-tenue font-normal">(opcional)</span></span>
        <input name="interes" maxLength={200} className="campo" defaultValue={estado.datos?.interes} /></label>
      <CampoAntiRobot />
      {estado.error && <p role="alert" className="texto-error">{estado.error}</p>}
      <button type="submit" disabled={enviando} className="boton boton-principal text-lg w-full sm:w-auto px-8">{enviando ? "Enviando…" : "Quiero probar"}</button>
    </form>
  );
}
