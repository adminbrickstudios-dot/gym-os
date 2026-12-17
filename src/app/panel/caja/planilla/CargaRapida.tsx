"use client";
// Etapa 3 · B.2: la línea de carga rápida. El primer Enter muestra lo que se entendió, con nombre y total; el segundo lo carga.
// No hay una segunda forma de cobrar: usa las mismas acciones que Cobrar y vender (la base valida precios, stock y permisos).
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { buscarSociosRapido } from "@/app/panel/acciones";
import { cobrar, preciosPara } from "@/app/panel/vender/acciones";
import { armarItems, conRecargoLineas, lineasIniciales, totalCarrito, type Linea, type Medio, type PreciosVenta } from "@/app/panel/vender/tipos";
import { entenderCarga, type Entendido } from "@/lib/caja-carga-rapida";
import { formatearPesos } from "@/lib/formato";
import { moverCaja } from "../acciones";
import { MEDIOS_PLANILLA } from "./tipos";

type Listo = { resumen: string; hacer: () => Promise<{ error?: string }> };

export function CargaRapida({ sedeId, turnoId, productos }: { sedeId: string; turnoId: string | null; productos: PreciosVenta["productos"] }) {
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [listo, setListo] = useState<Listo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hecho, setHecho] = useState<string | null>(null);
  // No es una transición: el refresco de la tabla no tiene que tragarse el Enter de la línea siguiente.
  const [ocupado, setOcupado] = useState(false);
  const enCurso = useRef(false);
  const clave = useRef<string>("");
  const catalogo = productos.map((p) => ({ id: p.producto_id, nombre: p.nombre }));
  const vista = texto.trim() ? entenderCarga(texto, catalogo) : null;

  const venta = (lineas: Linea[], medio: Medio, socioId: string | null, quien: string): Listo | { error: string } => {
    const total = totalCarrito(lineas, medio);
    if (total == null) return { error: "Eso no tiene precio cargado." };
    return {
      resumen: `${quien}${lineas.map((l) => `${l.cantidad > 1 ? `${l.cantidad} × ` : ""}${l.nombre}`).join(", ")} · ${formatearPesos(total)} · ${MEDIOS_PLANILLA[medio]}`,
      hacer: async () => {
        const r = await cobrar({ sedeId, socioId, turnoId, items: armarItems(lineas), pagos: total === 0 ? [] : [{ medio, monto: total }], claveOperacion: clave.current });
        return r.codigo === "ya_cobrada" ? { error: `${r.error} Si hay que cobrarla igual, hacelo desde Cobrar y vender.` } : { error: r.error };
      },
    };
  };

  async function preparar(e: Entendido): Promise<Listo | { error: string }> {
    if ("monto" in e) {
      if (e.tipo === "gasto" && e.medio !== "efectivo") return { error: "Desde acá solo salen gastos en efectivo del cajón. Los demás se cargan en Gastos." };
      if (!turnoId) return { error: "Abrí tu turno de caja para mover plata del cajón." };
      const tipo = e.tipo === "ingreso" ? "ingreso" as const : "retiro" as const;
      const motivo = e.tipo === "gasto" ? `Gasto · ${e.concepto}` : e.concepto;
      return { resumen: `${tipo === "ingreso" ? "Entra al" : "Sale del"} cajón ${formatearPesos(e.monto)} · ${motivo}`, hacer: () => moverCaja(turnoId, tipo, String(e.monto).replace(".", ","), motivo) };
    }
    if (e.medio === "mercadopago") return { error: "Mercado Pago se cobra con su link, desde la ficha del socio." };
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

  const enter = async () => {
    if (enCurso.current) return;
    enCurso.current = true;
    setOcupado(true);
    try { await paso(); }
    catch { setError("No se pudo cargar: revisá la conexión y mirá la planilla antes de repetirlo."); setListo(null); }
    finally { enCurso.current = false; setOcupado(false); }
  };
  const paso = async () => {
    setError(null); setHecho(null);
    if (!vista) return;
    if (!listo) {
      if (!vista.entendido) { setError(vista.error); return; }
      const r = await preparar(vista.entendido);
      if ("error" in r) { setError(r.error); return; }
      clave.current = crypto.randomUUID();
      setListo(r);
      return;
    }
    const r = await listo.hacer();
    if (r.error) { setError(r.error); setListo(null); return; }
    setHecho(listo.resumen); setListo(null); setTexto("");
    router.refresh();
  };

  return (
    <section className="cja-rapida" data-carga-rapida>
      <form onSubmit={(e) => { e.preventDefault(); enter(); }}>
        <input aria-label="Carga rápida" autoComplete="off" placeholder="Carga rápida: agua 2 efectivo · gasto limpieza 8500 · juan cuota · retiro 20000 benja" value={texto}
          onChange={(e) => { setTexto(e.target.value); setListo(null); setError(null); setHecho(null); }} onKeyDown={(e) => { if (e.key === "Escape") { setTexto(""); setListo(null); } }} />
        <button type="submit" className="boton boton-principal !min-h-11" disabled={!vista || ocupado}>{ocupado ? "Un momento…" : listo ? "Cargar (Enter)" : "Revisar"}</button>
      </form>
      {listo && <p role="status" data-carga-entendida>Entendí: <b>{listo.resumen}</b>. Enter lo carga.</p>}
      {!listo && vista?.error && !error && <p className="texto-suave text-sm">{vista.error}</p>}
      {error && <p role="alert" className="pildora pildora-rojo whitespace-normal" data-carga-error>{error}</p>}
      {hecho && <p role="status" className="pildora pildora-verde whitespace-normal" data-carga-hecha>Cargado: {hecho}</p>}
    </section>
  );
}
