// Convierte lo entendido de una línea en algo para cargar. La usan la carga rápida y la carga masiva: una sola forma de cobrar.
import { buscarSociosRapido } from "@/app/panel/acciones";
import { anularVenta, pedirAnulacion } from "@/app/panel/ventas-acciones";
import { cobrar, preciosPara } from "@/app/panel/vender/acciones";
import { armarItems, conRecargoLineas, lineasIniciales, totalCarrito, type Linea, type Medio, type PreciosVenta } from "@/app/panel/vender/tipos";
import type { Entendido } from "@/lib/caja-carga-rapida";
import { formatearPesos } from "@/lib/formato";
import { deshacerGastoDeCaja, moverCaja } from "../acciones";
import { MEDIOS_PLANILLA } from "./tipos";

export type Deshacer = { texto: string; hacer: () => Promise<{ error?: string }> };
export type Listo = { resumen: string; hacer: (clave: string) => Promise<{ error?: string; deshacer?: Deshacer }> };
const MOTIVO = "Deshecho al momento en la carga rápida";
export type Contexto = { sedeId: string; turnoId: string | null; productos: PreciosVenta["productos"]; puedeAnular: boolean };

export function preparador({ sedeId, turnoId, productos, puedeAnular }: Contexto) {
  const venta = (lineas: Linea[], medio: Medio, socioId: string | null, quien: string): Listo | { error: string } => {
    const total = totalCarrito(lineas, medio);
    if (total == null) return { error: "Eso no tiene precio cargado." };
    return {
      resumen: `${quien}${lineas.map((l) => `${l.cantidad > 1 ? `${l.cantidad} × ` : ""}${l.nombre}`).join(", ")} · ${formatearPesos(total)} · ${MEDIOS_PLANILLA[medio]}`,
      hacer: async (clave) => {
        const r = await cobrar({ sedeId, socioId, turnoId, items: armarItems(lineas), pagos: total === 0 ? [] : [{ medio, monto: total }], claveOperacion: clave });
        if (r.codigo === "ya_cobrada") return { error: `${r.error} Si hay que cobrarla igual, hacelo desde Cobrar y vender.` };
        if (!r.venta) return { error: r.error ?? "No se pudo cargar" };
        const id = r.venta.venta_id;
        return { deshacer: { texto: puedeAnular ? "Deshacer" : "Pedir que la anulen", hacer: () => (puedeAnular ? anularVenta(id, MOTIVO, socioId) : pedirAnulacion(id, MOTIVO)) } };
      },
    };
  };

  async function preparar(e: Entendido): Promise<Listo | { error: string }> {
    if ("monto" in e) {
      if (e.tipo === "gasto" && e.medio !== "efectivo") return { error: "Desde acá solo salen gastos en efectivo del cajón. Los demás se cargan en Gastos." };
      if (!turnoId) return { error: "Abrí tu turno de caja para mover plata del cajón." };
      if (e.tipo === "gasto") {
        const { monto: cuanto, concepto } = e;
        return { resumen: `Gasto de ${formatearPesos(cuanto)} · ${concepto} · sale del cajón y entra en Gastos`,
          hacer: async () => {
            const r = await moverCaja(turnoId, "retiro", String(cuanto).replace(".", ","), concepto, null, true);
            const id = r.id;
            return id ? { deshacer: { texto: "Deshacer", hacer: () => deshacerGastoDeCaja(id) } } : { error: r.error ?? "No se pudo cargar" };
          } };
      }
      const tipo = e.tipo === "ingreso" ? "ingreso" as const : "retiro" as const;
      const motivo = e.concepto;
      const monto = String(e.monto).replace(".", ",");
      // Los movimientos no se borran: deshacer es el movimiento contrario, a la vista en la planilla.
      const vuelta: Deshacer = { texto: "Deshacer", hacer: () => moverCaja(turnoId, tipo === "ingreso" ? "retiro" : "ingreso", monto, `Deshecho: ${motivo}`) };
      return { resumen: `${tipo === "ingreso" ? "Entra al" : "Sale del"} cajón ${formatearPesos(e.monto)} · ${motivo}`,
        hacer: async () => { const r = await moverCaja(turnoId, tipo, monto, motivo); return r.error ? r : { deshacer: vuelta }; } };
    }
    const medio: Medio = e.medio;
    if (e.tipo === "venta") {
      const p = productos.find((x) => x.producto_id === e.producto_id)!;
      return venta([{ clave: "rapida", tipo: "producto", nombre: p.nombre, producto_id: p.producto_id, precio_fijo: Number(p.precio), cantidad: e.cantidad }], medio, null, "");
    }
    const { socios, error: falla } = await buscarSociosRapido(e.socio);
    if (falla) return { error: falla };
    if (!socios?.length) return { error: `No encuentro a «${e.socio}».` };
    if (socios.length > 1) return { error: `¿Cuál? ${socios.slice(0, 4).map((s) => s.nombre).join(" · ")}. Escribí más del nombre, o el DNI.` };
    const s = socios[0];
    const { precios, error: sinPrecios } = await preciosPara(sedeId, s.socio_id);
    if (!precios) return { error: sinPrecios ?? "No se pudieron leer los precios." };
    const quien = `${s.nombre} · `;
    if (e.tipo === "pase") {
      const pase = precios.pases[0];
      if (!pase) return { error: "No hay un pase diario cargado en Planes." };
      return venta([{ clave: "rapida", tipo: "pase", nombre: pase.nombre, plan_id: pase.plan_id, precios: pase.precios, cantidad: 1 }], medio, s.socio_id, quien);
    }
    if (!precios.cuota) return { error: `${s.nombre} no tiene un plan con cuota: asignalo desde su ficha.` };
    const lineas = conRecargoLineas(lineasIniciales(precios).map((l) => (l.tipo === "cuota" ? { ...l, cantidad: e.cantidad } : l)), precios.recargo, precios.servicios);
    return venta(lineas, medio, s.socio_id, quien);
  }
  return preparar;
}
