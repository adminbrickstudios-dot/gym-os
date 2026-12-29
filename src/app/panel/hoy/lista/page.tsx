// Pase 2.0 · organización (26/11 · organizacion/para-hacer-hoy.png): PARA HACER HOY, cinco pantallas en una lista. Lo que la base calcula:
// vencen hoy y deben con su monto (plata_en_juego), las transferencias con "Debe $X (plan)" (transferencias_a_revisar), los interesados, los
// avisos con su mensaje listo (bandeja_avisos), mis tareas y lo resuelto hoy (hecho_hoy). Todo en UN viaje (lote) más el contexto.
// Es la primera pestaña de "Para hacer hoy" con la llave pase_2_organizacion. Nada de plata se calcula acá: se ordena y se muestra.
import { Encabezado } from "@/components/panel/Marco";
import { formatearPesos } from "@/lib/formato";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import { CambiosGastosFijos, type CambioGastoFijo } from "../../tareas/CambiosGastosFijos";
import { rutaDisponible } from "@/lib/panel/secciones";
import type { PlataEnJuegoDatos } from "@/components/panel/organizacion/PlataEnJuego";
import { llavePrendida } from "@/lib/panel/llaves";
import { ListaHoyD2, type PersonaTarea } from "../ListaHoyD2";
import { ListaHoy, type ExtraHoy, type FilaHoy, type HechoHoy } from "../ListaHoy";
import { PrimerMes, type PasoPrimerMes } from "../../tareas/PrimerMes";
import Link from "@/components/Enlace";
import { HojaD2 } from "@/components/d2/HojaD2";
import { Icono } from "@/components/ui/Icono";
import { MasDeHoy } from "../MasDeHoy";

type Socio = { socio_id: string; nombre: string; telefono: string | null; que: "vence" | "debe"; monto: number | string; plan: string | null };
type Transferencia = { pago_id: string; socio_id: string; nombre: string; comprobante: number | string; debe: number | string; plan: string | null; coincide: boolean };
type Aviso = { socio_id: string; nombre: string; telefono: string | null; clave: string; motivo?: string; mensaje: string; referencia: string; avisado_en?: string | null };
type Interesado = { id: string; nombre: string; telefono: string; estado: string; interes: string | null; mensaje: string; creado_en: string; escribir_hoy?: string | null };
type Tarea = { id: string; que: string; dia: string; mia: boolean; hecha_en: string | null; socio: string | null };

/** Etiquetas de la fila (etapa 5): «prometió el 24/12», «avisado hace 2 d». */
function etiquetasDe(socioId: string, promesa: Map<string, string>, hace: Map<string, number>): string[] {
  const e: string[] = [];
  const p = promesa.get(socioId);
  if (p) e.push(`prometió el ${p.slice(8, 10)}/${p.slice(5, 7)}`);
  const h = hace.get(socioId);
  if (h != null) e.push(h === 0 ? "avisado hoy" : `avisado hace ${h} d`);
  return e;
}

/** socioId: la tarea nueva que se abre desde la ficha de un socio (?socio=). */
export default async function ParaHacerHoy({ socioId = null, mas = false, todas = false }: { socioId?: string | null; mas?: boolean; todas?: boolean } = {}) {
  return intentar(async () => {
    const panel = await contextoPanel();
    const { rol } = panel.yo;
    const g = { p_gimnasio_id: panel.gimnasio.id };
    // Etapa 5 (llave hoy_2): lo que la lista suma. Sin la llave, la de siempre.
    const conExtra = await llavePrendida("hoy_2");
    const d2 = Boolean(rol !== "profe");   // el profe sigue con la lista clásica
    const ve = (ruta: string) => rutaDisponible(ruta, rol, panel.secciones_apagadas);
    const [plata, transferencias, avisos, interesados, tareas, hechos, primerMes, extra, cambiosGf, porAvisar] = await rpcLote(
      lectura<PlataEnJuegoDatos & { socios: Socio[] }>("plata_en_juego", g),
      ve("/panel/transferencias") ? lectura<Transferencia[]>("transferencias_a_revisar", g) : fijo<Transferencia[]>([]),
      ve("/panel/avisos") ? lectura<Aviso[]>("bandeja_avisos", g, true) : fijo<Aviso[] | null>([]),
      ve("/panel/prospectos") ? lectura<Interesado[]>("prospectos_panel", g, true) : fijo<Interesado[] | null>([]),
      lectura<{ hoy: string; tareas: Tarea[]; equipo?: PersonaTarea[] }>("tareas_panel", g),
      lectura<{ hechos: HechoHoy[] }>("hecho_hoy", g),
      lectura<PasoPrimerMes[] | null>("primer_mes_pendientes", g, true),
      conExtra ? lectura<ExtraHoy>("hoy_extra", g) : fijo<ExtraHoy | null>(null),
      // Etapa 15 · C13 (vuelve en la Etapa 21): solo la dueña; con la llave apagada la base lo niega y queda null.
      rol === "dueno" ? lectura<CambioGastoFijo[] | null>("cambios_gastos_fijos", g, true) : fijo<CambioGastoFijo[] | null>(null),
      // Etapa 22: los anotados de clases canceladas o movidas que esperan aviso.
      ve("/panel/clases") ? lectura<{ clase_id: string; actividad: string; anotados: number; cancelada: boolean }[] | null>("clases_por_avisar", g, true) : fijo<{ clase_id: string; actividad: string; anotados: number; cancelada: boolean }[] | null>(null),
    );
    const hoyISO = tareas.hoy;
    const sinMolestar = new Set<string>();   // no molestar: al avisado hace menos de N días, al que no contestó (hasta su vuelta) y al que prometió pagar más adelante
    const promesa = new Map<string, string>(), haceDias = new Map<string, number>();
    if (extra) {
      for (const a of extra.avisados) { haceDias.set(a.socio_id, a.hace_dias); if (a.hace_dias < extra.no_molestar_dias) sinMolestar.add(a.socio_id); }
      for (const r of extra.respuestas) {
        if (r.resultado === "no_contesto" && r.vuelve_en && r.vuelve_en > hoyISO) sinMolestar.add(r.socio_id);
        if (r.resultado === "va_a_pagar" && r.fecha_promesa) { promesa.set(r.socio_id, r.fecha_promesa); if (r.fecha_promesa > hoyISO) sinMolestar.add(r.socio_id); }
      }
    }
    const mensajeDe = new Map((avisos ?? []).map((a) => [a.socio_id, a]));
    const filas: FilaHoy[] = [];
    // Etapa 5: una persona por fila (si debe y además vence, sale una vez, como deuda: lo que más plata mueve).
    const unaPorPersona = (xs: Socio[]) => { const vistos = new Set<string>(); return [...xs].sort((x, y) => (x.que === "debe" ? 0 : 1) - (y.que === "debe" ? 0 : 1)).filter((x) => !vistos.has(x.socio_id) && !!vistos.add(x.socio_id)); };
    for (const s of conExtra ? unaPorPersona(plata.socios ?? []) : plata.socios ?? []) {
      if (extra && s.que === "vence" && sinMolestar.has(s.socio_id)) continue;   // no molestar: todavía no toca volver a avisarle
      const aviso = mensajeDe.get(s.socio_id);
      filas.push({
        clave: `${s.que}:${s.socio_id}`, tipo: s.que === "vence" ? "vencen" : "cobrar", socioId: s.socio_id, monto: Number(s.monto),
        // 29/11: el plan va solo en la línea de abajo (antes salía dos veces: "debe Plan Full" y "Plan Full").
        titulo: s.que === "vence" ? `${s.nombre} vence hoy` : `${s.nombre} debe`, nombre: s.nombre, motivo: s.que === "vence" ? "vence hoy" : "debe",
        linea: s.plan ?? "", telefono: s.telefono, mensaje: aviso?.mensaje ?? null, avisoClave: aviso?.clave ?? (s.que === "vence" ? "por_vencer" : "vencido"),
        avisoReferencia: aviso?.referencia ?? null, cobrar: ve("/panel/vender"),
        etiquetas: extra ? etiquetasDe(s.socio_id, promesa, haceDias) : undefined, conRespuesta: !!extra,
      });
    }
    for (const t of transferencias) {
      filas.push({
        clave: `transferencia:${t.pago_id}`, tipo: "transferencias", socioId: t.socio_id, monto: Number(t.comprobante), pagoId: t.pago_id,
        nombre: t.nombre, motivo: "mandó comprobante", titulo: `${t.nombre} mandó comprobante`, linea: `Debe ${formatearPesos(t.debe)}${t.plan ? ` (${t.plan})` : ""} · el comprobante dice ${formatearPesos(t.comprobante)}`,
        coincide: t.coincide,
      });
    }
    // Con el embudo (escribir_hoy viene de la base) entran también los que vinieron a probar y no se anotaron.
    for (const p of (interesados ?? []).filter((x) => (x.escribir_hoy === undefined ? x.estado === "nuevo" : !!x.escribir_hoy))) {
      const titulo = p.estado === "vino" ? `${p.nombre} vino a probar y no se anotó` : `${p.nombre} quiere probar`;
      filas.push({ clave: `interesado:${p.id}`, tipo: "interesados", monto: 0, nombre: `Visitante · ${p.nombre}`, motivo: p.estado === "vino" ? "vino a probar, no se anotó" : "quiere probar", titulo, linea: p.interes ?? "Sin plan todavía", telefono: p.telefono, mensaje: p.mensaje, manual: true });
    }
    for (const t of tareas.tareas.filter((x) => x.mia && !x.hecha_en && x.dia <= tareas.hoy)) {
      filas.push({ clave: `tarea:${t.id}`, tipo: "tareas", monto: 0, nombre: t.que, motivo: t.socio ? `Con ${t.socio}` : "Tarea", titulo: t.que, linea: t.socio ? `Con ${t.socio}` : "Tarea", tareaId: t.id,
        etiquetas: extra ? [...(t.dia < tareas.hoy ? ["de ayer"] : [])] : undefined, de: extra?.tareas.find((x) => x.id === t.id) });
    }
    if (d2) {
      for (const a of avisos ?? []) {
        if (a.clave === "por_vencer" || a.clave === "vencido" || a.avisado_en) continue;
        if (!a.telefono) continue;
        filas.push({ clave: `aviso:${a.clave}:${a.socio_id}`, tipo: "vencen", socioId: a.socio_id, monto: 0, nombre: a.nombre, motivo: a.motivo ?? a.clave, titulo: a.nombre, linea: "",
          telefono: a.telefono, mensaje: a.mensaje, avisoClave: a.clave, avisoReferencia: a.referencia,
          etiquetas: extra ? etiquetasDe(a.socio_id, promesa, haceDias) : undefined, conRespuesta: !!extra });
      }
    }
    for (const c of porAvisar ?? []) {
      const linea = `${c.anotados} ${c.anotados === 1 ? "anotado" : "anotados"} · ${c.cancelada ? "cancelada" : "cambió de horario"}`;
      filas.push({ clave: `clase:${c.clase_id}`, tipo: "vencen", monto: 0, nombre: c.actividad, motivo: linea, titulo: `${c.actividad}: avisar a los anotados`, linea: "", href: "/panel/clases/por-avisar" });
    }
    // Primero lo que deja plata (DISENO.md: "ordenada por plata en juego"), después el resto en su orden.
    filas.sort((a, b) => b.monto - a.monto);
    if (d2) {
      const hoja = mas
        ? <HojaD2 enLugar abierta etiqueta="Apertura y más" titulo="Apertura, cierre y más" datos={{ "data-mas-hoy": "" }}><MasDeHoy panel={panel} todas={todas} /></HojaD2>
        : <Link href="/panel/tareas?mas=1" scroll={false} className="d2-pildora d2-g d2-toque" data-mas-hoy><Icono nombre="mas" /> Apertura y más</Link>;
      return <ListaHoyD2 mas={hoja} filas={filas} total={Number(plata.total)} hechos={hechos.hechos} zona={panel.gimnasio.zona_horaria} extra={extra ?? undefined} puedeAjustar={rol === "dueno" || rol === "encargado"}
        equipo={tareas.equipo ?? []} hoy={tareas.hoy} socioId={socioId} gimnasio={panel.gimnasio.nombre} primerMes={<>{cambiosGf && cambiosGf.length > 0 && <CambiosGastosFijos items={cambiosGf} />}{primerMes ? <PrimerMes pasos={primerMes} puedeCobrar={ve("/panel/vender")} /> : null}</>} />;
    }
    return (
      <>
        <Encabezado icono="ok" titulo="Para hacer hoy" bajada="Cobrar, Avisar, Aprobar y Contestar, cada uno con su número. Primero lo que deja plata." />
        {primerMes && <PrimerMes pasos={primerMes} puedeCobrar={ve("/panel/vender")} />}
        <ListaHoy filas={filas} total={Number(plata.total)} hechos={hechos.hechos} zona={panel.gimnasio.zona_horaria} extra={extra ?? undefined} puedeAjustar={rol === "dueno" || rol === "encargado"} />
      </>
    );
  });
}
