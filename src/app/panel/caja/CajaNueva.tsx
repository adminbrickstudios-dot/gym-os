// Caja nueva (llave caja_2): la cabecera del molde (caja, turno, "En el cajón", ± Plata y Cerrar caja) y Cobrar y vender.
// Abrir, mover plata y cerrar siguen siendo los componentes de siempre, en una hoja: no hay una segunda forma de cerrar la caja.
import { ActualizarSola } from "@/components/ui/ActualizarSola";
import { BotonPin, type OperadorActual } from "@/components/panel/BotonPin";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { HojaD2 } from "@/components/d2/HojaD2";
import { FilaVenta } from "@/components/panel/Venta";
import type { Venta } from "../ventas-acciones";
import { Icono } from "@/components/ui/Icono";
import { formatearPesos } from "@/lib/formato";
import { fijo, lectura, lecturaPorCada, rpcLote, type PanelGimnasio } from "@/lib/panel/servidor";
import { sedeActiva } from "@/lib/panel/sede";
import type { Ficha } from "../socios/[id]/tipos";
import type { PreciosVenta } from "../vender/tipos";
import type { Resumen } from "./acciones";
import type { Botones } from "./botones";
import { CobrarYVender } from "./CobrarYVender";
import { VentasSinMandar } from "./VentasSinMandar";
import { ParaRevisar } from "./TurnoDiferido";
import { PestanasCaja } from "./PestanasCaja";
import { AbrirCaja, TurnoAbierto } from "./TurnoDiferido";
import type { CobrosMedio, ConfigCaja, MiTurno, ParaRevisar as ParaRevisarT } from "./tipos";
import { disenoDos } from "@/lib/panel/diseno2";
import "@/components/d2/d2.css";

type Caja = { caja_id: string; nombre: string; activa: boolean; turno_id: string | null; abierta_en: string | null; abierta_por: string | null; vencida: boolean };
export type BuscaCaja = { sede?: string; accion?: string; socio?: string; cuota?: string; desde?: string };

export async function CajaNueva({ panel, sp }: { panel: PanelGimnasio; sp: BuscaCaja }) {
  const d2 = await disenoDos();
  const { sede, puedeCambiar } = sedeActiva(panel, sp.sede);
  const ve = panel.yo.rol !== "recepcion";   // arqueo ciego: la recepción no ve lo esperado con la caja abierta
  const g = { p_gimnasio_id: panel.gimnasio.id };
  // Todo en UN viaje: lo de cada caja abierta (resumen y cobros) va con «cada» sobre la lista de cajas.
  const [revisar, todas, config, mi, operador, precios, miCaja, ficha, stock, ventas, botones, codigos, porAprobar, olvidadas, resumenes, cobros, precioPorCantidad] = await rpcLote(
    // Primero: el dueño y el encargado, al mirar, registran las cajas que quedaron abiertas de otro día (VD-9); va antes de leer las cajas.
    ve ? lectura<ParaRevisarT[]>("cajas_para_revisar", g) : fijo<ParaRevisarT[]>([]),
    lectura<Caja[]>("cajas_sede", { p_sede_id: sede.id }),
    lectura<ConfigCaja>("config_caja", g),
    lectura<MiTurno>("mi_turno_caja", { p_sede_id: sede.id }),
    lectura<OperadorActual>("operador_actual", g),
    lectura<PreciosVenta>("precios_venta", { p_sede_id: sede.id, p_socio_id: sp.socio ?? null }),
    lectura<{ turno_id: string | null }>("caja_para_cobrar", { p_sede_id: sede.id }),
    sp.socio ? lectura<Ficha>("ficha_socio", { p_socio_id: sp.socio }) : fijo<Ficha | null>(null),
    lectura<Record<string, { stock: number; minimo: number | null }>>("stock_productos", g),
    lectura<Venta[]>("ultimas_ventas", { p_sede_id: sede.id }),
    lectura<Botones>("botones_caja", g),
    lectura<Record<string, string>>("codigos_productos", g),
    lectura<{ pago_id: string }[] | null>("pagos_por_aprobar", g, true),
    lectura<{ turno_id: string }[]>("cajas_olvidadas", g),
    ve ? lecturaPorCada<Resumen>("resumen_caja", 1, "turno_id", "p_turno_id") : fijo<Record<string, Resumen>>({}),
    ve ? lecturaPorCada<CobrosMedio[]>("cobros_de_turnos", 1, "turno_id", "p_turno_ids", true) : fijo<Record<string, CobrosMedio[]>>({}),
    lectura<Record<string, { desde: number; precio: number }> | null>("precios_cantidad", g, true),
  );
  const cajas = todas.filter((c) => c.activa);
  const abiertas = cajas.filter((c) => c.turno_id);
  // La del cobro (mi turno) primero.
  const actual = abiertas.find((c) => c.turno_id === miCaja.turno_id) ?? abiertas[0] ?? cajas[0];
  const enCajon = actual ? resumenes[actual.turno_id ?? ""]?.esperado ?? null : null;
  const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: panel.gimnasio.zona_horaria, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
  const socio = ficha ? { socio_id: ficha.socio.id, nombre: `${ficha.socio.nombre} ${ficha.socio.apellido}`.trim(), color: ficha.acceso.color, texto: ficha.acceso.texto } : null;

  const turnos = cajas.map((c) => (c.turno_id
    ? <TurnoAbierto key={c.caja_id} turnoId={c.turno_id} cajaId={c.caja_id} nombre={c.nombre} desde={`Desde las ${hora(c.abierta_en!)}${c.abierta_por ? ` · la abrió ${c.abierta_por}` : ""}`} resumen={c.turno_id ? resumenes[c.turno_id] ?? null : null} cobros={c.turno_id ? cobros[c.turno_id] ?? null : null}
        conGasto pendientes={porAprobar?.length ?? 0} olvidada={olvidadas.some((o) => o.turno_id === c.turno_id)} vencida={c.vencida} pedirBilletes={config.pedir_billetes} abrirCierre={sp.accion === "cerrar"} zona={panel.gimnasio.zona_horaria} />
    : <AbrirCaja key={c.caja_id} cajaId={c.caja_id} nombre={c.nombre} fondoSugerido={mi.libres.find((l) => l.caja_id === c.caja_id)?.fondo_sugerido ?? 0} />));

  return (
    <div className="d2 cja" data-d2-pagina data-caja-nueva>
      <ActualizarSola />
      <header className="d2-cab">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h1 className="d2-titulo">Caja</h1>
          <PestanasCaja activa="hoy" sede={sp.sede} ve={ve} nueva d2={d2} />
        </div>
        <div className="d2-der">
          {actual && <span className="d2-pill" data-caja-turno={actual.turno_id ? "abierta" : "cerrada"}><span className="cja-punto" aria-hidden />{actual.nombre} · {sede.nombre}{actual.turno_id ? "" : " · cerrada"}</span>}
          {enCajon != null && <span className="d2-pill" data-en-el-cajon>En el cajón <b>{formatearPesos(enCajon)}</b></span>}
          <BotonPin gimnasioId={panel.gimnasio.id} volver="/panel/caja" operador={operador} />
          {cajas.length > 0 && (
            <HojaD2 enLugar abierta={sp.accion === "plata" || sp.accion === "cerrar"} titulo="La caja" etiqueta={<><Icono nombre={actual?.turno_id ? "candado" : "candado-abierto"} sistema /> {actual?.turno_id ? "± Plata · Cerrar caja" : "Abrir caja"}</>} datos={{ "data-hoja-caja": "" }}>
              <div className="space-y-4">{turnos}</div>
            </HojaD2>
          )}
          {revisar.length > 0 && (
            <HojaD2 enLugar titulo="Para revisar" etiqueta={<><Icono nombre="alerta" sistema /> Para revisar {revisar.length}</>} datos={{ "data-para-revisar-plegado": String(revisar.length) }}>
              <ParaRevisar cajas={revisar} zona={panel.gimnasio.zona_horaria} pedirBilletes={config.pedir_billetes} />
            </HojaD2>
          )}
        </div>
      </header>
      {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/caja" />}
      <VentasSinMandar sedeId={sede.id} />
      <CobrarYVender sedeId={sede.id} turnoId={miCaja.turno_id} socioInicial={socio} preciosIniciales={precios} conCuota={!!socio && sp.cuota === "1"} desdeEntrada={sp.desde === "entrada"}
        puedeAnular={ve} botonesIniciales={botones} codigosIniciales={codigos} stockInicial={stock} cantidadInicial={precioPorCantidad ?? {}} sinProductos={panel.yo.rol === "recepcion" && !panel.permisos.recepcion_vende_productos} />
      {ventas.length > 0 && (
        <section className="cja-ultimo" data-lo-ultimo>
          <h2>Lo último que cobraste{ve ? " hoy" : ""}</h2>
          <ul className="space-y-2">{ventas.map((v) => <FilaVenta key={v.venta_id} v={v} zona={panel.gimnasio.zona_horaria} conSocio soloPedir={!ve} />)}</ul>
        </section>
      )}
    </div>
  );
}
