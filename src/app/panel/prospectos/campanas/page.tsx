import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Encabezado } from "@/components/panel/Marco";
import { intentar } from "@/lib/panel/intentar";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, exigirRol, rpc } from "@/lib/panel/servidor";
import { hostGimnasio, urlGimnasio } from "@/lib/urls";
import { traerLanding } from "@/lib/landing";
import { Campanas, type Campana } from "./Campanas";

export const metadata: Metadata = { title: "Campañas · Interesados" };

/** Etapa 9 · cada campaña con su link, su código de WhatsApp, lo invertido y cuánto cuesta cada socio. Llave `interesados_2`. */
export default async function PaginaCampanas() {
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado"]);
    if (!(await llavePrendida("interesados_2"))) notFound();
    const campanas = await rpc<Campana[]>("campanas_interesados_resumen", { p_gimnasio_id: panel.gimnasio.id }, { lectura: true });
    const landing = await traerLanding(hostGimnasio(panel.gimnasio.slug)).catch(() => null);
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria }).format(new Date());
    return (
      <>
        <Encabezado icono="hoja" titulo="Campañas" bajada="Un link y un código por campaña, lo que invertiste y cuánto te cuesta cada socio." />
        <Link href="/panel/socios?vista=interesados" className="texto-suave inline-flex items-center min-h-11" data-volver-interesados>← Interesados</Link>
        <Campanas campanas={campanas} linkBase={urlGimnasio(panel.gimnasio.slug, "/").replace(/\/$/, "")} whatsapp={landing && "contacto" in landing ? landing.contacto?.whatsapp ?? null : null} mes={`${hoy.slice(0, 7)}-01`} puedeInvertir={panel.yo.rol === "dueno"} />
      </>
    );
  });
}
