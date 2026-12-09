"use client";
// Vuelta 3: qué le pide el alta online a la persona. Nombre, apellido y celular se piden siempre.
import { useState, useTransition } from "react";
import { Interruptor } from "@/components/ui/Interruptor";
import { Mensaje } from "@/components/ui/Mensaje";
import { guardarCamposAlta } from "./campos-acciones";

export type CamposDelAlta = { dni: boolean; nacimiento: boolean; mail: boolean };

export function CamposAlta({ inicial }: { inicial: CamposDelAlta }) {
  const [campos, setCampos] = useState(inicial);
  const [error, setError] = useState("");
  const [pendiente, empezar] = useTransition();
  const cambiar = (k: keyof CamposDelAlta, v: boolean) => {
    const antes = campos, nuevo = { ...campos, [k]: v };
    setCampos(nuevo);
    empezar(async () => { const r = await guardarCamposAlta(nuevo); if (r.error) setCampos(antes); setError(r.error ?? ""); });
  };
  return (
    <section className="tarjeta p-5 sm:p-6 space-y-4" data-campos-alta>
      <div><p className="titulo text-2xl">Qué pide el alta online</p><p className="texto-suave">Nombre, apellido y celular se piden siempre.</p></div>
      <fieldset disabled={pendiente} className="space-y-3">
        <Interruptor etiqueta="DNI" ayuda="Sin DNI no puede entrar marcando su número en la puerta." checked={campos.dni} onChange={(e) => cambiar("dni", e.target.checked)} />
        <Interruptor etiqueta="Fecha de nacimiento" ayuda="Sin la fecha, se le pregunta si es menor de 18." checked={campos.nacimiento} onChange={(e) => cambiar("nacimiento", e.target.checked)} />
        <Interruptor etiqueta="Mail y contraseña" ayuda="Sin mail queda la ficha, pero no se crea la cuenta de la app." checked={campos.mail} onChange={(e) => cambiar("mail", e.target.checked)} />
      </fieldset>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
    </section>
  );
}
