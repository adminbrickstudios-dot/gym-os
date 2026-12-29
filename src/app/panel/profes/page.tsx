import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { Encabezado } from "@/components/panel/Marco";
import { Mensaje } from "@/components/ui/Mensaje";
import { nombreMes } from "@/lib/gastos";
import { intentar } from "@/lib/panel/intentar";
import { sedeActiva } from "@/lib/panel/sede";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, exigirRol, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import type { MiTurno } from "@/app/panel/caja/tipos";
import { Liquidacion, type FilaProfe, type PersonaEquipo } from "./Liquidacion";

export const metadata: Metadata = { title: "Sueldos del equipo" };

const moverMes = (d: string, n: number) => new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1 + n, 1)).toISOString().slice(0, 10);

/** VD-52 (D33): lo que se le debe a cada profe en el mes. Todo lo calcula la base desde las clases dictadas y la asistencia. */
export default async function Profes({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado"]);
    const esDueno = panel.yo.rol === "dueno";
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria }).format(new Date());
    const actual = `${hoy.slice(0, 7)}-01`;
    const mes = sp.mes && /^\d{4}-\d{2}$/.test(sp.mes) && `${sp.mes}-01` <= actual ? `${sp.mes}-01` : actual;
    // Sin permiso (encargado al que el dueño no se lo dio) la base responde con error: se ve, nunca una lista vacía.
    // E8: las lecturas en UN viaje a la base (lote_lecturas).
    const [r, config, turno, equipo] = await rpcLote(
      lectura<{ mes: string; profes: FilaProfe[] }>("liquidacion_profes", { p_gimnasio_id: panel.gimnasio.id, p_mes: mes }),
      esDueno ? lectura<{ encargado_ve: boolean } | null>("config_liquidacion", { p_gimnasio_id: panel.gimnasio.id }) : fijo<{ encargado_ve: boolean } | null>(null),
      esDueno ? lectura<MiTurno | null>("mi_turno_caja", { p_sede_id: sedeActiva(panel, undefined).sede.id }, true) : fijo<MiTurno | null>(null),
      esDueno ? lectura<PersonaEquipo[]>("equipo_gimnasio", { p_gimnasio_id: panel.gimnasio.id }, true) : fijo<PersonaEquipo[]>([]),
    );
    const anterior = moverMes(mes, -1), siguiente = moverMes(mes, 1);
    return (
      <div className="space-y-8">
        <Encabezado icono="persona" titulo="Sueldos del equipo" bajada={`Lo que se le debe a cada profe en ${nombreMes(mes)}${mes === actual ? ", hasta hoy" : ""}. Sale de las clases que dio y de quiénes vinieron: si corregís una asistencia, se recalcula solo.`} />
        <nav className="flex flex-wrap items-center gap-2" aria-label="Mes">
          <Link href={`/panel/profes?mes=${anterior.slice(0, 7)}`} className="pestana" data-mes-anterior>← {nombreMes(anterior).split(" ")[0]}</Link>
          <span className="pestana" aria-current="page">{nombreMes(mes)}</span>
          {mes < actual && <Link href={`/panel/profes?mes=${siguiente.slice(0, 7)}`} className="pestana">{nombreMes(siguiente).split(" ")[0]} →</Link>}
          <a href={`/panel/profes/exportar?mes=${mes.slice(0, 7)}`} className="boton boton-chico ml-auto" download data-exportar-sueldos>Exportar el mes</a>
        </nav>
        {r.profes.length === 0 && !esDueno
          ? <Mensaje tipo="info">Todavía no hay profes ni clases con profe asignado. Sumá a alguien al equipo con el rol Profe y asignale clases en la grilla.</Mensaje>
          : <Liquidacion equipo={equipo ?? []} mes={mes} profes={r.profes} esDueno={esDueno} sueldos2={esDueno && (await llavePrendida("sueldos_2"))} turnoId={turno?.turno?.turno_id ?? null} encargadoVe={config?.encargado_ve ?? null} hoy={hoy} />}
      </div>
    );
  });
}
