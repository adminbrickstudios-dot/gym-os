import type { Metadata } from "next";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import Link from "@/components/Enlace";
import { HojaD2 } from "@/components/d2/HojaD2";
import { Icono } from "@/components/ui/Icono";
import { type GastosMes } from "./Gastos";
import { MasDelMes } from "./MasDelMes";
import { ResultadoD2 } from "./ResultadoD2";
import type { FilaProfe } from "../profes/Liquidacion";
import "@/components/d2/d2.css";
import { type Historia } from "./Historia";
import { TodosLosAnios, type TodoResultado } from "./Etapa15";


export const metadata: Metadata = { title: "Resultado" };

type Resultado = {
  mes: string; en_curso: boolean; dias: number; cobrado: number; anterior_mismo_periodo: number; anterior_total: number; fiado: number;
  por_medio: { medio: string; total: number }[]; por_concepto: { concepto: string; total: number; cantidad: number }[];
  por_dia: { dia: string; total: number }[]; activos: number; altas: number; bajas: number; recurrente: number; horas: number[];
};

const moverMes = (d: string, n: number) => { const x = new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1 + n, 1)); return x.toISOString().slice(0, 10); };

/** RES-1: la plata del mes, clara. Todo lo calcula la base al abrirla (mismas reglas que Inicio y el Resumen). */
export default async function ResultadoMes({ searchParams }: { searchParams: Promise<{ mes?: string; meses?: string; mas?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado"]);
    const pedido = sp.mes && /^\d{4}-\d{2}$/.test(sp.mes) ? `${sp.mes}-01` : null;
    const g = { p_gimnasio_id: panel.gimnasio.id };
    const esDueno = panel.yo.rol === "dueno";
    const mesesVer = sp.meses === "6" ? 6 : 12;
    // Etapa 18: solo se pide lo que la pantalla dibuja (antes se traían 13 lecturas y casi todas eran de la pantalla clásica). Todo en UN viaje.
    const [r, gastos, historia, todoAnios, liquidacion] = await rpcLote(
      lectura<Resultado>("resultado_mes", { ...g, p_mes: pedido }),
      // RES-3: los gastos (hay sueldos) los ve solo el dueño.
      esDueno && !panel.secciones_apagadas.includes("gastos") ? lectura<GastosMes>("ganancia_mes_2", { ...g, p_mes: pedido }) : fijo<GastosMes | null>(null),
      esDueno ? lectura<Historia>("resultado_historia", { ...g, p_meses: mesesVer }) : fijo<Historia | null>(null),
      esDueno ? lectura<TodoResultado>("resultado_todo", g) : fijo<TodoResultado | null>(null),
      // El sueldo de los profes del mes pedido, en el mismo viaje (si falla, no se muestra).
      lectura<{ profes: FilaProfe[] } | null>("liquidacion_profes", { ...g, p_mes: pedido ?? `${new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria, year: "numeric", month: "2-digit" }).format(new Date())}-01` }, true),
    );
    const anterior = moverMes(r.mes, -1);
    const profes = liquidacion?.profes ?? null;
    // Etapa 22: la hoja «Más del mes» pide sus datos recién cuando se abre.
    const masDelMes = sp.mas === "1"
      ? <HojaD2 enLugar abierta etiqueta="Más del mes" titulo="Más del mes" datos={{ "data-mas-mes": "" }}><MasDelMes gimnasioId={panel.gimnasio.id} mes={r.mes} enCurso={r.en_curso} /></HojaD2>
      : <Link href={`/panel/resultado?mes=${r.mes.slice(0, 7)}&mas=1`} scroll={false} className="d2-pildora d2-g d2-toque" data-mas-mes><Icono nombre="mas" /> Más del mes</Link>;
    return <><ResultadoD2 mas={masDelMes} r={r} gastos={gastos} historia={historia} profes={profes} anterior={anterior} siguiente={r.en_curso ? null : moverMes(r.mes, 1)} meses={sp.meses === "12" ? 12 : 6} esDueno={esDueno} />{todoAnios && <div className="d2 d2-rs-anios" data-todos-los-anios-d2><TodosLosAnios t={todoAnios} /></div>}</>;
  });
}
