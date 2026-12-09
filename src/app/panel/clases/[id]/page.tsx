import type { Metadata } from "next";
import { VolverAlOrigen } from "@/components/panel/VolverAlOrigen";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirSeccion, lectura, rpc, rpcLote } from "@/lib/panel/servidor";
import { Lista, type AntesDeClase, type FaltaClase } from "./Lista";
import { Wod } from "./Wod";
import { Avisar } from "./Avisar";
import { ReemplazarProfe, type Reemplazo } from "./ReemplazarProfe";
import { Lugares } from "./Lugares";
import { CambiarSoloEsta } from "./CambiarSoloEsta";
import { Notas } from "@/components/panel/Notas";
import type { MapaLugares, OcupadoEquipo } from "@/lib/clases/lugares";
import { Icono } from "@/components/ui/Icono";

export const metadata: Metadata = { title: "Clase" };
type Fila = { socio_id: string; nombre: string; estado: string; posicion: number | null; presente: boolean; telefono?: string | null };
type Clase = { clase_id: string; actividad: string; emoji: string | null; inicio: string; fin: string; profe: string | null; cupo: number | null; confirmadas: number; cancelada: boolean; cancelada_motivo: string | null; wod: string | null; wod_por: string | null };

export default async function DetalleClase({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ver?: string }> }) {
  const { id } = await params;
  const { ver } = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "clases");
    // Ítem 19: todo en un viaje (lote_lecturas); antes eran seis.
    const pc = { p_clase_id: id };
    const [filas, clase, avisos, lugares, fotosLista0, antes0, activas] = await rpcLote(
      lectura<Fila[]>("lista_clase", pc),
      lectura<Clase>("clase_detalle", pc),
      lectura<{ texto: string; por: string; creado_en: string; personas: number; avisados?: number }[]>("avisos_clase", pc),
      // COM-12: la sala numerada (null si no lo está).
      lectura<MapaLugares<OcupadoEquipo> | null>("lugares_clase", pc),
      // FA-11: la foto de cada anotado.
      lectura<{ socio_id: string; version: string }[] | null>("fotos_de_clase", pc, true),
      // Ítem 19: lo que el profe tiene que saber de cada anotado (primera vez, cumple, hito, vuelve, nota). Si falla, la lista sigue igual.
      lectura<AntesDeClase[] | null>("antes_de_clase", pc, true),
      // Vuelta 3: las llaves prendidas, para "Cambiar solo esta" y las notas.
      lectura<string[] | null>("funciones_nuevas_activas", { p_gimnasio_id: panel.gimnasio.id }, true),
    );
    const mejoras = activas?.includes("mejoras_listas") ?? false;
    const fotosLista = fotosLista0 ?? [], antes = antes0 ?? [];
    const fotos = Object.fromEntries(fotosLista.map((f) => [f.socio_id, f.version]));
    const zona = panel.gimnasio.zona_horaria;
    // VD-46K: solo dueño y encargado cambian al profe de esta clase (la base lo exige igual).
    const gestiona = panel.yo.rol === "dueno" || panel.yo.rol === "encargado";
    const [equipo, reemplazos] = gestiona
      ? await Promise.all([
        rpc<{ equipo_id: string; nombre: string; rol: string; activo: boolean }[]>("equipo_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
        rpc<Reemplazo[]>("reemplazos_clase", { p_clase_id: id }),
      ])
      : [[], [] as Reemplazo[]];
    // VD-46Q: quién faltó (clase ya terminada) y a quién se le perdonó; solo para dueño y encargado.
    const terminada = new Date(clase.fin).getTime() <= new Date().getTime();
    const faltas = gestiona && terminada && !clase.cancelada && panel.modo_clases === "reserva"
      ? await rpc<FaltaClase[]>("faltas_clase", { p_clase_id: id }) : [];
    const profes = equipo.filter((p) => p.rol === "profe" && p.activo).map((p) => ({ id: p.equipo_id, nombre: p.nombre }));
    const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
    return (
      <>
        <VolverAlOrigen href="/panel/clases" texto="Clases" className="texto-suave hover:text-[var(--texto)]" />
        <header className="mt-4 mb-8">
          <p className="text-4xl" aria-hidden><Icono nombre={clase.emoji ?? "calendario"} /></p>
          <h1 className="titular text-[28px] mt-3">{clase.actividad ?? "Clase"}</h1>
          <p className="texto-suave text-lg mt-2 first-letter:uppercase">{hora(clase.inicio)}{clase.profe ? ` · ${clase.profe}` : ""}{clase.cupo != null ? ` · ${clase.confirmadas} de ${clase.cupo} lugares` : ""}</p>
          {clase.cancelada && <p className="pildora pildora-rojo mt-4"><Icono nombre="prohibido" /> Cancelada: {clase.cancelada_motivo}</p>}
        </header>
        {!clase.cancelada && <ReemplazarProfe claseId={id} profeActual={clase.profe} profes={profes} historial={reemplazos} zona={zona}
          puedeReemplazar={gestiona && new Date(clase.fin).getTime() > new Date().getTime()} />}
        {mejoras && gestiona && !clase.cancelada && new Date(clase.inicio).getTime() > new Date().getTime() && (
          <CambiarSoloEsta claseId={id} cuando={new Intl.DateTimeFormat("sv-SE", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(clase.inicio)).replace(" ", "T")}
            minutos={Math.round((new Date(clase.fin).getTime() - new Date(clase.inicio).getTime()) / 60000)} cupo={clase.cupo} profes={profes} profeActual={clase.profe} />
        )}
        {!clase.cancelada && <Wod claseId={id} inicial={clase.wod} por={clase.wod_por} puedeEditar={panel.yo.rol !== "recepcion"} />}
        <Lista claseId={id} filas={filas} reserva={panel.modo_clases === "reserva"} cancelada={clase.cancelada}
          puedeCancelar={!(mejoras && ver === "anotados")} buscaSocios={!(mejoras && ver === "anotados")} soloLectura={mejoras && ver === "anotados"} soloPresente={panel.yo.rol === "profe"} faltas={faltas} fotos={fotos} antes={Object.fromEntries(antes.map((a) => [a.socio_id, a]))} />
        {!clase.cancelada && panel.modo_clases === "reserva" && <Lugares claseId={id} mapa={lugares} puedeNumerar={["dueno", "encargado"].includes(panel.yo.rol)} />}
        <Avisar claseId={id} anotados={filas.length} previos={avisos} zona={zona} />
        {mejoras && <Notas sobre="clase" id={id} />}
      </>
    );
  });
}
