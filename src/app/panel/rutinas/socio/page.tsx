import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { Encabezado } from "@/components/panel/Marco";
import { MarcasProgreso, type Progreso } from "@/components/rutinas/Progreso";
import { Objetivos, type Objetivo } from "@/components/rutinas/Objetivos";
import { llavePrendida } from "@/lib/panel/llaves";
import { intentar } from "@/lib/panel/intentar";
import { ErrorDatos, contextoPanel, exigirRol, exigirSeccion, rpc } from "@/lib/panel/servidor";

export const metadata: Metadata = { title: "Progreso del socio" };

/** RUT-3: lo que ve el profe de un socio: su rutina y sus marcas. */
export default async function ProgresoSocio({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado", "profe"]);
    exigirSeccion(panel, "rutinas");
    if (!id) throw new ErrorDatos("Falta elegir el socio. Abrí la rutina desde su ficha.");
    const [p, r] = await Promise.all([
      rpc<Progreso>("progreso_socio", { p_socio_id: id }),
      rpc<{ nombre: string } | null>("rutina_de_socio", { p_socio_id: id }),
    ]);
    const conObjetivos = await llavePrendida("rutinas_2");
    const [objetivos, ejercicios] = conObjetivos ? await Promise.all([
      rpc<Objetivo[]>("objetivos_de_socio", { p_socio_id: id }),
      rpc<{ id: string; nombre: string; activo: boolean }[]>("ejercicios_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
    ]) : [null, []];
    return (
      <>
        <Link href="/panel/rutinas" className="texto-suave">← Rutinas</Link>
        <Encabezado icono="trofeo" titulo={p.socio} bajada={r ? `Rutina: ${r.nombre}` : "Sin rutina asignada"} />
        <MarcasProgreso datos={p} zona={panel.gimnasio.zona_horaria} />
        {objetivos && <section className="space-y-3 pt-4"><h2 className="titulo text-2xl">Objetivos</h2><Objetivos socioId={id} objetivos={objetivos} ejercicios={ejercicios.filter((e) => e.activo)} /></section>}
      </>
    );
  });
}
