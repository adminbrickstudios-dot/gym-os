import type { Metadata } from "next";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, rpc } from "@/lib/panel/servidor";
import { Ejercicios } from "./Ejercicios";
import type { Ejercicio } from "./tipos";
import { llavePrendida } from "@/lib/panel/llaves";
import { RutinasD2, type DetalleD2 } from "./RutinasD2";
import "@/components/d2/d2.css";
import { Biblioteca, type PlantillaPase } from "./Biblioteca";
import type { OpcionesMandar } from "./editar/MandarA";

export const metadata: Metadata = { title: "Rutinas" };
type Rutina = { id: string; nombre: string; descripcion: string | null; dias: number; ejercicios: number; plantilla?: boolean; asignados?: number };
type Progreso = { socio_id: string; nombre: string; rutina: string; asignada_en: string; cambiar_en: string | null; toca_cambiar: boolean; veces_30: number; ultima: string | null; hoy: boolean };


/** RUT-1 + VD-20: las rutinas y plantillas, quién la hizo, y la biblioteca de ejercicios. */
export default async function Rutinas({ searchParams }: { searchParams: Promise<{ rutina?: string; dia?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado", "recepcion", "profe"]);
    exigirSeccion(panel, "rutinas");
    // Etapa 19: la recepción ve las rutinas y las manda; no las edita ni ve ejercicios, biblioteca ni seguimiento del equipo.
    const soloMandar = panel.yo.rol === "recepcion";
    const [rutinas, ejercicios, progreso, activas] = await Promise.all([
      rpc<Rutina[]>("rutinas_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      rpc<Ejercicio[]>("ejercicios_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      soloMandar ? Promise.resolve([] as Progreso[]) : rpc<Progreso[]>("rutinas_progreso_equipo", { p_gimnasio_id: panel.gimnasio.id }),
      // C2 (9/12): con la llave mejoras_listas, sacar un ejercicio pide confirmación.
      rpc<string[]>("funciones_nuevas_activas", { p_gimnasio_id: panel.gimnasio.id }),
    ]);
    const conBiblioteca = ["dueno", "encargado", "profe"].includes(panel.yo.rol) && (await llavePrendida("rutinas_2"));
    const opcionesMandar = soloMandar ? await rpc<OpcionesMandar>("opciones_mandar_rutina", { p_gimnasio_id: panel.gimnasio.id }) : null;
    const biblioteca = conBiblioteca ? await rpc<PlantillaPase[]>("biblioteca_pase", { p_gimnasio_id: panel.gimnasio.id }) : null;
    const hayEjercicios = !soloMandar && ejercicios.some((e) => e.activo);
    const plantillas = rutinas.filter((r) => r.plantilla);
    const propias = rutinas.filter((r) => !r.plantilla);
    const todas = [...plantillas, ...propias];
    const elegida = todas.find((r) => r.id === sp.rutina) ?? todas[0] ?? null;
    const detalle = elegida ? await rpc<DetalleD2>(activas.includes("rutinas_2") ? "rutina_detalle_2" : "rutina_detalle", { p_rutina_id: elegida.id }) : null;
    return (
      <>
        <RutinasD2 rutinas={todas} elegida={elegida} detalle={detalle} ejercicios={ejercicios} progreso={progreso} dia={Number(sp.dia) || 1} puedeCrear={hayEjercicios} esProfe={panel.yo.rol === "profe"} opcionesMandar={opcionesMandar} conMenu={["dueno", "encargado"].includes(panel.yo.rol)} />
        {!soloMandar && (
          <div className="space-y-12 mt-10 pb-24" id="ejercicios-rutinas">
            {biblioteca && panel.yo.rol !== "profe" && <Biblioteca plantillas={biblioteca} />}
            <Ejercicios ejercicios={ejercicios} confirmarSacar={activas.includes("mejoras_listas")} />
          </div>
        )}
      </>
    );
  });
}
