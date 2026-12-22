import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Encabezado } from "@/components/panel/Marco";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { Pestanas } from "@/components/ui/Pestanas";
import { formatearPesos } from "@/lib/formato";
import { intentar } from "@/lib/panel/intentar";
import { llavePrendida } from "@/lib/panel/llaves";
import { contextoPanel, exigirRol, lectura, rpcLote } from "@/lib/panel/servidor";
import { Cantina2 } from "./Cantina2";
import Link from "next/link";
import { disenoDos } from "@/lib/panel/diseno2";
import { Icono } from "@/components/ui/Icono";
import { NumerosD2, PedidoD2, TarjetasD2 } from "./CantinaD2";
import { MenuLista } from "@/components/d2/MenuLista";
import "@/components/d2/d2.css";
import type { Combo, ProductoC2 } from "./acciones-2";
import { urlFotoProducto } from "@/lib/url-producto";
import { ConteoStock, FormLlegada, FormMerma, ImportarPrecios, PedidoPorWhatsApp, Proveedores, type Pedido, type Prod, type Proveedor } from "./Formularios";

export const metadata: Metadata = { title: "Cantina" };

const PESTANAS = [
  { clave: "productos", texto: "Productos", emoji: "carrito" }, { clave: "reponer", texto: "Reponer", emoji: "caja" },
  { clave: "mermas", texto: "Mermas", emoji: "alerta" }, { clave: "ventas", texto: "Ventas", emoji: "tendencia" },
  { clave: "proveedores", texto: "Proveedores", emoji: "persona" }, { clave: "precios", texto: "Precios", emoji: "plata" },
  { clave: "conteo", texto: "Conteo", emoji: "lista" },
] as const;
type Pest = (typeof PESTANAS)[number]["clave"] | "combos";
const DIAS = [7, 30, 90] as const;
const suma = (d: string, n: number) => new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)) + n)).toISOString().slice(0, 10);

type Fila = Prod & { unidades: number; vendido: number; ganado: number | null; margen: number | null; plata_en_stock: number | null; mermas: number; perdido_en_mermas: number; sin_movimiento: boolean };
type Resumen = { productos: Fila[]; totales: { vendido: number; ganado: number; plata_en_stock: number; perdido_en_mermas: number } };

/** Etapa 4 (llave cantina): productos con su ganancia y stock, reponer, mermas, ventas, proveedores, lista de precios y conteo. */
export default async function Cantina({ searchParams }: { searchParams: Promise<{ pestana?: string; dias?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado"]);
    if (!(await llavePrendida("cantina"))) notFound();
    const c2 = await llavePrendida("cantina_2");
    const pestanas = c2 ? [...PESTANAS, { clave: "combos" as const, texto: "Combos y vencimientos", emoji: "etiqueta" }] : [...PESTANAS];
    const pest: Pest = pestanas.some((p) => p.clave === sp.pestana) ? (sp.pestana as Pest) : "productos";
    const d2 = await disenoDos();
    // Diseño 2: «Vendiste esta semana» son 7 días; las demás pestañas siguen con su período de siempre.
    const dias = DIAS.find((d) => String(d) === sp.dias) ?? (d2 && pest === "productos" ? 7 : 30);
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria }).format(new Date());
    const g = panel.gimnasio.id;
    // Un solo viaje. Sin permiso la base responde con error y se ve (nunca una lista vacía).
    const [res, provs, pedido] = await rpcLote(
      lectura<Resumen>("cantina_resumen", { p_gimnasio_id: g, p_desde: suma(hoy, -(dias - 1)), p_hasta: hoy }),
      lectura<Proveedor[]>("lista_proveedores_cantina", { p_gimnasio_id: g }),
      lectura<Pedido[]>("pedido_sugerido_cantina", { p_gimnasio_id: g }),
    );
    const prods = res.productos;
    const [c2prods, c2combos] = c2 ? await rpcLote(lectura<ProductoC2[]>("productos_cantina_2", { p_gimnasio_id: g }), lectura<Combo[]>("combos_gimnasio", { p_gimnasio_id: g })) : [[] as ProductoC2[], [] as Combo[]];
    const extra = new Map(c2prods.map((x) => [x.producto_id, x]));
    const codigos = Object.fromEntries(c2prods.filter((x) => x.codigo_barras).map((x) => [x.codigo_barras as string, x.producto_id]));
    const conStock = prods.filter((p) => p.stock !== null);
    const cuerpo = (
      <>
        {pest === "productos" && (prods.length === 0 ? (
          <div className="tarjeta p-6 space-y-3" data-cantina-vacia><p className="texto-suave">Todavía no cargaste productos.</p>
            <LinkPanel href="/panel/planes" className="boton boton-principal min-h-13">Cargar mi primer producto</LinkPanel></div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-cantina-productos>
            {prods.map((p) => (
              <li key={p.producto_id} className="tarjeta p-4 space-y-3" data-producto={p.producto_id}>
                {c2 && extra.get(p.producto_id)?.foto_path && /* eslint-disable-next-line @next/next/no-img-element */ <img src={urlFotoProducto(extra.get(p.producto_id)?.foto_path) ?? ""} alt="" className="h-28 w-full rounded-[var(--radio)] object-cover" data-producto-foto />}
                {c2 && extra.get(p.producto_id)?.categoria && <span className="pildora" data-producto-categoria>{extra.get(p.producto_id)?.categoria}</span>}
                <div className="flex items-start justify-between gap-2"><h2 className="titulo text-xl">{p.nombre}</h2><span className="numero text-xl">{formatearPesos(p.precio)}</span></div>
                <dl className="grid grid-cols-3 gap-2 text-sm">
                  <div><dt className="texto-suave">Ganancia</dt><dd className="numero">{p.costo == null ? "—" : formatearPesos(Number(p.precio) - Number(p.costo))}</dd></div>
                  <div><dt className="texto-suave">Margen</dt><dd className="numero">{p.margen == null ? "—" : `${p.margen}%`}</dd></div>
                  <div><dt className="texto-suave">Stock</dt><dd className="numero">{p.stock ?? "—"}</dd></div>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <LinkPanel href="/panel/vender" className="boton boton-chico min-h-11">Vender</LinkPanel>
                  <LinkPanel href="/panel/cantina?pestana=reponer" className="boton boton-chico min-h-11">Cargar mercadería</LinkPanel>
                  <LinkPanel href="/panel/planes" className="boton boton-chico min-h-11">Editar</LinkPanel>
                </div>
              </li>))}
          </ul>
        ))}

        {pest === "reponer" && (
          <div className="space-y-8">
            {pedido.length === 0
              ? <div className="tarjeta p-6" data-pedido-vacio><p className="texto-suave">Nada bajó del mínimo. Cuando algo baje, el pedido se arma solo acá.</p></div>
              : <PedidoPorWhatsApp pedido={pedido} proveedores={provs} gimnasio={panel.gimnasio.nombre} />}
            {conStock.length > 0 && <FormLlegada productos={conStock} proveedores={provs} />}
          </div>
        )}

        {pest === "mermas" && (conStock.length === 0
          ? <div className="tarjeta p-6"><p className="texto-suave">Ningún producto lleva stock todavía: prendelo en Editar para registrar mermas.</p></div>
          : <FormMerma productos={conStock} perdido={Number(res.totales.perdido_en_mermas)} dias={dias} />)}

        {pest === "ventas" && (
          <div className="space-y-6" data-cantina-ventas>
            <nav className="flex flex-wrap gap-2" aria-label="Período">{DIAS.map((d) => <LinkPanel key={d} href={`/panel/cantina?pestana=ventas&dias=${d}`} className={`pestana ${d === dias ? "pestana-activa" : ""}`}>{d} días</LinkPanel>)}</nav>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {([["Vendido", res.totales.vendido], ["Ganado", res.totales.ganado], ["Plata en stock", res.totales.plata_en_stock], ["Perdido en mermas", res.totales.perdido_en_mermas]] as const).map(([t, v]) => (
                <div key={t} className="tarjeta p-4"><dt className="texto-suave">{t}</dt><dd className="numero text-2xl">{formatearPesos(Number(v))}</dd></div>))}
            </dl>
            <section className="tarjeta p-4"><h2 className="titulo text-xl mb-3">Lo más vendido y su margen</h2>
              {prods.filter((p) => p.unidades > 0).length === 0 ? <p className="texto-suave">No hubo ventas de productos en estos {dias} días.</p> : (
                <ul className="divide-y divide-[var(--borde)]">{prods.filter((p) => p.unidades > 0).slice(0, 10).map((p) => (
                  <li key={p.producto_id} className="flex items-center justify-between gap-3 py-2"><span>{p.nombre} <span className="texto-suave">· {p.unidades} u.</span></span>
                    <span className="numero">{formatearPesos(p.vendido)}{p.margen != null && <span className="texto-suave"> · {p.margen}%</span>}</span></li>))}</ul>)}
            </section>
            {prods.some((p) => p.sin_movimiento) && (
              <section className="tarjeta p-4" data-sin-movimiento><h2 className="titulo text-xl mb-1">No se vende hace 30 días</h2>
                <p className="texto-suave mb-3">Tenés plata parada en estos productos.</p>
                <ul className="divide-y divide-[var(--borde)]">{prods.filter((p) => p.sin_movimiento).map((p) => (
                  <li key={p.producto_id} className="flex justify-between py-2"><span>{p.nombre}</span><span className="numero">{p.stock} u. · {p.plata_en_stock == null ? "sin costo" : formatearPesos(p.plata_en_stock)}</span></li>))}</ul></section>)}
          </div>
        )}

        {pest === "proveedores" && <Proveedores proveedores={provs} />}
        {pest === "precios" && <ImportarPrecios productos={prods.filter((p) => p.costo != null && Number(p.costo) > 0)} />}
        {pest === "conteo" && (conStock.length === 0
          ? <div className="tarjeta p-6"><p className="texto-suave">Ningún producto lleva stock todavía.</p></div>
          : <ConteoStock productos={conStock} codigos={codigos} camara={c2} />)}
        {pest === "combos" && c2 && <Cantina2 productos={c2prods} combos={c2combos} />}
      </>
    );
    if (d2) {
      const prin = [["productos", "Productos"], ["reponer", "Reponer"], ["ventas", "Ventas"], ["proveedores", "Proveedores"]] as const;
      const mas = pestanas.filter((x) => !prin.some(([k]) => k === x.clave));
      const en7 = (() => { const d = new Date(`${hoy}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); })();
      const vencen = c2 ? c2prods.filter((x) => x.vence_en && x.vence_en <= en7).length : null;
      const masVendidos = [...prods].filter((x) => x.unidades > 0).sort((a, b) => b.unidades - a.unidades).slice(0, 3);
      return (
        <div className="d2 d2-cantina" data-d2-pagina data-cantina data-cantina-d2>
          <header className="d2-cab">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <h1 className="d2-titulo">Cantina <Icono nombre="carrito" /></h1>
              <nav className="d2-tabsc" aria-label="Partes de la cantina" data-pestanas-cantina>
                {prin.map(([k, t]) => <Link key={k} href={`/panel/cantina?pestana=${k}`} aria-current={pest === k ? "page" : undefined} data-pestana-cantina={k}>{t}</Link>)}
                <details className="d2-tabsc-mas" data-pestana-cantina="mas">
                  <summary aria-label="Más de la cantina">⋯</summary>
                  <div>{mas.map((x) => <Link key={x.clave} href={`/panel/cantina?pestana=${x.clave}`} aria-current={pest === x.clave ? "page" : undefined} data-pestana-cantina={x.clave}>{x.texto}</Link>)}</div>
                </details>
              </nav>
            </div>
            <div className="d2-der">
              <Link href="/panel/cantina?pestana=precios" className="d2-pildora d2-g d2-toque"><Icono nombre="subir" /> Importar lista</Link>
              <Link href="/panel/cantina?pestana=reponer" className="d2-pildora d2-g d2-toque"><Icono nombre="caja" /> Llegó mercadería</Link>
              <Link href="/panel/planes" className="d2-pildora d2-p d2-toque" data-nuevo-producto><Icono nombre="mas" /> Producto</Link>
              <MenuLista tipo="productos" />
            </div>
          </header>
          {pest === "productos" ? (
            <>
              <NumerosD2 t={res.totales} unidades={prods.reduce((s, x) => s + Number(x.unidades), 0)} pedido={pedido.length} vencen={vencen} />
              {prods.length === 0 ? (
                <div className="tarjeta p-6 space-y-3" data-cantina-vacia><p className="texto-suave">Todavía no cargaste productos.</p>
                  <LinkPanel href="/panel/planes" className="boton boton-principal min-h-13">Cargar mi primer producto</LinkPanel></div>
              ) : (
                <div className="d2-cn-pos">
                  <TarjetasD2 prods={prods} pedido={pedido} extra={extra} hoy={hoy} tope={12} />
                  <PedidoD2 pedido={pedido} provs={provs} gimnasio={panel.gimnasio.nombre} masVendidos={masVendidos} />
                </div>
              )}
              {prods.length > 12 && <p className="d2-mu" data-cantina-mas>Se ven 12 de {prods.length} productos. El resto está en <Link href="/panel/cantina?pestana=reponer">Reponer</Link> y en <Link href="/panel/cantina?pestana=ventas">Ventas</Link>.</p>}
            </>
          ) : <div className="space-y-8">{cuerpo}</div>}
        </div>
      );
    }
    return (
      <div className="space-y-8" data-cantina>
        <Encabezado icono="carrito" titulo="Cantina" bajada="Lo que vendés, lo que ganás y lo que tenés que reponer." volver={{ href: "/panel/manejo", texto: "Manejo" }} />
        <Pestanas etiqueta="Partes de la cantina" activa={pest} pestanas={pestanas.map((p) => ({ ...p, href: `/panel/cantina?pestana=${p.clave}` }))} />
        {cuerpo}
      </div>
    );
  });
}
