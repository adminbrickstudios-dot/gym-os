"use client";
// Etapa 3 · B.2: la línea de carga rápida. El primer Enter muestra lo que se entendió, con nombre y total; el segundo lo carga.
// No hay una segunda forma de cobrar: usa las mismas acciones que Cobrar y vender (la base valida precios, stock y permisos).
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { buscarSociosRapido } from "@/app/panel/acciones";
import { anularVenta, pedirAnulacion } from "@/app/panel/ventas-acciones";
import { cobrar, preciosPara } from "@/app/panel/vender/acciones";
import { armarItems, conRecargoLineas, lineasIniciales, totalCarrito, type Linea, type Medio, type PreciosVenta } from "@/app/panel/vender/tipos";
import { entenderCarga, type Entendido } from "@/lib/caja-carga-rapida";
import { formatearPesos } from "@/lib/formato";
import { Icono } from "@/components/ui/Icono";
import { moverCaja } from "../acciones";
import { MEDIOS_PLANILLA } from "./tipos";

type Deshacer = { texto: string; hacer: () => Promise<{ error?: string }> };
type Listo = { resumen: string; hacer: () => Promise<{ error?: string; deshacer?: Deshacer }> };
const MOTIVO = "Deshecho al momento en la carga rápida";

export function CargaRapida({ sedeId, turnoId, productos, puedeAnular }: { sedeId: string; turnoId: string | null; productos: PreciosVenta["productos"]; puedeAnular: boolean }) {
  // B.6: diez segundos para volver atrás lo último.
  const [deshacer, setDeshacer] = useState<Deshacer | null>(null);
  useEffect(() => {
    if (!deshacer) return;
    const reloj = setTimeout(() => setDeshacer(null), 10_000);
    return () => clearTimeout(reloj);
  }, [deshacer]);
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
      const tipo = e.tipo === "ingreso" ? "ingreso" as const : "retiro" as const;
      const motivo = e.tipo === "gasto" ? `Gasto · ${e.concepto}` : e.concepto;
      const monto = String(e.monto).replace(".", ",");
      // Los movimientos no se borran: deshacer es el movimiento contrario, a la vista en la planilla.
      const vuelta: Deshacer = { texto: "Deshacer", hacer: () => moverCaja(turnoId, tipo === "ingreso" ? "retiro" : "ingreso", monto, `Deshecho: ${motivo}`) };
      return { resumen: `${tipo === "ingreso" ? "Entra al" : "Sale del"} cajón ${formatearPesos(e.monto)} · ${motivo}`,
        hacer: async () => { const r = await moverCaja(turnoId, tipo, monto, motivo); return r.error ? r : { deshacer: vuelta }; } };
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
    setError(null); setHecho(null); setDeshacer(null);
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
    setHecho(`Cargado: ${listo.resumen}`); setListo(null); setTexto(""); setDeshacer(r.deshacer ?? null);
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
      {hecho && <p role="status" className="pildora pildora-verde whitespace-normal" data-carga-hecha>{hecho}</p>}
      {deshacer && (
        <button type="button" className="boton-texto self-start" data-deshacer-ultimo disabled={ocupado} onClick={async () => {
          const d = deshacer;
          setDeshacer(null); setOcupado(true);
          const r = await d.hacer().catch(() => ({ error: "No se pudo deshacer: miralo en la planilla." }));
          setOcupado(false);
          if (r.error) { setError(r.error); return; }
          setHecho(d.texto === "Deshacer" ? "Deshecho" : "Pedido enviado");
          router.refresh();
        }}><Icono nombre="deshacer" /> {deshacer.texto}</button>
      )}
    </section>
  );
}
