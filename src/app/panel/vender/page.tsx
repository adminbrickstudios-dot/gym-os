import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { llavePrendida } from "@/lib/panel/llaves";
import { rutaDisponible } from "@/lib/panel/secciones";
import { BotonPin, type OperadorActual } from "@/components/panel/BotonPin";
import { Encabezado } from "@/components/panel/Marco";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import { sedeActiva } from "@/lib/panel/sede";
import type { Ficha } from "../socios/[id]/tipos";
import { Carrito } from "./Carrito";
import type { PreciosVenta } from "./tipos";

export const metadata: Metadata = { title: "Vender" };
type MiCaja = { turno_id: string | null };

export default async function Vender({ searchParams }: { searchParams: Promise<{ socio?: string; sede?: string; cuota?: string; desde?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "vender");
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);
    // Caja nueva (llave caja_2): Vender vive en Caja; la dirección vieja lleva allá con lo que traía.
    if ((await llavePrendida("caja_2")) && rutaDisponible("/panel/caja", panel.yo.rol, panel.secciones_apagadas)) redirect(`/panel/caja?${new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => typeof e[1] === "string"))}`);
    const { sede, puedeCambiar } = sedeActiva(panel, sp.sede);
    // E8: todo en UN viaje a la base (lote_lecturas).
    const [precios, miCaja, ficha, stock, operador] = await rpcLote(
      lectura<PreciosVenta>("precios_venta", { p_sede_id: sede.id, p_socio_id: sp.socio ?? null }),
      lectura<MiCaja>("caja_para_cobrar", { p_sede_id: sede.id }),
      sp.socio ? lectura<Ficha>("ficha_socio", { p_socio_id: sp.socio }) : fijo<Ficha | null>(null),
      lectura<Record<string, { stock: number; minimo: number | null }>>("stock_productos", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<OperadorActual>("operador_actual", { p_gimnasio_id: panel.gimnasio.id }),   // Cacería (18/11): "¿Quién atiende?" en el mismo viaje
    );
    // VD-9 / VD-49: el efectivo cae en MI turno de esta sede (con PIN, el de esa persona); uno abierto de otro día (sin contar) no sirve.
    const turno = miCaja.turno_id;
    const socio = ficha ? { socio_id: ficha.socio.id, nombre: `${ficha.socio.nombre} ${ficha.socio.apellido}`.trim(), color: ficha.acceso.color, texto: ficha.acceso.texto } : null;
    return (
      <>
        <Encabezado icono="carrito" titulo="Vender" bajada="Cuotas, pases, packs y productos. El precio lo pone el sistema."
          accion={<BotonPin gimnasioId={panel.gimnasio.id} volver="/panel/vender" operador={operador} />} />
        {(panel.yo.rol === "dueno" || panel.yo.rol === "encargado") && (await llavePrendida("cantina")) && <p><LinkPanel href="/panel/cantina" className="boton boton-chico min-h-11" data-ir-cantina>Cantina: reponer, mermas y ganancia</LinkPanel></p>}
        {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/vender" />}
        <Carrito sedeId={sede.id} turnoId={turno} socioInicial={socio} preciosIniciales={precios} conCuota={!!socio && sp.cuota === "1"} desdeEntrada={sp.desde === "entrada"}
          puedeAnular={panel.yo.rol === "dueno" || panel.yo.rol === "encargado"} stockInicial={stock}
          sinProductos={panel.yo.rol === "recepcion" && !panel.permisos.recepcion_vende_productos} />
      </>
    );
  });
}
