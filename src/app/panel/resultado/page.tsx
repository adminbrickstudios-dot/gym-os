import type { Metadata } from "next";
import { llavePrendida } from "@/lib/panel/llaves";
import Link from "next/link";
import { Encabezado } from "@/components/panel/Marco";
import { MEDIO } from "@/lib/caja";
import { formatearNumero, formatearPesos } from "@/lib/formato";
import { intentar } from "@/lib/panel/intentar";
import { headers } from "next/headers";
import { contextoPanel, exigirRol, fijo, lectura, rpc, rpcLote } from "@/lib/panel/servidor";
import { TasaCobro, type TasaDeCobro } from "./TasaCobro";
import { Gastos, type GastosMes } from "./Gastos";
import { NumerosDeRetencion, type NumerosRetencion } from "@/components/panel/NumerosRetencion";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { DeudaSocios, type DeudaConSocios } from "./DeudaSocios";
import { PorSede, type ResultadoPorSede } from "./PorSede";
import { Icono } from "@/components/ui/Icono";
import { disenoDos } from "@/lib/panel/diseno2";
import { ResultadoD2 } from "./ResultadoD2";
import type { FilaProfe } from "../profes/Liquidacion";
import "@/components/d2/d2.css";
import { HorariosPico, type IngresosPorHoraYDia } from "./HorariosPico";
import { ValorSocio, type ValorDelSocio } from "./ValorSocio";
import { HistoriaResultado, type Historia } from "./Historia";
import { MorosidadResultado, TodosLosAnios, type Morosidad, type TodoResultado } from "./Etapa15";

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
    if (await disenoDos()) {
      const profes = await rpc<{ profes: FilaProfe[] }>("liquidacion_profes", { ...g, p_mes: r.mes }).then((x) => x.profes).catch(() => null);
      return <><ResultadoD2 r={r} gastos={gastos} historia={historia} profes={profes} anterior={anterior} siguiente={r.en_curso ? null : moverMes(r.mes, 1)} meses={sp.meses === "12" ? 12 : 6} esDueno={panel.yo.rol === "dueno"} />{todoAnios && <div className="d2 d2-rs-anios" data-todos-los-anios-d2><TodosLosAnios t={todoAnios} /></div>}</>;
    }
    return (
      <div className="space-y-10">
        <Encabezado icono="tendencia" titulo="Resultado" bajada={`La plata de ${nombreMes(r.mes)}${r.en_curso ? " hasta hoy" : ""}: cuánto entró, de dónde y contra el mes anterior.`} />
        <nav className="flex flex-wrap items-center gap-2" aria-label="Mes">
          <Link href={`/panel/resultado?mes=${anterior.slice(0, 7)}`} className="pestana">← {MESES[Number(anterior.slice(5, 7)) - 1]}</Link>
          <span className="pestana" aria-current="page">{nombreMes(r.mes)}</span>
          {!r.en_curso && <Link href={`/panel/resultado?mes=${moverMes(r.mes, 1).slice(0, 7)}`} className="pestana">{MESES[Number(moverMes(r.mes, 1).slice(5, 7)) - 1]} →</Link>}
        </nav>

        <section aria-label="Cobrado" data-resultado-cobrado>
          <p className="numero text-6xl sm:text-7xl">{formatearPesos(r.cobrado)}</p>
          <p className="texto-suave text-lg mt-2">
            Cobrado{cambio === null ? "" : cambio === 0 ? `, igual que ${contra}` : `, ${cambio > 0 ? "↑" : "↓"} ${Math.abs(cambio)}% contra ${contra} (${formatearPesos(base)})`}.
            {Number(r.fiado) > 0 && ` Además quedaron ${formatearPesos(r.fiado)} a cuenta.`}
          </p>
        </section>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
          {[
            { e: "usuarios", t: "Socios al día", v: formatearNumero(r.activos) },
            { e: "hoja", t: "Altas", v: formatearNumero(r.altas) },
            { e: "salir", t: "Bajas", v: formatearNumero(r.bajas) },
            { e: "repetir", t: "Recurrente por mes", v: formatearPesos(r.recurrente) },
          ].map((n) => (
            <div key={n.t} className="flex flex-col-reverse">
              <dt className="texto-suave mt-2 text-[15px]"><span aria-hidden><Icono nombre={n.e} sistema /></span> {n.t}</dt>
              <dd className="numero text-4xl sm:text-5xl">{n.v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm texto-tenue -mt-6">Recurrente: lo que entra por mes si todos los que hoy tienen la membresía al día la renuevan, al precio de hoy.</p>

        <TasaCobro t={tasa} />
        {r.en_curso && falta && Number(falta.total) > 0 && (
          <section aria-labelledby="si-cobras" className="tarjeta p-5 space-y-2" data-si-cobras={String(falta.total)}>
            <h2 id="si-cobras" className="titulo text-2xl">Si cobrás lo que falta</h2>
            <p className="numero text-4xl" style={{ color: "var(--ok)" }}>+{formatearPesos(falta.total)}</p>
            <p className="texto-suave">Además de lo cobrado: {formatearPesos(falta.vence_hasta_fin_de_mes.monto)} de {falta.vence_hasta_fin_de_mes.cantidad} que vencen hasta fin de mes y {formatearPesos(falta.se_debe.monto)} de {falta.se_debe.cantidad} que deben. Es una cuenta: no cobra nada.</p>
          </section>
        )}

        <section aria-labelledby="dias">
          <h2 id="dias" className="titulo text-2xl mb-3">Día por día</h2>
          <div className="tarjeta p-4">
            <div className="flex items-end gap-[2px] h-32" role="img" aria-label={`Cobrado por día en ${nombreMes(r.mes)}`}>
              {r.por_dia.map((d) => (
                <div key={d.dia} className="flex-1 rounded-t-sm" title={`${d.dia.slice(8, 10)}: ${formatearPesos(d.total)}`}
                  style={{ height: `${Math.max(2, (Number(d.total) / maxDia) * 100)}%`, background: Number(d.total) ? "var(--acento)" : "var(--borde)" }} />
              ))}
            </div>
            <div className="flex justify-between text-[13px] texto-tenue mt-2"><span>1</span><span>{r.por_dia.length}</span></div>
            {/* En el celular no hay "title" al pasar el mouse: el mejor día y todos los montos se ven escritos. */}
            {Number(maxDia) > 1 && (() => { const mejor = r.por_dia.find((d) => Number(d.total) === maxDia); return mejor ? <p className="text-[15px] mt-2" data-mejor-dia>Mejor día: el {Number(mejor.dia.slice(8, 10))}, {formatearPesos(mejor.total)}.</p> : null; })()}
            <details className="mt-2" data-montos-por-dia>
              <summary className="cursor-pointer texto-suave min-h-11 flex items-center">Ver los montos de cada día</summary>
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 text-[15px]">
                {r.por_dia.map((d) => <li key={d.dia} className="flex justify-between border-b border-[var(--borde)] py-1.5"><span className="texto-suave">{Number(d.dia.slice(8, 10))}</span><span className="numero">{formatearPesos(d.total)}</span></li>)}
              </ul>
            </details>
          </div>
        </section>

        <div className="grid gap-8 md:grid-cols-2">
          <section aria-labelledby="concepto">
            <h2 id="concepto" className="titulo text-2xl mb-3">De dónde</h2>
            {r.por_concepto.length === 0 ? <p className="texto-suave">Sin ventas este mes.</p> : (
              <ul className="tarjeta divide-y divide-[var(--borde)]">{r.por_concepto.map((c) => (
                <li key={c.concepto} className="px-4 py-3">
                  <div className="flex justify-between gap-3"><span>{c.concepto} <span className="texto-tenue text-sm">· {c.cantidad}</span></span><span className="numero">{formatearPesos(c.total)}</span></div>
                  <div className="h-1.5 rounded-full mt-2" style={{ width: `${(Number(c.total) / totalConcepto) * 100}%`, background: "var(--acento)" }} />
                </li>
              ))}</ul>
            )}
            <p className="text-sm texto-tenue mt-2">Por lo vendido en el mes (sin ventas anuladas).</p>
          </section>
          <section aria-labelledby="medios">
            <h2 id="medios" className="titulo text-2xl mb-3">Cómo pagaron</h2>
            {r.por_medio.length === 0 ? <p className="texto-suave">Sin cobros este mes.</p> : (
              <ul className="tarjeta divide-y divide-[var(--borde)]">{r.por_medio.map((m) => (
                <li key={m.medio} className="flex justify-between gap-3 px-4 py-3"><span>{MEDIO[m.medio] ?? m.medio}</span><span className="numero">{formatearPesos(m.total)}</span></li>
              ))}</ul>
            )}
          </section>
        </div>

        {porSede.sedes.length > 1 && <PorSede d={porSede} />}

        {deuda && r.en_curso && <DeudaSocios d={deuda} />}

        {numeros && r.en_curso && (
          <section aria-labelledby="socios-numeros">
            <h2 id="socios-numeros" className="titulo text-2xl mb-3">Socios</h2>
            <NumerosDeRetencion n={numeros} />
          </section>
        )}

        {encuestas.respuestas > 0 && (
          <section aria-labelledby="encuesta" data-encuesta-resultado>
            <h2 id="encuesta" className="titulo text-2xl mb-1"><Icono nombre="estrella" /> ¿Nos recomiendan?</h2>
            <p className="texto-suave mb-3">{encuestas.respuestas} {encuestas.respuestas === 1 ? "respuesta" : "respuestas"} en 90 días · puntaje {encuestas.nps ?? "—"} (los que dan 9 o 10, menos los que dan 6 o menos).</p>
            {encuestas.promotores.length > 0 && (
              <details className="tarjeta p-4"><summary className="cursor-pointer"><Icono nombre="corazon" /> {encuestas.promotores.length} te recomiendan: invitalos a traer a un amigo</summary>
                <ul className="mt-2 space-y-1">{encuestas.promotores.map((p) => (
                  <li key={p.socio_id} className="text-sm"><LinkPanel href={`/panel/socios/${p.socio_id}`} siNoEsta="texto" className="underline">{p.nombre}</LinkPanel> · {p.puntaje}</li>
                ))}</ul>
              </details>
            )}
            {encuestas.detractores.length > 0 && (
              <details className="tarjeta p-4 mt-2"><summary className="cursor-pointer"><Icono nombre="punto-naranja" /> {encuestas.detractores.length} dieron 6 o menos</summary>
                <ul className="mt-2 space-y-1">{encuestas.detractores.map((p) => (
                  <li key={p.socio_id} className="text-sm"><LinkPanel href={`/panel/socios/${p.socio_id}`} siNoEsta="texto" className="underline">{p.nombre}</LinkPanel> · {p.puntaje}</li>
                ))}</ul>
              </details>
            )}
          </section>
        )}

        {cupones.some((c) => c.usos > 0) && (
          <section aria-labelledby="cupones" data-cupones-resultado>
            <h2 id="cupones" className="titulo text-2xl mb-3"><Icono nombre="etiqueta" /> Cupones</h2>
            <ul className="tarjeta divide-y divide-[var(--borde)]">{cupones.filter((c) => c.usos > 0).map((c) => (
              <li key={c.codigo} className="flex justify-between gap-3 px-4 py-3"><span className="numero">{c.codigo}</span><span className="texto-suave">{c.usos} {c.usos === 1 ? "uso" : "usos"} · trajo {c.socios} {c.socios === 1 ? "socio" : "socios"}</span></li>
            ))}</ul>
          </section>
        )}

        {motivos.length > 0 && (
          <section aria-labelledby="motivos" data-motivos-baja>
            <h2 id="motivos" className="titulo text-2xl mb-3">Por qué se fueron</h2>
            <ul className="tarjeta divide-y divide-[var(--borde)]">{motivos.map((m) => (
              <li key={m.motivo} className="flex justify-between gap-3 px-4 py-3"><span>{MOTIVO_BAJA[m.motivo] ?? m.motivo}</span><span className="numero">{m.cantidad}</span></li>
            ))}</ul>
          </section>
        )}

        {gastos && <Gastos g={gastos} />}

        <section aria-labelledby="contador">
          <h2 id="contador" className="titulo text-2xl mb-1">Para el contador</h2>
          <p className="texto-suave mb-3">El mes fila por fila, en planillas que se abren con Excel.</p>
          <div className="flex flex-wrap gap-2" data-exportar>
            {[["ventas", "Ventas"], ["pagos", "Pagos"], ["caja", "Caja"]].map(([q, t]) => (
              <a key={q} href={`/panel/resultado/exportar?que=${q}&mes=${r.mes.slice(0, 7)}`} className="boton" download>{t}</a>
            ))}
          </div>
        </section>

        <section aria-labelledby="horas">
          <h2 id="horas" className="titulo text-2xl mb-1">Horas pico</h2>
          <p className="texto-suave mb-3">{Math.max(...r.horas) ? `La hora con más gente: de ${pico} a ${pico + 1} h.` : "Sin entradas registradas este mes."}</p>
          <div className="tarjeta p-4">
            <div className="flex items-end gap-[3px] h-24" role="img" aria-label="Entradas por hora del día">
              {r.horas.slice(horaDesde, horaHasta + 1).map((n, i) => (
                <div key={i} className="flex-1 rounded-t-sm" title={`${i + horaDesde} h: ${n}`}
                  style={{ height: `${Math.max(2, (n / maxHora) * 100)}%`, background: n ? "var(--acento)" : "var(--borde)", opacity: i + horaDesde === pico ? 1 : 0.6 }} />
              ))}
            </div>
            <div className="flex justify-between text-[13px] texto-tenue mt-2"><span>{horaDesde} h</span><span>{Math.round((horaDesde + horaHasta) / 2)} h</span><span>{horaHasta} h</span></div>
          </div>
        </section>
        {pico7 && <HorariosPico datos={pico7} />}
        {valorSocio && <ValorSocio datos={valorSocio} />}
        {moro && <MorosidadResultado m={moro} />}
        {historia && <HistoriaResultado h={historia} meses={mesesVer} />}
        {todoAnios && <TodosLosAnios t={todoAnios} />}
      </div>
    );
  });
}
