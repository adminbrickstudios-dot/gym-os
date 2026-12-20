import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Encabezado } from "@/components/panel/Marco";
import { intentar } from "@/lib/panel/intentar";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, exigirRol, rpc } from "@/lib/panel/servidor";
import { Vincular, type PantallaVinculada } from "./Vincular";

export const metadata: Metadata = { title: "Pantalla de la puerta" };

/** Etapa 2 (llave puerta_2) · vincular el monitor de la puerta con el código que muestra. */
export default async function PaginaPantallaPuerta() {
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);
    if (!(await llavePrendida("puerta_2"))) notFound();
    const pantallas = await rpc<PantallaVinculada[]>("pantallas_puerta_gimnasio_2", { p_gimnasio_id: panel.gimnasio.id }, { lectura: true });
    return (
      <>
        <Encabezado icono="pantalla" titulo="Pantalla de la puerta" bajada="Un monitor mirando al socio: dice si pasa o no, sin explicar por qué." />
        <Link href="/panel/entrada" className="texto-suave inline-flex items-center min-h-11" data-volver-entrada>← Entrada</Link>
        <Vincular sedes={panel.sedes} pantallas={pantallas} puedeQuitar={panel.yo.rol !== "recepcion"} />
      </>
    );
  });
}
