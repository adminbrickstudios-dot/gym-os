import type { Metadata } from "next";
import { llavePrendida } from "@/lib/panel/llaves";
import { intentar } from "@/lib/panel/intentar";
import { headers } from "next/headers";
import { contextoPanel, exigirRol, fijo, lectura, rpc, rpcLote } from "@/lib/panel/servidor";
import { type TasaDeCobro } from "./TasaCobro";
import { type GastosMes } from "./Gastos";
import { type NumerosRetencion } from "@/components/panel/NumerosRetencion";
import { type DeudaConSocios } from "./DeudaSocios";
import { type ResultadoPorSede } from "./PorSede";
import { ResultadoD2 } from "./ResultadoD2";
import type { FilaProfe } from "../profes/Liquidacion";
import "@/components/d2/d2.css";
import { type IngresosPorHoraYDia } from "./HorariosPico";
import { type ValorDelSocio } from "./ValorSocio";
import { type Historia } from "./Historia";
import { TodosLosAnios, type Morosidad, type TodoResultado } from "./Etapa15";

type SiCobras = { total: number | string; vence_hasta_fin_de_mes: { cantidad: number; monto: number | string }; se_debe: { cantidad: number; monto: number | string } };

export const metadata: Metadata = { title: "Resultado" };

type Resultado = {
  mes: string; en_curso: boolean; dias: number; cobrado: number; anterior_mismo_periodo: number; anterior_total: number; fiado: number;
  por_medio: { medio: string; total: number }[]; por_concepto: { concepto: string; total: number; cantidad: number }[];
  por_dia: { dia: string; total: number }[]; activos: number; altas: number; bajas: number; recurrente: number; horas: number[];
};

const MOTIVO_BAJA: Record<string, string> = { precio: "Precio", horario: "Horario", mudanza: "Se mudó", otro_gimnasio: "Otro gimnasio", sin_tiempo: "Sin tiempo", insatisfecho: "No le gustó", otro: "Otro" };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const nombreMes = (d: string) => `${MESES[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
const moverMes = (d: string, n: number) => { const x = new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1 + n, 1)); return x.toISOString().slice(0, 10); };

/** RES-1: la plata del mes, clara. Todo lo calcula la base al abrirla (mismas reglas que Inicio y el Resumen). */
export default async function ResultadoMes({ searchParams }: { searchParams: Promise<{ mes?: string; meses?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado"]);
    const pedido = sp.mes && /^\d{4}-\d{2}$/.test(sp.mes) ? `${sp.mes}-01` : null;
    const g = { p_gimnasio_id: panel.gimnasio.id };
    const conLlave = (await headers()).get("x-gimnasio-organizacion") === "si";
    // 29/11: las 12 lecturas de Resultado en UN viaje (lote_lecturas). Antes eran 11 viajes sueltos (13 con el marco), uno detrás del otro.
    // Las de funciones nuevas van tolerantes (si la función está apagada la base dice que no y vale null); si está prendida y falla, abajo
    // se pide de nuevo sin tolerancia para que se vea el error (nunca un hueco silencioso).
    const [r, gastos, motivos, numeros, cupones, encuestas, deuda, porSede, tasa, nuevas, pico7Lote, valorLote, falta] = await rpcLote(
      lectura<Resultado>("resultado_mes", { ...g, p_mes: pedido }),
      // RES-3: los gastos (hay sueldos) los ve solo el dueño.
      panel.yo.rol === "dueno" && !panel.secciones_apagadas.includes("gastos") ? lectura<GastosMes>((await llavePrendida("cantina_2")) ? "ganancia_mes_2" : "ganancia_mes", { ...g, p_mes: pedido }) : fijo<GastosMes | null>(null),
      // RET-3: por qué se fue la gente este mes.
      lectura<{ motivo: string; cantidad: number }[]>("motivos_baja_mes", { ...g, p_mes: pedido }),
      // COM-5: la retención en números (es de hoy: solo se muestra en el mes en curso).
      pedido ? fijo<NumerosRetencion | null>(null) : lectura<NumerosRetencion>("retencion_numeros", g),
      // COM-9: cuántos socios trajo cada cupón.
      lectura<{ codigo: string; usos: number; socios: number }[]>("cupones_panel", g),
      // COM-10: la pregunta del 0 al 10 (últimos 90 días).
      lectura<{ respuestas: number; nps: number | null; promotores: { socio_id: string; nombre: string; telefono: string | null; puntaje: number }[]; detractores: { socio_id: string; nombre: string; puntaje: number }[] }>("encuestas_panel", g),
      // VD-46L: lo cobrado por un servicio que todavía no se dio (es una foto de hoy: solo se muestra en el mes en curso).
      lectura<DeudaConSocios>("deuda_con_socios", g),
      // VD-46P: por sede, dónde se cobró y dónde se usó (solo se muestra si el gimnasio tiene más de una).
      lectura<ResultadoPorSede>("resultado_por_sede", { ...g, p_mes: pedido }),
      lectura<TasaDeCobro>("tasa_de_cobro", { ...g, p_mes: pedido }),   // FA-10
      lectura<string[]>("funciones_nuevas_activas", g),
      // Detalle 68: horarios pico por día · N10: cuánto deja un socio (funciones nuevas, apagadas por defecto).
      lectura<IngresosPorHoraYDia | null>("ingresos_por_hora_y_dia", { ...g, p_semanas: 8 }, true),
      lectura<ValorDelSocio | null>("valor_del_socio", g, true),
      // Pase 2.0 · organización (resultado-del-mes.png): "Si cobrás lo que falta", proyección de solo lectura, solo en el mes en curso.
      conLlave ? lectura<SiCobras | null>("si_cobras_lo_que_falta", g, true) : fijo<SiCobras | null>(null),
    );
    const pico7 = nuevas.includes("horarios_pico")
      ? pico7Lote ?? await rpc<IngresosPorHoraYDia>("ingresos_por_hora_y_dia", { ...g, p_semanas: 8 }) : null;
    const valorSocio = nuevas.includes("valor_socio")
      ? valorLote ?? await rpc<ValorDelSocio>("valor_del_socio", g) : null;
    const mesesVer = sp.meses === "6" ? 6 : 12;
    const historia = panel.yo.rol === "dueno" && nuevas.includes("resultado_2") ? await rpc<Historia>("resultado_historia", { ...g, p_meses: mesesVer }) : null;
    const moro = nuevas.includes("resultado_2") ? await rpc<Morosidad>("morosidad_resultado", g) : null;
    const todoAnios = panel.yo.rol === "dueno" && nuevas.includes("resultado_2") ? await rpc<TodoResultado>("resultado_todo", g) : null;
    const anterior = moverMes(r.mes, -1);
    const base = Number(r.anterior_mismo_periodo);
    const cambio = base ? Math.round(((Number(r.cobrado) - base) / base) * 100) : null;
    const contra = r.en_curso ? `los primeros ${r.dias} días de ${MESES[Number(anterior.slice(5, 7)) - 1]}` : MESES[Number(anterior.slice(5, 7)) - 1];
    const maxDia = Math.max(1, ...r.por_dia.map((d) => Number(d.total)));
    const maxHora = Math.max(1, ...r.horas);
    const pico = r.horas.indexOf(Math.max(...r.horas));
    // Las horas que se muestran: de 6 a 22 por defecto, pero si el gimnasio abre antes (5 h) o cierra después (24 h), se amplían: no se pierden entradas.
    const conEntradas = r.horas.map((n, h) => (n > 0 ? h : -1)).filter((h) => h >= 0);
    const horaDesde = Math.min(6, conEntradas[0] ?? 6);
    const horaHasta = Math.max(22, conEntradas[conEntradas.length - 1] ?? 22);
    const totalConcepto = r.por_concepto.reduce((a, c) => a + Number(c.total), 0) || 1;
    // Diseño 2 (molde resultado-referencia): números arriba y tres paneles. Apagada la llave, la pantalla de siempre.
    const profes = await rpc<{ profes: FilaProfe[] }>("liquidacion_profes", { ...g, p_mes: r.mes }).then((x) => x.profes).catch(() => null);
    return <><ResultadoD2 r={r} gastos={gastos} historia={historia} profes={profes} anterior={anterior} siguiente={r.en_curso ? null : moverMes(r.mes, 1)} meses={sp.meses === "12" ? 12 : 6} esDueno={panel.yo.rol === "dueno"} />{todoAnios && <div className="d2 d2-rs-anios" data-todos-los-anios-d2><TodosLosAnios t={todoAnios} /></div>}</>;
  });
}
