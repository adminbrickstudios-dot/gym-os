"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { guardarEmergencia, guardarWhatsapp } from "./acciones2";

export type Preferencias = { emergencia_nombre: string | null; emergencia_telefono: string | null; whatsapp_acepta: boolean | null; whatsapp_cambiado_en: string | null };

/** Etapa 12 (llave app_2) · mi contacto de emergencia y si acepto mensajes de WhatsApp. */
export function MisPreferencias({ socioId, p }: { socioId: string; p: Preferencias }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [nombre, setNombre] = useState(p.emergencia_nombre ?? "");
  const [telefono, setTelefono] = useState(p.emergencia_telefono ?? "");
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const resp = (r: { error?: string }, ok: string) => { setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: ok }); if (!r.error) router.refresh(); };
  return (
    <section className="space-y-4" data-mis-preferencias>
      <div className="tarjeta p-4 space-y-3" data-emergencia>
        <h2 className="titulo text-xl">Contacto de emergencia</h2>
        <p className="texto-suave">A quién avisar si te pasa algo en el gimnasio. Solo lo ve el equipo cuando hace falta.</p>
        <label className="grid gap-1"><span className="etiqueta">Nombre</span><input className="campo min-h-13" value={nombre} maxLength={80} autoComplete="off" onChange={(e) => setNombre(e.target.value)} /></label>
        <label className="grid gap-1"><span className="etiqueta">Teléfono</span><input className="campo min-h-13" type="tel" inputMode="tel" value={telefono} placeholder="387 555 1234" autoComplete="off" onChange={(e) => setTelefono(e.target.value)} /></label>
        <button type="button" className="boton boton-principal min-h-13" disabled={ocupado} data-guardar-emergencia
          onClick={() => empezar(async () => resp(await guardarEmergencia(socioId, nombre, telefono), nombre || telefono ? "Contacto guardado." : "Contacto borrado."))}>Guardar contacto</button>
      </div>
      <div className="tarjeta p-4 space-y-3" data-whatsapp>
        <h2 className="titulo text-xl">Mensajes por WhatsApp</h2>
        <p className="texto-suave">{p.whatsapp_acepta === true ? "Aceptaste que el gimnasio te escriba por WhatsApp." : p.whatsapp_acepta === false ? "No querés que te escriban por WhatsApp." : "Todavía no elegiste. Podés cambiarlo cuando quieras."}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`boton min-h-13 ${p.whatsapp_acepta === true ? "boton-principal" : "boton-secundario"}`} disabled={ocupado} aria-pressed={p.whatsapp_acepta === true} data-whatsapp-si
            onClick={() => empezar(async () => resp(await guardarWhatsapp(socioId, true), "Listo: aceptás mensajes por WhatsApp."))}>Sí, escribanme</button>
          <button type="button" className={`boton min-h-13 ${p.whatsapp_acepta === false ? "boton-principal" : "boton-secundario"}`} disabled={ocupado} aria-pressed={p.whatsapp_acepta === false} data-whatsapp-no
            onClick={() => empezar(async () => resp(await guardarWhatsapp(socioId, false), "Listo: no te vamos a escribir por WhatsApp."))}>No, gracias</button>
        </div>
      </div>
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
    </section>
  );
}
