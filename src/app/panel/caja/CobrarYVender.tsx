"use client";
// Caja nueva (llave caja_2) · Cobrar y vender, como docs/base/diseno/caja-simple.png: a la izquierda el buscador y los botones grandes,
// a la derecha el cobro. La cuenta (precios, stock, cupón, doble cobro, caja) es la misma de Vender: useCarrito. Acá solo se dibuja.
import { useEffect, useState, type ReactNode } from "react";
import { PildoraEstado, PuntoEstado } from "@/components/panel/Estado";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { AbrirTurnoCobrar } from "@/components/panel/cobrar/AbrirTurnoCobrar";
import { AvisoDobleCobro, motivoDobleValido } from "@/components/panel/cobrar/AvisoDobleCobro";
import { MotivoDescuento } from "@/components/panel/cobrar/MotivoDescuento";
import { Icono } from "@/components/ui/Icono";
import { formatearPesos, leerMonto } from "@/lib/formato";
import { urlDarDeAlta } from "@/lib/panel/alta-url";
import { urlFotoProducto } from "@/lib/url-producto";
import { billetesRapidos, calcularVuelto } from "@/lib/vuelto";
import { DeshacerVenta, MandarComprobante, VerRecibo } from "../vender/compartido";
import { descuentoConvenio, errorDescuento, precioUnitario, type Linea, type Medio, type PreciosVenta } from "../vender/tipos";
import { guardarBotones, guardarCodigo } from "./botones-acciones";
import { mover, ordenar, type Botones } from "./botones";
import dynamic from "next/dynamic";
const Escaner = dynamic(() => import("./Escaner").then((m) => m.Escaner), { ssr: false });
import { useCarrito, type Socio } from "../vender/useCarrito";

const ICONO_MEDIO: Record<Medio, string> = { efectivo: "plata", transferencia: "repetir", debito: "tarjeta", credito: "tarjeta", mercadopago: "celular", cuenta_corriente: "lista" };

function BotonGrande({ nombre, precio, nota, foto, elegido, apagado, onClick, dato }: {
  nombre: string; precio: number | null; nota?: string; foto?: string | null; elegido?: boolean; apagado?: string; onClick: () => void; dato: string;
}) {
  return (
    <button type="button" className="cja-bt d2-toque" data-boton-caja={dato} data-elegido={elegido ? "si" : undefined} onClick={onClick} disabled={!!apagado || precio == null} title={apagado}>
      <span className="cja-n">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {foto && <img src={foto} alt="" />}
        {nombre}
      </span>
      <span className="cja-p">{precio == null ? "Sin precio" : formatearPesos(precio)}{nota && <small>{nota}</small>}</span>
    </button>
  );
}

export function CobrarYVender({ sedeId, turnoId: turnoInicial, socioInicial, preciosIniciales, conCuota = false, desdeEntrada = false, puedeAnular = false, stockInicial = {}, sinProductos = false, botonesIniciales, codigosIniciales, cantidadInicial }: {
  sedeId: string; turnoId: string | null; socioInicial: Socio | null; preciosIniciales: PreciosVenta; conCuota?: boolean; desdeEntrada?: boolean;
  botonesIniciales: Botones; /** código de barras → producto */ codigosIniciales: Record<string, string>; puedeAnular?: boolean; sinProductos?: boolean; stockInicial?: Record<string, { stock: number; minimo: number | null; negativo?: boolean }>;
  cantidadInicial?: Record<string, { desde: number; precio: number }>;
}) {
  const c = useCarrito({ sedeId, turnoId: turnoInicial, socioInicial, preciosIniciales, conCuota, stockInicial, cantidadInicial });
  const { socio, precios, lineas, total, medioPrecio, medioOk, mixto, ocupado, venta, doble } = c;
  const [dio, setDio] = useState<number | null>(null);
  const [busca, setBusca] = useState("");
  const hayCuota = lineas.some((l) => l.tipo === "cuota");
  const noSePuede = ocupado || c.sinMedios || lineas.length === 0 || total == null || c.faltaCaja || (!!doble && hayCuota && !motivoDobleValido(doble)) || (mixto && c.sumaMixto !== total);

  // El buscador es uno solo: filtra los productos y, si parece una persona o un DNI, busca el socio.
  const escribir = (v: string) => { setBusca(v); c.setTexto(v); c.setBuscando(true); };
  const coincide = (nombre: string) => !busca.trim() || nombre.toLowerCase().includes(busca.trim().toLowerCase());
  const elegir = (s: Parameters<typeof c.elegirSocio>[0]) => { setBusca(""); c.elegirSocio(s); };
  // Código de barras: el lector USB escribe el número y manda Enter; la cámara lo pasa directo. Suma el producto al cobro.
  const [codigos, setCodigos] = useState(codigosIniciales);
  const [camara, setCamara] = useState(false);
  const [sinCodigo, setSinCodigo] = useState<string | null>(null);
  const porCodigo = (codigo: string) => {
    const p = precios.productos.find((x) => x.producto_id === codigos[codigo.trim()]);
    if (!p || sinProductos) return false;
    setSinCodigo(null); escribir("");
    if (!c.notaStock(p.producto_id)?.sinStock) c.agregar({ tipo: "producto", nombre: p.nombre, producto_id: p.producto_id, precio_fijo: p.precio });
    else setSinCodigo(`${p.nombre} está sin stock.`);
    return true;
  };
  const ponerCodigo = async (id: string, codigo: string) => {
    setErrorOrden(null);
    const r = await guardarCodigo(id, codigo);
    if (r.error) { setErrorOrden(r.error); return; }
    setCodigos({ ...Object.fromEntries(Object.entries(codigos).filter(([, v]) => v !== id)), ...(codigo.trim() ? { [codigo.trim()]: id } : {}) });
  };
  const vaciar = () => { lineas.forEach((l) => c.quitar(l.clave)); setDio(null); c.setError(null); };

  // F4 cobra, Esc vacía (la línea chica del molde). No pisan lo que se está escribiendo en otro cuadro.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "F4") { e.preventDefault(); if (!noSePuede && !venta) c.confirmar(); }
      else if (e.key === "Escape" && !venta && !document.querySelector("dialog[open]")) { if (busca) escribir(""); else vaciar(); }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });
  useEffect(() => { setDio(null); }, [total]);

  const precioDe = (tipo: Linea["tipo"], p: Linea["precios"]) => precioUnitario({ clave: "", tipo, nombre: "", cantidad: 1, precios: p }, medioPrecio);
  const elegido = (tipo: Linea["tipo"], id?: string) => lineas.some((l) => l.tipo === tipo && (!id || l.plan_id === id || l.producto_id === id));
  const sinSocio = socio ? undefined : "Buscá un socio primero";
  // Buscando se ve todo (lo oculto también se puede vender); si no, sin los ocultos. Ordenando se ven todos.
  const [botones, setBotones] = useState(botonesIniciales);
  const [ordenando, setOrdenando] = useState(false);
  const [errorOrden, setErrorOrden] = useState<string | null>(null);
  const seVe = (id: string) => ordenando || busca.trim().length >= 2 || !botones.ocultos.includes(id);
  const productos = sinProductos ? [] : ordenar(precios.productos.filter((p) => coincide(p.nombre) && seVe(p.producto_id)), (p) => p.producto_id, botones);
  const planes = ordenar([...precios.pases.map((p) => ({ ...p, tipo: "pase" as const })), ...precios.packs.map((p) => ({ ...p, tipo: "pack" as const }))].filter((p) => coincide(p.nombre) && seVe(p.plan_id)), (p) => p.plan_id, botones);
  const guardar = async (b: Botones) => { setBotones(b); setErrorOrden(null); const r = await guardarBotones(b); if (r.error) setErrorOrden(r.error); };
  // El orden es uno solo para todo: se guarda el de planes seguido del de productos.
  const reordenar = (grupo: string[], que: string, donde: string) => {
    const nuevo = mover(grupo, que, donde);
    const otros = [...planes.map((p) => p.plan_id), ...productos.map((p) => p.producto_id)].filter((id) => !grupo.includes(id));
    void guardar({ ...botones, orden: [...nuevo, ...otros] });
  };
  const acomodable = (grupo: string[], id: string, boton: ReactNode, conCodigo = false) => (!ordenando ? boton : (
    <div key={id} className="cja-mov" draggable data-acomodar={id} onDragStart={(e) => e.dataTransfer.setData("text/plain", id)} onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); reordenar(grupo, e.dataTransfer.getData("text/plain"), id); }} data-oculto={botones.ocultos.includes(id) ? "si" : undefined}>
      {boton}
      {conCodigo && (
        <input className="campo" aria-label="Código de barras" placeholder="Código de barras" defaultValue={Object.keys(codigos).find((k) => codigos[k] === id) ?? ""} maxLength={40}
          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} onBlur={(e) => { if (e.target.value.trim() !== (Object.keys(codigos).find((k) => codigos[k] === id) ?? "")) void ponerCodigo(id, e.target.value); }} />
      )}
      <div className="cja-mov-b">
        <button type="button" aria-label="Antes" disabled={grupo.indexOf(id) === 0} onClick={() => reordenar(grupo, id, grupo[grupo.indexOf(id) - 1])}>←</button>
        <button type="button" onClick={() => void guardar({ ...botones, ocultos: botones.ocultos.includes(id) ? botones.ocultos.filter((x) => x !== id) : [...botones.ocultos, id] })}>{botones.ocultos.includes(id) ? "Mostrar" : "Ocultar"}</button>
        <button type="button" aria-label="Después" disabled={grupo.indexOf(id) === grupo.length - 1} onClick={() => reordenar(grupo, id, grupo[grupo.indexOf(id) + 1])}>→</button>
      </div>
    </div>
  ));
  const nombreCorto = socio?.nombre.split(" ")[0] ?? "";
  const paga = medioOk === "efectivo" && !mixto && total ? dio : null;
  const cambio = paga != null ? calcularVuelto(total!, paga) : null;

  return (
    <div className="cja-pos" data-cobrar-y-vender>
      <div className="cja-izq">
        <label className="cja-bus">
          <Icono nombre="buscar" sistema />
          <input value={busca} onChange={(e) => escribir(e.target.value)} placeholder="Buscá socio, DNI o producto…" aria-label="Buscar socio o producto" autoFocus
            onKeyDown={(e) => { if (e.key === "Enter" && porCodigo(e.currentTarget.value)) e.preventDefault(); }} />
          <button type="button" className="cja-cam" aria-label="Leer código con la cámara" data-abrir-escaner onClick={() => setCamara(true)}><Icono nombre="camara" sistema /></button>
        </label>
        {camara && <Escaner alCerrar={() => setCamara(false)} alLeer={(x) => { setCamara(false); if (!porCodigo(x)) setSinCodigo(`Ningún producto tiene el código ${x}.`); }} />}
        {sinCodigo && <p role="alert" className="mensaje mensaje-aviso">{sinCodigo}</p>}
        {busca.trim().length >= 2 && (
          <div className="cja-hallados" data-socios-hallados>
            {c.encontrados.map((s) => (
              <button key={s.socio_id} type="button" onClick={() => elegir(s)} className="cja-fila d2-toque">
                <PuntoEstado color={s.color} /><b>{s.nombre}</b><span>{s.texto}</span>
              </button>
            ))}
            {c.errorBusqueda && <p role="alert" className="mensaje mensaje-error">{c.errorBusqueda}</p>}
            {!c.errorBusqueda && c.encontrados.length === 0 && productos.length === 0 && (
              <p className="cja-mu">No está.<LinkPanel href={urlDarDeAlta(busca)} className="underline"> Darlo de alta y volver.</LinkPanel></p>
            )}
          </div>
        )}

        {(precios.cuota || precios.pases.length > 0 || precios.packs.length > 0 || precios.matricula || Number(precios.deuda ?? 0) > 0) && (
          <>
            <p className="cja-grupo">Cuotas y pases</p>
            <div className="cja-gb">
              {precios.cuota && coincide(precios.cuota.plan) && <BotonGrande dato="cuota" nombre={`Cuota ${precios.cuota.plan}`} precio={precioDe("cuota", precios.cuota.precios)} nota={precios.cuota.duracion_meses === 1 ? "mes" : `${precios.cuota.duracion_meses} meses`}
                elegido={elegido("cuota")} onClick={() => c.agregar({ tipo: "cuota", nombre: `Cuota ${precios.cuota!.plan}`, precios: precios.cuota!.precios })} />}
              {Number(precios.deuda ?? 0) > 0 && <BotonGrande dato="deuda" nombre="Lo que debe a cuenta" precio={Number(precios.deuda)} elegido={elegido("deuda")}
                onClick={() => { if (!elegido("deuda")) c.agregar({ tipo: "deuda", nombre: "Pago de deuda a cuenta", precio_fijo: Number(precios.deuda) }); }} />}
              {precios.matricula && <BotonGrande dato="matricula" nombre={`Matrícula ${precios.matricula.plan}`} precio={Number(precios.matricula.monto)} elegido={elegido("matricula")}
                onClick={() => { if (!elegido("matricula")) c.agregar({ tipo: "matricula", nombre: `Matrícula ${precios.matricula!.plan}`, precio_fijo: Number(precios.matricula!.monto) }); }} />}
              {planes.map((p) => acomodable(planes.map((x) => x.plan_id), p.plan_id, <BotonGrande key={p.plan_id} dato={p.tipo} nombre={p.nombre} precio={precioDe(p.tipo, p.precios)} nota={p.tipo === "pase" ? "hoy" : undefined} apagado={sinSocio} elegido={elegido(p.tipo, p.plan_id)}
                onClick={() => c.agregar({ tipo: p.tipo, nombre: p.nombre, plan_id: p.plan_id, precios: p.precios })} />))}
            </div>
          </>
        )}

        <p className="cja-grupo">Productos</p>
        <div className="cja-gb">
          {productos.map((p) => {
            const n = c.notaStock(p.producto_id);
            return acomodable(productos.map((x) => x.producto_id), p.producto_id, <BotonGrande key={p.producto_id} dato="producto" nombre={p.nombre} precio={p.precio} foto={urlFotoProducto(p.foto_path)} nota={n ? `${n.poco ? "queda poco · " : ""}${n.texto.toLowerCase()}` : undefined} apagado={n?.sinStock ? "Sin stock" : undefined}
              elegido={elegido("producto", p.producto_id)} onClick={() => c.agregar({ tipo: "producto", nombre: p.nombre, producto_id: p.producto_id, precio_fijo: p.precio })} />, true);
          })}
          <button type="button" className="cja-bt cja-otro d2-toque" onClick={() => c.setOtro({ descripcion: "", monto: "" })}><Icono nombre="mas" /> Otro monto</button>
        </div>
        {c.otro && (
          <form className="cja-form" onSubmit={(e) => {
            e.preventDefault();
            const o = c.otro!;
            if (!o.descripcion.trim()) { c.setErrorOtro("Escribí qué es (por ejemplo: candado)"); return; }
            if (!(leerMonto(o.monto) >= 0)) { c.setErrorOtro("No entiendo el precio: escribilo como 84.500 o 84500,50"); return; }
            c.setErrorOtro(null);
            c.agregar({ tipo: "otro", nombre: o.descripcion.trim(), precio_fijo: leerMonto(o.monto) }); c.setOtro(null);
          }}>
            <input autoFocus className="campo" placeholder="Qué es (ej: candado)" value={c.otro.descripcion} onChange={(e) => { c.setErrorOtro(null); c.setOtro({ ...c.otro!, descripcion: e.target.value }); }} />
            <input className="campo" inputMode="decimal" placeholder="Precio" value={c.otro.monto} onChange={(e) => { c.setErrorOtro(null); c.setOtro({ ...c.otro!, monto: e.target.value }); }} />
            <button type="submit" className="d2-pildora d2-p d2-toque">Agregar</button>
            {c.errorOtro && <p role="alert" className="mensaje mensaje-error">{c.errorOtro}</p>}
          </form>
        )}
        <p className="cja-mu">Tocá para sumar al cobro · F4 cobra · Esc vacía</p>
        {puedeAnular && <button type="button" className="boton-texto" data-ordenar-botones aria-pressed={ordenando} onClick={() => setOrdenando(!ordenando)}>{ordenando ? "Listo" : "Ordenar los botones"}</button>}
        {errorOrden && <p role="alert" className="mensaje mensaje-error">{errorOrden}</p>}
      </div>

      <aside className="cja-tk" data-carrito id="carrito">
        {venta ? (
          <div aria-live="polite" data-cobrado>
            <p className="cja-hecho">Cobrado {formatearPesos(venta.total)}{socio ? ` a ${nombreCorto}` : ""}</p>
            {socio && venta.veredicto && <div className="mt-3"><PildoraEstado color={venta.veredicto.color}>{socio.nombre}: {venta.veredicto.texto}</PildoraEstado></div>}
            {c.usoCupon && <p className="cja-mu mt-2" data-uso-cupon>{c.usoCupon}</p>}
            {socio ? <MandarComprobante ventaId={venta.venta_id} /> : <VerRecibo ventaId={venta.venta_id} />}
            <DeshacerVenta ventaId={venta.venta_id} puedeAnular={puedeAnular} socioId={socio?.socio_id ?? null} />
            <div className="flex flex-wrap gap-2 mt-6">
              {desdeEntrada && socio && <LinkPanel href={`/panel/entrada?socio=${socio.socio_id}`} className="d2-pildora d2-p d2-toque">Volver a la entrada con {nombreCorto}</LinkPanel>}
              <button type="button" className="d2-pildora d2-p d2-toque" onClick={() => { c.setVenta(null); c.setSocio(null); c.setBuscando(true); }}>Nueva venta</button>
              {socio && <LinkPanel href={`/panel/socios/${socio.socio_id}`} className="d2-pildora d2-toque">Ver ficha</LinkPanel>}
            </div>
          </div>
        ) : (
          <>
            <div className="d2-tt"><h2>Cobro</h2>{lineas.length > 0 && <button type="button" className="boton-texto" onClick={vaciar}>Vaciar</button>}</div>
            {socio && (
              <div className="cja-soc" data-socio-cobro>
                <PuntoEstado color={socio.color} grande />
                <div><b>{socio.nombre}</b><small>{socio.texto}</small></div>
                <button type="button" className="d2-pildora d2-toque" aria-label="Quitar al socio" onClick={() => c.elegirSocio(null)}><Icono nombre="cerrar" /></button>
              </div>
            )}
            {socio && !precios.cuota && <p className="cja-mu">Sin membresía activa: asignale un plan desde su ficha para cobrarle la cuota.</p>}

            <div className="cja-lineas">
              {lineas.length === 0 && <p className="cja-mu">Tocá lo que se lleva.</p>}
              {lineas.map((l) => {
                const p = precioUnitario(l, medioPrecio);
                const conv = descuentoConvenio(l, medioPrecio, precios.convenio);
                const fija = l.tipo === "recargo" || l.tipo === "servicio";
                return (
                  <div key={l.clave} className="cja-it">
                    <span>{l.nombre}
                      {conv > 0 && <small data-convenio>Convenio {precios.convenio!.nombre} −{formatearPesos(conv)}</small>}
                      {l.descuento == null
                        ? <button type="button" className="cja-desc" onClick={() => c.cambiar(l.clave, { descuento: 0 })}>Descuento</button>
                        : <button type="button" className="cja-desc" onClick={() => c.cambiar(l.clave, { descuento: undefined, descuento_texto: undefined, descuento_motivo: undefined })}>Sin descuento</button>}
                    </span>
                    <span className="cja-q">
                      <button type="button" aria-label="Uno menos" disabled={fija} onClick={() => (l.cantidad > 1 ? c.cambiar(l.clave, { cantidad: l.cantidad - 1 }) : c.quitar(l.clave))}>−</button>
                      <b>{l.cantidad}</b>
                      <button type="button" aria-label="Uno más" disabled={fija || l.tipo === "matricula" || l.tipo === "deuda" || l.cantidad >= c.topeStock(l)} onClick={() => c.cambiar(l.clave, { cantidad: Math.min(l.cantidad + 1, l.tipo === "cuota" ? 12 : 50) })}>+</button>
                    </span>
                    <b className="cja-m">{p == null ? "—" : formatearPesos(p * l.cantidad - (l.descuento ?? 0) - conv)}</b>
                    {errorDescuento(l, medioPrecio) && <p role="alert" className="mensaje mensaje-error cja-ancho" data-descuento-mal>{errorDescuento(l, medioPrecio)}</p>}
                    {l.descuento != null && (
                      <div className="cja-form cja-ancho">
                        <input className="campo" inputMode="decimal" placeholder="$" aria-label="Monto del descuento" value={l.descuento_texto ?? (l.descuento || "")}
                          onChange={(e) => c.cambiar(l.clave, { descuento_texto: e.target.value, descuento: c.monto(e.target.value) })} />
                        <MotivoDescuento valor={l.descuento_motivo ?? ""} onChange={(m) => c.cambiar(l.clave, { descuento_motivo: m })} />
                      </div>
                    )}
                  </div>
                );
              })}
              {precios.tope_descuento != null && lineas.some((l) => l.descuento != null) && <p className="cja-mu">Tu descuento máximo es {precios.tope_descuento}%.</p>}
              {lineas.length > 0 && (
                <div className="cja-form" data-cupon>
                  <input className="campo uppercase" value={c.codigoCupon} onChange={(e) => c.setCodigoCupon(e.target.value.replace(/\s/g, ""))} placeholder="Cupón" aria-label="Código de cupón" maxLength={20} />
                  <button type="button" className="d2-pildora d2-toque" disabled={ocupado || c.codigoCupon.length < 3} onClick={c.aplicar}>Aplicar</button>
                  {c.msjCupon.ok && <p className="cja-mu cja-ancho">{c.msjCupon.ok}</p>}
                  {c.msjCupon.error && <p role="alert" className="mensaje mensaje-error cja-ancho">{c.msjCupon.error}</p>}
                </div>
              )}
            </div>

            {!mixto ? (
              <div className="cja-med" role="group" aria-label="Medio de pago">
                {c.medios.map((m) => (
                  <button key={m.medio} type="button" className="d2-toque" aria-pressed={medioOk === m.medio} onClick={() => c.setMedio(m.medio)}>
                    <Icono nombre={ICONO_MEDIO[m.medio]} sistema />{m.texto}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {c.partes.map((p, i) => (
                  <div key={i} className="cja-form">
                    <select className="campo" aria-label={`Medio ${i + 1}`} value={p.medio} onChange={(e) => c.setPartes(c.partes.map((x, j) => (j === i ? { ...x, medio: e.target.value as Medio } : x)))}>
                      {c.medios.map((m) => <option key={m.medio} value={m.medio}>{m.texto}</option>)}
                    </select>
                    <input className="campo" inputMode="decimal" placeholder="$" aria-label={`Monto ${i + 1}`} value={p.monto} onChange={(e) => c.setPartes(c.partes.map((x, j) => (j === i ? { ...x, monto: e.target.value } : x)))} />
                  </div>
                ))}
                {total != null && c.sumaMixto !== total && <p className="mensaje mensaje-aviso">{total - c.sumaMixto > 0 ? `Faltan ${formatearPesos(total - c.sumaMixto)}` : `Sobran ${formatearPesos(c.sumaMixto - total)}`}</p>}
                <p className="cja-mu">Con dos medios rige el precio de lista.</p>
              </div>
            )}
            {c.medios.length >= 2 && <button type="button" className="boton-texto" onClick={() => c.setMixto(!mixto)}>{mixto ? "Un solo medio" : "Paga con dos medios"}</button>}
            {/* Pagos parciales: una parte ahora y el resto a cuenta (queda como saldo pendiente). Solo si el gimnasio fía y hay socio. */}
            {precios.fiado && c.medios.some((m) => m.medio === "cuenta_corriente") && !!total && (
              <button type="button" className="boton-texto" data-cobrar-una-parte
                onClick={() => { c.setMixto(true); c.setPartes([{ medio: "efectivo", monto: "" }, { medio: "cuenta_corriente", monto: "" }]); }}>Paga una parte</button>
            )}
            {c.sinMedios && <p className="mensaje mensaje-aviso">No hay medios de pago prendidos para cobrar acá. El dueño los elige en Configuración → Cobros.</p>}
            {precios.fiado && (medioOk === "cuenta_corriente" || mixto) && <p className="cja-mu" data-fiado>Se le puede fiar hasta {formatearPesos(precios.fiado.disponible)} más (tope {formatearPesos(precios.fiado.tope)}).</p>}

            {medioOk === "efectivo" && !mixto && !!total && (
              <div className="cja-dio" data-vuelto>
                <span className="cja-mu">Te dio</span>
                <button type="button" aria-pressed={dio === total} onClick={() => setDio(total)}>Justo</button>
                {billetesRapidos(total).map((b) => <button key={b} type="button" aria-pressed={dio === b} onClick={() => setDio(b)}>{formatearPesos(b)}</button>)}
                {cambio && <b>{cambio.falta ? `Faltan ${formatearPesos(cambio.falta)}` : `Vuelto ${formatearPesos(cambio.vuelto)}`}</b>}
              </div>
            )}
            <div className="cja-tot"><span>TOTAL</span><b data-total-caja>{total == null ? "—" : formatearPesos(total)}</b></div>
            {c.faltaCaja && (c.cajaInfo
              ? <AbrirTurnoCobrar caja={c.cajaInfo} alAbrir={(id) => { c.setTurnoId(id); c.setCajaInfo(null); c.setError(null); }} />
              : <p className="mensaje mensaje-aviso">Para cobrar en efectivo hace falta tu turno de caja abierto. Mirando cómo abrirlo…</p>)}
            {doble && hayCuota && <AvisoDobleCobro estado={doble} alCambiar={c.setDoble} alCancelar={() => c.setDoble(null)} />}
            {c.error && <p role="alert" className="mensaje mensaje-error">{c.error}</p>}
            <button type="button" className="cja-cob d2-toque" data-cobrar onClick={c.confirmar} disabled={noSePuede}>
              {ocupado ? "Cobrando…" : <>Cobrar{total ? ` ${formatearPesos(total)}` : ""} <kbd>F4</kbd></>}
            </button>
          </>
        )}
      </aside>
    </div>
  );
}
