import type { Metadata } from "next";
import Link from "next/link";
import { miSocio } from "@/lib/app/socio";
import { intentar } from "@/lib/panel/intentar";
import { rpc } from "@/lib/panel/servidor";
import { llavePrendida } from "@/lib/panel/llaves";
import { disenoDos } from "@/lib/panel/diseno2";
import { Entrenar, type DatosEntreno } from "./Entrenar";

export const metadata: Metadata = { title: "Entrenar" };

/** Entrenar: el día de hoy ejercicio por ejercicio, con el peso de cada serie y el descanso. Sigue andando sin conexión y sube lo hecho al volver. */
export default async function PaginaEntrenar({ searchParams }: { searchParams: Promise<{ socio?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const { yo } = await miSocio(sp.socio);
    if (yo.elegir || !yo.socio) return <p className="texto-suave">Elegí primero <Link href="/app" className="underline">qué socio sos</Link>.</p>;
    const volver = <Link href={`/app/rutina${yo.socios.length > 1 ? `?socio=${yo.socio.socio_id}` : ""}`} className="texto-suave inline-flex min-h-11 items-center">← Mi rutina</Link>;
    if (!(await llavePrendida("rutinas_2"))) return <>{volver}<p className="texto-suave mt-4">Esta función no está prendida en tu gimnasio.</p></>;
    const datos = await rpc<DatosEntreno | null>("entrenar_datos", { p_socio_id: yo.socio.socio_id });
    if (!datos || datos.items.length === 0) return <>{volver}<p className="texto-suave mt-4 text-lg">Todavía no tenés una rutina. Pedísela a tu profe.</p></>;
    const d2 = await disenoDos();
    return <div className="space-y-4">{!d2 && volver}<Entrenar socioId={yo.socio.socio_id} datos={datos} d2={d2} /></div>;
  });
}
