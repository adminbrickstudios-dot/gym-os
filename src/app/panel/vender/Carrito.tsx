"use client";
import { urlDarDeAlta } from "@/lib/panel/alta-url";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { PildoraEstado, PuntoEstado } from "@/components/panel/Estado";
import { formatearPesos, leerMonto } from "@/lib/formato";
import { AbrirTurnoCobrar } from "@/components/panel/cobrar/AbrirTurnoCobrar";
import { descuentoConvenio, errorDescuento, precioUnitario, type Medio, type PreciosVenta } from "./tipos";
import { DeshacerVenta, MandarComprobante, VerRecibo } from "./compartido";
import { Tilde } from "@/components/ui/Tilde";
import { MotivoDescuento } from "@/components/panel/cobrar/MotivoDescuento";
import { BotonCobrar } from "@/components/panel/cobrar/BotonCobrar";
import { AvisoDobleCobro, motivoDobleValido } from "@/components/panel/cobrar/AvisoDobleCobro";
import { urlFotoProducto } from "@/lib/url-producto";
import { Icono } from "@/components/ui/Icono";
import { useCarrito, type Socio } from "./useCarrito";


// Declarado afuera del componente: adentro, cada toque lo volvía a montar y la grilla perdía el foco.
const Boton = ({ onClick, icono, titulo, precio, deshabilitado, nota, foto }: {
  onClick: () => void; icono: string; titulo: string; precio: number | null; deshabilitado?: string;
  nota?: { texto: string; alerta: boolean; poco?: boolean; sinStock?: boolean }; foto?: string | null;
}) => (
  <button type="button" onClick={onClick} disabled={!!deshabilitado || precio == null || !!nota?.sinStock} title={deshabilitado ?? (nota?.sinStock ? "Sin stock" : undefined)}
    className="boton !flex-col !items-start !justify-between !p-4 min-h-[104px] text-left">
    <span className="flex items-center gap-2">
      {foto
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={foto} alt="" className="size-10 rounded-lg object-cover flex-none" data-foto />
        : <span aria-hidden className="text-xl"><Icono nombre={icono} /></span>}
      <span>{titulo}</span>
    </span>
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className="numero text-xl texto-suave">{precio == null ? "Sin precio" : formatearPesos(precio)}</span>
      {nota && <span className={`text-sm ${nota.alerta ? "text-[var(--rojo)]" : "texto-tenue"}`} data-quedan>{nota.texto}</span>}
      {nota?.poco && <span className="pildora pildora-amarillo text-xs" data-queda-poco>Queda poco</span>}
    </span>
  </button>
);

export function Carrito({ sedeId, turnoId: turnoInicial, socioInicial, preciosIniciales, conCuota = false, desdeEntrada = false, puedeAnular = false, stockInicial = {}, sinProductos = false }: {
  sedeId: string; turnoId: string | null; socioInicial: Socio | null; preciosIniciales: PreciosVenta; conCuota?: boolean; desdeEntrada?: boolean;
  /** Dueño y encargado anulan; la recepción pide (VEN-6). */
  puedeAnular?: boolean;
  /** EQU-1: la recepción no vende productos si el dueño lo apagó. */
  sinProductos?: boolean;
  stockInicial?: Record<string, { stock: number; minimo: number | null; negativo?: boolean }>;
}) {
  const { socio, setSocio, setTurnoId, cajaInfo, setCajaInfo, precios, codigoCupon, setCodigoCupon, msjCupon, usoCupon, carritoVisible, lineas, medios, setMedio, mixto, setMixto, partes, setPartes, buscando, setBuscando, texto, setTexto, encontrados, errorBusqueda, otro, setOtro, error, setError, errorOtro, setErrorOtro, venta, setVenta, doble, setDoble, ocupado, elegirSocio, agregar, cambiar, quitar, medioOk, medioPrecio, sinMedios, total, monto, sumaMixto, faltaCaja, confirmar, aplicar, topeStock, notaStock } = useCarrito({ sedeId, turnoId: turnoInicial, socioInicial, preciosIniciales, conCuota, stockInicial });

  if (venta) {
    return (
      <section className="tarjeta p-6 sm:p-10 max-w-xl" aria-live="polite">
        <p className="text-5xl flex justify-center" aria-hidden><Tilde tamano={64} /></p>
        <p className="titular text-5xl mt-4">Cobrado {formatearPesos(venta.total)}{socio ? ` a ${socio.nombre.split(" ")[0]}` : ""}</p>
        {socio && venta.veredicto && <div className="mt-5"><PildoraEstado color={venta.veredicto.color}>{socio.nombre}: {venta.veredicto.texto}</PildoraEstado></div>}
        {usoCupon && <p className="mt-3 texto-suave" data-uso-cupon>{usoCupon}</p>}
        {socio ? <MandarComprobante ventaId={venta.venta_id} /> : <VerRecibo ventaId={venta.venta_id} />}
        <DeshacerVenta ventaId={venta.venta_id} puedeAnular={puedeAnular} socioId={socio?.socio_id ?? null} />
        <div className="flex flex-wrap gap-2 mt-8">
          {/* Vino de la Entrada (ENT-9): vuelve con el socio y su veredicto nuevo, para anotarlo. */}
          {desdeEntrada && socio && <LinkPanel href={`/panel/entrada?socio=${socio.socio_id}`} className="boton boton-principal"><Icono nombre="puerta" /> Volver a la entrada con {socio.nombre.split(" ")[0]}</LinkPanel>}
          <button type="button" className={`boton ${desdeEntrada && socio ? "" : "boton-principal"}`} onClick={() => { setVenta(null); setSocio(null); setBuscando(true); }}><Icono nombre="carrito" /> Nueva venta</button>
          {socio && <LinkPanel href={`/panel/socios/${socio.socio_id}`} className="boton"><Icono nombre="persona" /> Ver ficha</LinkPanel>}
          {!(desdeEntrada && socio) && <LinkPanel href="/panel/entrada" className="boton"><Icono nombre="puerta" /> Ir a la entrada</LinkPanel>}
        </div>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8 items-start [&>*]:min-w-0">
      <div className="space-y-8">
        {/* ¿Para quién? */}
        <section>
          <h2 className="titulo text-2xl mb-3"><Icono nombre="persona" /> Para quién</h2>
          {socio && !buscando ? (
            <div className="tarjeta flex items-center gap-4 px-4 py-3">
              <PuntoEstado color={socio.color} grande />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-lg truncate">{socio.nombre}</span>
                <span className="block texto-suave truncate">{socio.texto}</span>
              </span>
              <button type="button" className="boton !min-h-11" onClick={() => setBuscando(true)}>Cambiar</button>
            </div>
          ) : (
            <div className="space-y-2">
              <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} className="campo !min-h-14 !text-lg" placeholder="Buscar socio (sin socio: solo productos)" aria-label="Buscar socio" />
              {encontrados.map((s) => (
                <button key={s.socio_id} type="button" onClick={() => elegirSocio(s)} className="fila gap-3">
                  <PuntoEstado color={s.color} />
                  <span className="font-semibold flex-1 truncate">{s.nombre}</span>
                  <span className="texto-tenue text-sm truncate">{s.texto}</span>
                </button>
              ))}
              {socio && <button type="button" className="boton" onClick={() => setBuscando(false)}>Seguir con {socio.nombre}</button>}
              {!socio && errorBusqueda && <p role="alert" className="pildora pildora-rojo whitespace-normal"><Icono nombre="alerta" /> {errorBusqueda}</p>}
              {!socio && !errorBusqueda && texto.trim().length >= 2 && encontrados.length === 0 && (
                <p className="texto-suave">No está.<LinkPanel href={urlDarDeAlta(texto)} className="underline"> Darlo de alta y volver.</LinkPanel></p>
              )}
            </div>
          )}
        </section>

        {/* Qué se vende */}
        <section>
          <h2 className="titulo text-2xl mb-3"><Icono nombre="carrito" /> Qué se lleva</h2>
          {/* VD-18 (D21): las cuotas y los pases se cobran en Cobrar; acá el mostrador es de productos. */}
          {socio && !buscando && (precios.cuota || precios.pases.length > 0 || precios.packs.length > 0) && (
            <div className="tarjeta p-4 mb-3 flex flex-wrap items-center gap-3" data-ir-cobrar>
              <p className="flex-1 min-w-48 texto-suave">La cuota, los pases y los packs de {socio.nombre.split(" ")[0]} se cobran en <strong>Cobrar</strong>, con todo lo que le toca.</p>
              <BotonCobrar socioId={socio.socio_id} origen="otro" cuota={!!precios.cuota} className="boton boton-principal"><Icono nombre="plata" /> Cobrar a {socio.nombre.split(" ")[0]}</BotonCobrar>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {precios.cuota && (
              <Boton icono="etiqueta" titulo={`Cuota ${precios.cuota.plan}`} precio={precioUnitario({ clave: "", tipo: "cuota", nombre: "", cantidad: 1, precios: precios.cuota.precios }, medioPrecio)}
                onClick={() => agregar({ tipo: "cuota", nombre: `Cuota ${precios.cuota!.plan}`, precios: precios.cuota!.precios })} />
            )}
            {precios.deuda != null && Number(precios.deuda) > 0 && !lineas.some((l) => l.tipo === "deuda") && (
              <Boton icono="tarjeta" titulo="Pagar lo que debe a cuenta" precio={Number(precios.deuda)}
                onClick={() => agregar({ tipo: "deuda", nombre: "Pago de deuda a cuenta", precio_fijo: Number(precios.deuda) })} />
            )}
            {precios.matricula && !lineas.some((l) => l.tipo === "matricula") && (
              <Boton icono="lista" titulo={`Matrícula ${precios.matricula.plan}`} precio={Number(precios.matricula.monto)}
                onClick={() => agregar({ tipo: "matricula", nombre: `Matrícula ${precios.matricula!.plan}`, precio_fijo: Number(precios.matricula!.monto) })} />
            )}
            {precios.pases.map((p) => (
              <Boton key={p.plan_id} icono="ticket" titulo={p.nombre} precio={precioUnitario({ clave: "", tipo: "pase", nombre: "", cantidad: 1, precios: p.precios }, medioPrecio)}
                deshabilitado={socio ? undefined : "Elegí un socio primero"} onClick={() => agregar({ tipo: "pase", nombre: p.nombre, plan_id: p.plan_id, precios: p.precios })} />
            ))}
            {precios.packs.map((p) => (
              <Boton key={p.plan_id} icono="ticket" titulo={p.nombre} precio={precioUnitario({ clave: "", tipo: "pack", nombre: "", cantidad: 1, precios: p.precios }, medioPrecio)}
                deshabilitado={socio ? undefined : "Elegí un socio primero"} onClick={() => agregar({ tipo: "pack", nombre: p.nombre, plan_id: p.plan_id, precios: p.precios })} />
            ))}
            {!sinProductos && precios.productos.map((p) => (
              <Boton key={p.producto_id} icono="caja" titulo={p.nombre} precio={p.precio} nota={notaStock(p.producto_id)} foto={urlFotoProducto(p.foto_path)}
                onClick={() => agregar({ tipo: "producto", nombre: p.nombre, producto_id: p.producto_id, precio_fijo: p.precio })} />
            ))}
            <button type="button" className="boton !flex-col !items-start !justify-between !p-4 min-h-[104px]" onClick={() => setOtro({ descripcion: "", monto: "" })}>
              <span className="flex items-center gap-2"><span aria-hidden className="text-xl"><Icono nombre="lapiz" /></span>Otra cosa</span>
              <span className="texto-tenue text-sm">Con descripción y precio</span>
            </button>
          </div>
          {socio && !precios.cuota && <p className="texto-tenue mt-3">Sin membresía activa: asignale un plan desde su ficha para cobrarle la cuota.</p>}
          {otro && (
            <form className="tarjeta p-4 mt-3 flex flex-col sm:flex-row sm:flex-wrap gap-2" onSubmit={(e) => {
              e.preventDefault();
              if (!otro.descripcion.trim()) { setErrorOtro("Escribí qué es (por ejemplo: candado)"); return; }
              if (!(leerMonto(otro.monto) >= 0)) { setErrorOtro("No entiendo el precio: escribilo como 84.500 o 84500,50"); return; }
              setErrorOtro(null);
              agregar({ tipo: "otro", nombre: otro.descripcion.trim(), precio_fijo: leerMonto(otro.monto) }); setOtro(null);
            }}>
              <input autoFocus className="campo" placeholder="Qué es (ej: candado)" aria-invalid={errorOtro && !otro.descripcion.trim() ? true : undefined} value={otro.descripcion} onChange={(e) => { setErrorOtro(null); setOtro({ ...otro, descripcion: e.target.value }); }} />
              <input className="campo sm:max-w-40" inputMode="decimal" placeholder="Precio" aria-invalid={errorOtro && otro.descripcion.trim() ? true : undefined} value={otro.monto} onChange={(e) => { setErrorOtro(null); setOtro({ ...otro, monto: e.target.value }); }} />
              <button type="submit" className="boton">Agregar</button>
              {errorOtro && <p role="alert" className="w-full text-sm pildora pildora-rojo whitespace-normal"><Icono nombre="alerta" /> {errorOtro}</p>}
            </form>
          )}
        </section>
      </div>

      {/* El ticket */}
      {/* DIS-4: en el celular el carrito queda abajo de todo: una barra con el total lleva hasta él. */}
      {lineas.length > 0 && !carritoVisible && (
        <a href="#carrito" data-barra-carrito
          className="lg:hidden fixed inset-x-3 z-20 bottom-[calc(9.75rem+env(safe-area-inset-bottom))] boton !justify-between !border-[var(--acento)] [box-shadow:var(--sombra-flota)]">
          <span><Icono nombre="carrito" /> {lineas.reduce((n, l) => n + l.cantidad, 0)} · {total == null ? "—" : formatearPesos(total)}</span>
          <span>Cobrar ↓</span>
        </a>
      )}
      <aside id="carrito" data-carrito className="tarjeta p-5 sm:p-6 lg:sticky lg:top-6 scroll-mt-4">
        <h2 className="titulo text-2xl"><Icono nombre="recibo" /> Ticket</h2>
        {lineas.length === 0 ? <p className="texto-tenue mt-4">Tocá lo que se lleva.</p> : (
          <ul className="mt-4 divide-y divide-[var(--borde)]">
            {lineas.map((l) => {
              const p = precioUnitario(l, medioPrecio);
              return (
                <li key={l.clave} className="py-3">
                  <div className="flex items-start gap-2">
                    <span className="flex-1 font-semibold">{l.nombre}</span>
                    <span className="numero text-lg">{p == null ? "—" : formatearPesos(p * l.cantidad - (l.descuento ?? 0))}</span>
                  </div>
                  {descuentoConvenio(l, medioPrecio, precios.convenio) > 0 && (
                    <div className="flex items-start gap-2 mt-1 texto-suave" data-convenio>
                      <span className="flex-1"><Icono nombre="usuarios" /> Convenio {precios.convenio!.nombre}</span>
                      <span className="numero">−{formatearPesos(descuentoConvenio(l, medioPrecio, precios.convenio))}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <button type="button" aria-label="Uno menos" className="boton !min-h-12 !min-w-12 !px-3" disabled={l.tipo === "recargo" || l.tipo === "servicio"} title={l.tipo === "recargo" || l.tipo === "servicio" ? "Va con la cuota: si no lo cobrás, ponele un descuento" : undefined} onClick={() => (l.cantidad > 1 ? cambiar(l.clave, { cantidad: l.cantidad - 1 }) : quitar(l.clave))}><Icono nombre="menos" /></button>
                    <span className="numero text-lg w-6 text-center">{l.cantidad}</span>
                    <button type="button" aria-label="Uno más" className="boton !min-h-12 !min-w-12 !px-3" disabled={l.tipo === "matricula" || l.tipo === "recargo" || l.tipo === "servicio" || l.tipo === "deuda" || l.cantidad >= topeStock(l)}
                      title={l.cantidad >= topeStock(l) ? "No queda más stock" : undefined} onClick={() => cambiar(l.clave, { cantidad: Math.min(l.cantidad + 1, l.tipo === "cuota" ? 12 : 50) })}><Icono nombre="mas" /></button>
                    {l.descuento == null
                      ? <button type="button" className="boton-texto ml-auto" onClick={() => cambiar(l.clave, { descuento: 0 })}><Icono nombre="etiqueta" /> Descuento</button>
                      : <button type="button" className="boton-texto ml-auto" onClick={() => cambiar(l.clave, { descuento: undefined, descuento_texto: undefined, descuento_motivo: undefined })}>Sin descuento</button>}
                  </div>
                  {errorDescuento(l, medioPrecio) && <p className="text-sm pildora pildora-rojo mt-2 whitespace-normal" role="alert" data-descuento-mal>{errorDescuento(l, medioPrecio)}</p>}
                  {l.descuento != null && (
                    <div className="grid grid-cols-[110px_1fr] gap-2 mt-2">
                      <input className="campo" inputMode="decimal" placeholder="$" value={l.descuento_texto ?? (l.descuento || "")}
                        onChange={(e) => cambiar(l.clave, { descuento_texto: e.target.value, descuento: monto(e.target.value) })} aria-label="Monto del descuento" />
                      <MotivoDescuento valor={l.descuento_motivo ?? ""} onChange={(m) => cambiar(l.clave, { descuento_motivo: m })} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {lineas.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" data-cupon>
            <input className="campo !w-40 uppercase" value={codigoCupon} onChange={(e) => setCodigoCupon(e.target.value.replace(/\s/g, ""))} placeholder="Cupón" aria-label="Código de cupón" maxLength={20} />
            <button type="button" className="boton" disabled={ocupado || codigoCupon.length < 3} onClick={aplicar}><Icono nombre="etiqueta" /> Aplicar</button>
            {msjCupon.ok && <span className="text-sm" style={{ color: "var(--acento)" }}><Icono nombre="ok" /> {msjCupon.ok}</span>}
            {msjCupon.error && <span role="alert" className="text-sm pildora pildora-rojo whitespace-normal"><Icono nombre="alerta" /> {msjCupon.error}</span>}
          </div>
        )}
        {precios.tope_descuento != null && lineas.some((l) => l.descuento != null) && (
          <p className="text-sm texto-tenue mt-2">Tu descuento máximo es {precios.tope_descuento}%.</p>
        )}

        <div className="mt-6">
          <p className="etiqueta mb-2">¿Cómo paga?</p>
          {!mixto ? (
            <div className="grid grid-cols-2 gap-2">
              {medios.map((m) => (
                <button key={m.medio} type="button" aria-pressed={medioOk === m.medio} onClick={() => setMedio(m.medio)}
                  className={`boton !min-h-12 text-[15px] ${medioOk === m.medio ? "!border-[var(--acento)] !bg-[color-mix(in_oklab,var(--acento),var(--fondo)_82%)]" : ""}`}>{m.texto}</button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {partes.map((p, i) => (
                <div key={i} className="grid grid-cols-[1fr_120px] gap-2">
                  <select className="campo !min-h-12" value={p.medio} onChange={(e) => setPartes(partes.map((x, j) => (j === i ? { ...x, medio: e.target.value as Medio } : x)))}>
                    {medios.map((m) => <option key={m.medio} value={m.medio}>{m.texto}</option>)}
                  </select>
                  <input className="campo !min-h-12" inputMode="decimal" placeholder="$" value={p.monto} onChange={(e) => setPartes(partes.map((x, j) => (j === i ? { ...x, monto: e.target.value } : x)))} />
                </div>
              ))}
              {total != null && sumaMixto !== total && <p className="text-sm pildora pildora-amarillo">{total - sumaMixto > 0 ? `Faltan ${formatearPesos(total - sumaMixto)}` : `Sobran ${formatearPesos(sumaMixto - total)}`}</p>}
            </div>
          )}
          {medios.length >= 2 && <button type="button" className="boton-texto mt-2" onClick={() => setMixto(!mixto)}>{mixto ? "Un solo medio" : "Paga con dos medios"}</button>}
          {sinMedios && <p className="pildora pildora-amarillo !rounded-[var(--radio)] !px-4 !py-3">No hay medios de pago prendidos para cobrar acá. El dueño los elige en Configuración → Cobros.</p>}
          {mixto && <p className="text-sm texto-tenue">Con dos medios rige el precio de lista.</p>}
          {precios.fiado && (medioOk === "cuenta_corriente" || mixto) && (
            <p className="text-sm texto-suave mt-2" data-fiado>Se le puede fiar hasta {formatearPesos(precios.fiado.disponible)} más (tope {formatearPesos(precios.fiado.tope)}).</p>
          )}
        </div>

        <div className="flex items-baseline justify-between mt-6 pt-5 border-t border-[var(--borde)]">
          <span className="texto-suave text-lg">Total</span>
          <span className="numero text-5xl">{total == null ? "—" : formatearPesos(total)}</span>
        </div>
        {faltaCaja && (cajaInfo
          ? <div className="mt-4"><AbrirTurnoCobrar caja={cajaInfo} alAbrir={(id) => { setTurnoId(id); setCajaInfo(null); setError(null); }} /></div>
          : <p className="pildora pildora-amarillo mt-4 !rounded-[var(--radio)] !px-4 !py-3"><Icono nombre="plata" /> Para cobrar en efectivo hace falta tu turno de caja abierto. Mirando cómo abrirlo…</p>)}
        {doble && lineas.some((l) => l.tipo === "cuota") && <div className="mt-4"><AvisoDobleCobro estado={doble} alCambiar={setDoble} alCancelar={() => setDoble(null)} /></div>}
        {error && <p role="alert" className="pildora pildora-rojo mt-4 !rounded-[var(--radio)] !px-4 !py-3 w-full"><Icono nombre="alerta" /> {error}</p>}
        <button type="button" onClick={confirmar} disabled={ocupado || sinMedios || lineas.length === 0 || total == null || faltaCaja || (!!doble && lineas.some((l) => l.tipo === "cuota") && !motivoDobleValido(doble)) || (mixto && sumaMixto !== total)}
          className="boton boton-principal text-lg w-full mt-5">{ocupado ? "Cobrando…" : `Cobrar${total ? ` ${formatearPesos(total)}` : ""}`}</button>
      </aside>
    </div>
  );
}
