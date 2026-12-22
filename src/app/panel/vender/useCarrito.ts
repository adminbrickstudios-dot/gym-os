"use client";
// La lógica del carrito de Vender (plata, stock, cupón, doble cobro, caja): una sola, para el Carrito de siempre y la Caja nueva.
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { esFalloDeRed, guardarVenta } from "../caja/sin-conexion";
import { buscarSociosRapido, type ResultadoSocio } from "@/app/panel/acciones";
import { formatearPesos, leerMonto } from "@/lib/formato";
import { cajaParaCobrar, cobrar, preciosPara, registrarUsoCupon, validarCupon, type CajaCobro, type Venta } from "./acciones";
import { aplicarCupon, armarItems, conRecargoLineas, conCantidadLineas, lineasIniciales, errorDescuento, totalCarrito, type Linea, type Medio, type PreciosVenta } from "./tipos";
import { preciosPorCantidad } from "@/app/panel/cantina/acciones-2";
import { MEDIOS } from "./compartido";
import type { EstadoDobleCobro } from "@/components/panel/cobrar/AvisoDobleCobro";

export type Socio = { socio_id: string; nombre: string; color: string; texto: string };

export function useCarrito({ sedeId, turnoId: turnoInicial, socioInicial, preciosIniciales, conCuota = false, stockInicial = {}, cantidadInicial }: {
  sedeId: string; turnoId: string | null; socioInicial: Socio | null; preciosIniciales: PreciosVenta; conCuota?: boolean;
  stockInicial?: Record<string, { stock: number; minimo: number | null; negativo?: boolean }>;
  /** Los precios por cantidad, ya leídos en el viaje de la pantalla: sin esto el carrito los pide al montar (dos viajes de más). */
  cantidadInicial?: Record<string, { desde: number; precio: number }>;
}) {
  const [socio, setSocio] = useState<Socio | null>(socioInicial);
  // El turno se puede abrir acá mismo (AbrirTurnoCobrar), sin salir a Caja: salir perdía el carrito.
  const [turnoId, setTurnoId] = useState<string | null>(turnoInicial);
  const [cajaInfo, setCajaInfo] = useState<CajaCobro | null>(null);
  const [precios, setPrecios] = useState(preciosIniciales);
  const [stock, setStock] = useState(stockInicial);
  // COM-9: el cupón aplicado (se anota como uso al cobrar) y lo que dijo al aplicarlo.
  const [cupon, setCupon] = useState<string | null>(null);
  const [codigoCupon, setCodigoCupon] = useState("");
  const [msjCupon, setMsjCupon] = useState<{ ok?: string; error?: string }>({});
  const [usoCupon, setUsoCupon] = useState<string | null>(null);
  // DIS-4: la barra del celular se esconde cuando el carrito ya está a la vista.
  const [carritoVisible, setCarritoVisible] = useState(false);
  useEffect(() => {
    const el = document.getElementById("carrito");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const o = new IntersectionObserver(([e]) => setCarritoVisible(e.isIntersecting), { threshold: 0.15 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  // Recién dado de alta con plan (SOC-13): arranca con la primera cuota en el carrito.
  // Si debe la matrícula de su plan (PLA-3), va también.
  const [lineas, setLineas] = useState<Linea[]>(() => (conCuota ? lineasIniciales(preciosIniciales) : []));
  // Solo los medios que acepta el gimnasio (lo decide la base: sin Caja, tampoco efectivo).
  // VEN-5: "A cuenta" aparece si el gimnasio fía y hay socio elegido.
  const medios = [...MEDIOS.filter((m) => preciosIniciales.medios.includes(m.medio)),
    ...(precios.fiado ? [{ medio: "cuenta_corriente" as Medio, texto: "A cuenta" }] : [])];
  // Sin caja abierta no arranca en efectivo (no se podría cobrar, y mostraría su precio).
  const [medio, setMedio] = useState<Medio | null>((turnoId ? medios[0] : medios.find((m) => m.medio !== "efectivo") ?? medios[0])?.medio ?? null);
  const [mixto, setMixto] = useState(false);
  const [partes, setPartes] = useState<{ medio: Medio; monto: string }[]>(
    medios.slice(0, 2).map((m) => ({ medio: m.medio, monto: "" })));
  const [buscando, setBuscando] = useState(!socioInicial);
  const [texto, setTexto] = useState("");
  const [encontrados, setEncontrados] = useState<ResultadoSocio[]>([]);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [otro, setOtro] = useState<{ descripcion: string; monto: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorOtro, setErrorOtro] = useState<string | null>(null);   // el error del precio de "Otra cosa" sale junto al campo
  const [venta, setVenta] = useState<Venta | null>(null);
  // VD-50 (D29): la cuota ya cobrada hace poco frena (lo dice la base al cobrar) y sigue solo con "Cobrar igual" + motivo.
  const [doble, setDoble] = useState<EstadoDobleCobro | null>(null);
  const claveOperacion = useRef<string | null>(null);
  const [ocupado, empezar] = useTransition();

  useEffect(() => {
    if (!buscando || texto.trim().length < 2) { setEncontrados([]); return; }
    // Una respuesta vieja no pisa a la nueva, y un error de la búsqueda se dice (no se muestra como "No está").
    let vigente = true;
    const t = setTimeout(async () => {
      setErrorBusqueda(null);
      try {
        const r = await buscarSociosRapido(texto.trim());
        if (!vigente) return;
        if (r.error) { setErrorBusqueda(r.error); setEncontrados([]); } else setEncontrados(r.socios ?? []);
      } catch { if (vigente) { setErrorBusqueda("No se pudo buscar. Revisá la conexión y probá de nuevo."); setEncontrados([]); } }
    }, 150);
    return () => { vigente = false; clearTimeout(t); };
  }, [texto, buscando]);

  const elegirSocio = (s: Socio | null) => empezar(async () => {
    setSocio(s); setBuscando(false); setTexto(""); setDoble(null);
    // Las cuotas, pases y packs son de un socio: al cambiarlo se recalculan.
    setLineas((ls) => ls.filter((l) => l.tipo === "producto" || l.tipo === "otro"));
    const r = await preciosPara(sedeId, s?.socio_id ?? null);
    if (r.error) setError(r.error); else setPrecios(r.precios!);
  });

  // El recargo por pagar tarde acompaña a la cuota: entra y sale con ella (PLA-7).
  const [porCantidad, setPorCantidad] = useState<Record<string, { desde: number; precio: number }>>(cantidadInicial ?? {});
  useEffect(() => { if (!cantidadInicial) void preciosPorCantidad().then(setPorCantidad); }, [cantidadInicial]);
  const conRecargo = (ls: Linea[]) => conCantidadLineas(conRecargoLineas(ls, precios.recargo, precios.servicios), porCantidad, precios.productos);
  const agregar = (l: Omit<Linea, "clave" | "cantidad">) => setLineas((ls) => {
    const igual = ls.find((x) => x.tipo === l.tipo && x.plan_id === l.plan_id && x.producto_id === l.producto_id && l.tipo !== "otro");
    if (igual) return ls.map((x) => (x === igual ? { ...x, cantidad: Math.min(x.cantidad + 1, x.tipo === "cuota" ? 12 : 50) } : x));
    return conRecargo([...ls, { ...l, clave: crypto.randomUUID(), cantidad: 1 }]);
  });
  const cambiar = (clave: string, cambio: Partial<Linea>) => setLineas((ls) => conRecargo(ls.map((l) => (l.clave === clave ? { ...l, ...cambio } : l))));
  const quitar = (clave: string) => setLineas((ls) => conRecargo(ls.filter((l) => l.clave !== clave)));

  const medioOk = medio && medios.some((m) => m.medio === medio) ? medio : (medios[0]?.medio ?? null);
  const medioPrecio = mixto ? null : medioOk;
  const sinMedios = medios.length === 0;
  const sumado = useMemo(() => totalCarrito(lineas, medioPrecio, precios.convenio), [lineas, medioPrecio, precios.convenio]);
  const total = lineas.some((l) => errorDescuento(l, medioPrecio)) ? null : sumado;   // P8
  // Montos escritos a mano: "1.500" es mil quinientos, no 1,5 (AUD-6).
  const monto = (x: string) => { const n = leerMonto(x); return Number.isNaN(n) ? 0 : n; };
  const sumaMixto = partes.reduce((s, p) => s + monto(p.monto), 0);
  const usaEfectivo = mixto ? partes.some((p) => p.medio === "efectivo" && monto(p.monto) > 0) : medio === "efectivo";
  const faltaCaja = usaEfectivo && !turnoId && (total ?? 0) > 0;
  useEffect(() => {
    if (!faltaCaja || cajaInfo) return;
    let vivo = true;
    void cajaParaCobrar(sedeId).then((r) => { if (vivo && r.caja) setCajaInfo(r.caja); });
    return () => { vivo = false; };
  }, [faltaCaja, cajaInfo, sedeId]);

  const confirmar = () => empezar(async () => {
    setError(null);
    if (total == null) { setError("Hay algo en el carrito sin precio cargado"); return; }
    const pagos = total === 0 ? [] : mixto
      ? partes.filter((p) => monto(p.monto) > 0).map((p) => ({ medio: p.medio, monto: monto(p.monto) }))
      : medioOk ? [{ medio: medioOk, monto: total }] : [];
    const items = armarItems(lineas);
    // VD-34: la misma operación lleva la misma clave hasta que se cobra; un reintento no cobra dos veces.
    claveOperacion.current ??= crypto.randomUUID();
    const datos = { sedeId, socioId: socio?.socio_id ?? null, turnoId, items, pagos, claveOperacion: claveOperacion.current,
      ...(doble && lineas.some((l) => l.tipo === "cuota") ? { confirmarDoble: true, motivoDoble: doble.motivo.trim() } : {}) };
    let r: Awaited<ReturnType<typeof cobrar>>;
    try { r = await cobrar(datos); }
    catch (e) {
      // Sin internet: la venta queda guardada en este aparato con su clave y se manda sola al volver (la base no la cobra dos veces).
      if (!esFalloDeRed(e, navigator.onLine)) throw e;
      guardarVenta(localStorage, { clave: claveOperacion.current, en: new Date().toISOString(), resumen: lineas.map((l) => (l.cantidad > 1 ? `${l.cantidad} × ${l.nombre}` : l.nombre)).join(", "), datos });
      window.dispatchEvent(new Event("gymos-cola-caja"));
      claveOperacion.current = null; setLineas([]); setDoble(null);
      setError("Sin internet: la venta quedó guardada y se manda sola al volver. No la cargues de nuevo.");
      return;
    }
    if (r.codigo === "ya_cobrada") { setDoble({ texto: r.error ?? "Esta cuota ya se cobró hace un momento.", abierto: false, motivo: "" }); return; }
    if (r.error) setError(r.error);
    else {
      // Lo vendido sale del stock que se muestra (la base lo calcula igual).
      setStock((st) => Object.fromEntries(Object.entries(st).map(([id, x]) => [id, { ...x, stock: x.stock - lineas.filter((l) => l.producto_id === id).reduce((n, l) => n + l.cantidad, 0) }])));
      claveOperacion.current = null;
      setDoble(null);
      setVenta(r.venta!); setLineas([]);
      if (cupon && lineas.some((l) => l.descuento_motivo === `Cupón ${cupon}`)) {
        const u = await registrarUsoCupon(r.venta!.venta_id, cupon);
        setUsoCupon(u.error ? `El cobro quedó, pero no se anotó el uso del cupón: ${u.error}` : `Cupón ${cupon} anotado`);
      } else setUsoCupon(null);
      setCupon(null); setCodigoCupon(""); setMsjCupon({});
    }
  });
  const aplicar = () => empezar(async () => {
    const r = await validarCupon(codigoCupon);
    if (r.error || !r.cupon) { setMsjCupon({ error: r.error ?? "No se pudo validar el cupón" }); return; }
    const a = aplicarCupon(lineas, r.cupon, medioPrecio, precios.cuota?.plan_id ?? null);
    if (!a.aplicadas) { setMsjCupon({ error: `El cupón ${r.cupon.codigo} no aplica a nada del carrito (${r.cupon.planes.length ? "es de otros planes" : "va con cuotas, pases o packs"}).` }); return; }
    setLineas(a.lineas); setCupon(r.cupon.codigo);
    setMsjCupon({ ok: `Cupón ${r.cupon.codigo}: ${r.cupon.tipo === "porcentaje" ? `${Number(r.cupon.valor)}% en ${a.aplicadas === 1 ? "1 línea" : `${a.aplicadas} líneas`}` : formatearPesos(r.cupon.valor)}. Si cambiás el medio de pago, volvé a aplicarlo.` });
  });

  // VD-18: lo más que se puede llevar de un producto con stock (la base lo exige igual).
  const topeStock = (l: Linea) => { const s = l.tipo === "producto" && l.producto_id ? stock[l.producto_id] : undefined; return s && !s.negativo ? s.stock : Infinity; };
  // VEN-4 + VD-18: cuántos quedan, "queda poco" desde el mínimo, y sin stock no se vende (salvo que el producto lo permita).
  // Lo del carrito ya se descuenta.
  const notaStock = (id: string) => {
    const s = stock[id];
    if (!s) return undefined;
    const quedan = s.stock - lineas.filter((l) => l.producto_id === id).reduce((n, l) => n + l.cantidad, 0);
    return {
      texto: quedan <= 0 ? "Sin stock" : `Quedan ${quedan}`, alerta: quedan <= 0,
      poco: quedan > 0 && s.minimo != null && quedan <= s.minimo, sinStock: quedan <= 0 && !s.negativo,
    };
  };

  return { socio, setSocio, turnoId, setTurnoId, cajaInfo, setCajaInfo, precios, setPrecios, stock, setStock, cupon, setCupon, codigoCupon, setCodigoCupon, msjCupon, setMsjCupon, usoCupon, setUsoCupon, carritoVisible, setCarritoVisible, lineas, setLineas, medios, medio, setMedio, mixto, setMixto, partes, setPartes, buscando, setBuscando, texto, setTexto, encontrados, setEncontrados, errorBusqueda, setErrorBusqueda, otro, setOtro, error, setError, errorOtro, setErrorOtro, venta, setVenta, doble, setDoble, claveOperacion, ocupado, empezar, elegirSocio, conRecargo, agregar, cambiar, quitar, medioOk, medioPrecio, sinMedios, sumado, total, monto, sumaMixto, usaEfectivo, faltaCaja, confirmar, aplicar, topeStock, notaStock };
}
