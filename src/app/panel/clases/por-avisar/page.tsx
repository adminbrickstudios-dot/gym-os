import type { Metadata } from "next";
import { Encabezado } from "@/components/panel/Marco";
import { Vacio } from "@/components/ui/Vacio";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, rpc } from "@/lib/panel/servidor";
import { llavePrendida } from "@/lib/panel/llaves";
import type { PorAvisar as Item } from "../acciones-2";
import { PorAvisar } from "./PorAvisar";

export const metadata: Metadata = { title: "Avisar a los anotados" };

/** Clases canceladas o movidas con anotados a los que todavía no se les avisó (llega desde «Para hacer hoy»). */
export default async function PaginaPorAvisar() {
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "clases");
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);
    const prendida = await llavePrendida("clases_2");
    const lista = prendida ? await rpc<Item[]>("clases_por_avisar", { p_gimnasio_id: panel.gimnasio.id }) : [];
    return (
      <>
        <Encabezado icono="campana" titulo="Avisar a los anotados" volver={{ href: "/panel/clases", texto: "Clases" }} volverAlOrigen bajada="Clases que se cancelaron o se movieron: escribile a cada anotado por WhatsApp." />
        {lista.length === 0 ? <Vacio icono="campana" titulo="No hay nadie para avisar">Todo lo que cambió ya tiene su aviso.</Vacio> : <PorAvisar lista={lista} zona={panel.gimnasio.zona_horaria} />}
      </>
    );
  });
}
