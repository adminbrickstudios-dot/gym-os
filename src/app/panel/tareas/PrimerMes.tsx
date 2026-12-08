"use client";
// Vuelta 3 (8/12, llave primer_mes) · los socios nuevos que hoy tienen un paso: el mensaje ya escrito (wa.me, nunca envío solo),
// "Hecho" y, en la renovación, Cobrar. La lista la calcula la base; acá solo se muestra.
import { useState, useTransition } from "react";
import { BotonCobrar } from "@/components/panel/cobrar/BotonCobrar";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { Icono } from "@/components/ui/Icono";
import { Mensaje } from "@/components/ui/Mensaje";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { marcarAvisado } from "../avisos/acciones";

export type PasoPrimerMes = { socio_id: string; nombre: string; dia: number; clave: string; titulo: string; referencia: string; telefono: string | null; mensaje: string; cobrar: boolean };

export function PrimerMes({ pasos, puedeCobrar }: { pasos: PasoPrimerMes[]; puedeCobrar: boolean }) {
  const [hechos, setHechos] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, empezar] = useTransition();
  const marcar = (p: PasoPrimerMes) => empezar(async () => {
    const r = await marcarAvisado(p.socio_id, p.clave, p.referencia);
    setError(r.error ?? null);
    if (!r.error) setHechos((h) => [...h, p.socio_id]);
  });
  const visibles = pasos.filter((p) => !hechos.includes(p.socio_id));
  if (visibles.length === 0) return null;
  return (
    <section aria-labelledby="primer-mes" className="mb-10" data-primer-mes-hoy={visibles.length}>
      <h2 id="primer-mes" className="titulo text-3xl mb-1"><Icono nombre="hoja" /> Primer mes de los nuevos</h2>
      <p className="texto-suave mb-4">Día 1, 7, 14 y 30: el que se siente acompañado el primer mes, se queda.</p>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
      <ul className="space-y-2">
        {visibles.map((p) => {
          const wa = linkWhatsappSocio(p.telefono, p.mensaje);
          return (
            <li key={p.socio_id} className="tarjeta p-4 flex flex-wrap items-center gap-3" data-paso-primer-mes={p.dia}>
              <p className="min-w-0 flex-1">
                <LinkPanel href={`/panel/socios/${p.socio_id}`} siNoEsta="texto" className="font-semibold underline">{p.nombre}</LinkPanel>
                <span className="block texto-suave">Día {p.dia}: {p.titulo.toLowerCase()}</span>
              </p>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="boton boton-principal" onClick={() => marcar(p)}><Icono nombre="mensaje" /> Escribirle</a>}
              {p.cobrar && puedeCobrar && <BotonCobrar socioId={p.socio_id} cuota origen="otro" className="boton"><Icono nombre="plata" /> Cobrar</BotonCobrar>}
              <button type="button" className="boton" disabled={pendiente} onClick={() => marcar(p)}><Icono nombre="ok" /> Hecho</button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
