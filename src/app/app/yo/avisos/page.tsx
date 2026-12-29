import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { miSocio } from "@/lib/app/socio";
import { intentar } from "@/lib/panel/intentar";
import { rpc } from "@/lib/panel/servidor";
import { PreferenciasAvisos, type Preferencias } from "./PreferenciasAvisos";

export const metadata: Metadata = { title: "Mis avisos" };

/** Ítem 21: el socio elige qué le avisamos. Lo que apaga no le llega (lo respeta la base: push, bandeja del equipo y novedades). */
export default async function MisAvisos({ searchParams }: { searchParams: Promise<{ socio?: string }> }) {
  const pedido = (await searchParams).socio;
  return intentar(async () => {
    const { yo } = await miSocio(pedido);
    if (yo.elegir || !yo.socio) return <p className="texto-suave">Elegí primero <Link href="/app" className="underline">qué socio sos</Link>.</p>;
    const q = yo.socios.length > 1 ? `?socio=${yo.socio.socio_id}` : "";
    const p = await rpc<Preferencias>("mis_avisos_preferencias", { p_socio_id: yo.socio.socio_id });
    return (
      <div className="space-y-6" data-mis-avisos>
        <Link href={`/app/yo${q}`} className="texto-suave inline-flex min-h-11 items-center">← Volver</Link>
        <h1 className="titular text-[28px]">Mis avisos</h1>
        <p className="texto-suave">Lo que apagues no te llega: ni notificaciones ni mensajes del gimnasio por eso. Lo que tenga que ver con tu cuota te lo dicen en la recepción.</p>
        <PreferenciasAvisos socioId={yo.socio.socio_id} inicial={p} />
      </div>
    );
  });
}
