import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { propsMarca } from "@/lib/marca";
import { traerLanding } from "@/lib/landing";
import { FormInteresado } from "./FormInteresado";

export const metadata: Metadata = { title: "Probá una clase", robots: { index: false, follow: false } };

/** Etapa 9 · el link propio de una campaña (/i/A12): un formulario de 3 campos que crea el interesado con su origen y campaña. */
export default async function PaginaInteresado({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const h = await headers();
  const host = h.get("x-gymos-contexto") === "gimnasio" ? h.get("x-gimnasio-host") : null;
  if (!host || !/^[A-Za-z][A-Za-z0-9]{1,11}$/.test(codigo)) notFound();
  const landing = await traerLanding(host).catch(() => null);
  if (!landing) notFound();
  return (
    <div {...propsMarca(landing.marca)} className="min-h-dvh">
      <main className="mx-auto max-w-xl px-4 pb-24 pt-10 space-y-6">
        <h1 className="titulo text-3xl">Probá una clase en {landing.marca.nombre}</h1>
        <p className="texto-suave text-lg">Dejanos tus datos y te escribimos para coordinar.</p>
        <FormInteresado codigo={codigo.toUpperCase()} />
      </main>
    </div>
  );
}
