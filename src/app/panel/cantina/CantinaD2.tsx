// Cantina con el diseño 2 (molde docs/base/diseno/cantina-referencia.html): cuatro números arriba, los productos en tarjetas y el pedido de mañana al costado.
// Cada dato sale de cantina_resumen, pedido_sugerido_cantina, lista_proveedores_cantina y productos_cantina_2: nada propio. Solo la pestaña Productos cambia.
import Link from "@/components/Enlace";
import { Icono } from "@/components/ui/Icono";
import { formatearPesos } from "@/lib/formato";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { urlFotoProducto } from "@/lib/url-producto";
import type { ProductoC2 } from "./acciones-2";
import type { Pedido, Prod, Proveedor } from "./Formularios";

type Fila = Prod & { unidades: number; vendido: number; ganado: number | null; margen: number | null; plata_en_stock: number | null };
type Totales = { vendido: number; ganado: number; plata_en_stock: number; perdido_en_mermas: number };

const dm = (f: string) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;

export function TarjetasD2({ prods, pedido, extra, hoy, tope }: { prods: Fila[]; pedido: Pedido[]; extra: Map<string, ProductoC2>; hoy: string; tope: number }) {
  const enPedido = new Set(pedido.map((p) => p.producto_id));
  const maxStock = Math.max(1, ...prods.map((p) => Number(p.stock ?? 0)));
  const en7 = (() => { const d = new Date(`${hoy}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); })();
  return (
    <ul className="d2-cn-grid" data-cantina-productos>
      {prods.slice(0, tope).map((p) => {
        const e = extra.get(p.producto_id);
        const vence = e?.vence_en && e.vence_en <= en7 ? e.vence_en : null;
        const bajo = enPedido.has(p.producto_id);
        const foto = urlFotoProducto(e?.foto_path);
        return (
          <li key={p.producto_id} className="d2-cn-card" data-producto={p.producto_id}>
            <div className="d2-cn-cab">
              {foto /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={foto} alt="" /> : <span className="d2-cn-ico" aria-hidden><Icono nombre="carrito" /></span>}
              <b>{p.nombre}</b>
              {bajo ? <span className="d2-etq" data-tn="rojo">Reponer</span> : vence ? <span className="d2-etq" data-tn="amarillo">Vence {dm(vence)}</span> : null}
            </div>
            <div className="d2-cn-precio"><b>{formatearPesos(p.precio)}</b>{p.costo != null && <span>ganás {formatearPesos(Number(p.precio) - Number(p.costo))}</span>}</div>
            {p.stock != null ? (
              <>
                <span className="d2-cl-barra d2-cn-barra" data-estado={bajo ? "lleno" : "hay"} aria-hidden><i style={{ width: `${Math.max(3, Math.round((100 * Number(p.stock)) / maxStock))}%` }} /></span>
                <div className="d2-cn-stock"><span>quedan <b data-tn={bajo ? "rojo" : "verde"}>{p.stock}</b></span><Link href="/panel/cantina?pestana=conteo" className="d2-mu">± ajustar</Link></div>
              </>
            ) : <p className="d2-mu d2-cn-stock">Sin stock cargado</p>}
            <div className="d2-cn-acc">
              <Link href="/panel/vender" className="d2-pildora d2-p d2-toque" data-vender><Icono nombre="carrito" /> Vender</Link>
              <Link href="/panel/cantina?pestana=reponer" className="d2-pildora d2-g d2-toque" aria-label={`Cargar mercadería de ${p.nombre}`}><Icono nombre="caja" /></Link>
              <Link href="/panel/planes" className="d2-pildora d2-g d2-toque" aria-label={`Editar ${p.nombre}`}><Icono nombre="lapiz" /></Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function NumerosD2({ t, unidades, pedido, vencen }: { t: Totales; unidades: number; pedido: number; vencen: number | null }) {
  const de100 = Number(t.vendido) > 0 ? Math.round((100 * Number(t.ganado)) / Number(t.vendido)) : null;
  return (
    <div className="d2-cn-nums" data-numeros-cantina>
      <section><h2><Icono nombre="carrito" /> Vendiste esta semana</h2><b data-tn="verde">{formatearPesos(Number(t.vendido))}</b><p>{unidades} {unidades === 1 ? "unidad" : "unidades"}</p></section>
      <section><h2><Icono nombre="plata" /> Ganaste</h2><b>{formatearPesos(Number(t.ganado))}</b><p>{de100 == null ? "Sin ventas todavía" : `${de100} de cada 100 que vendiste`}</p></section>
      <section><h2><Icono nombre="caja" /> Plata en stock</h2><b>{formatearPesos(Number(t.plata_en_stock))}</b><p>lo que pagaste por lo que hay</p></section>
      <section className={pedido > 0 ? "atencion" : ""} data-para-reponer={pedido}><h2><Icono nombre="alerta" /> Para reponer</h2><b data-tn={pedido > 0 ? "amarillo" : undefined}>{pedido}</b><p>{vencen != null && vencen > 0 ? `${vencen} vence pronto` : pedido > 0 ? "bajó del mínimo" : "nada bajó del mínimo"}</p></section>
    </div>
  );
}

export function PedidoD2({ pedido, provs, gimnasio, masVendidos }: { pedido: Pedido[]; provs: Proveedor[]; gimnasio: string; masVendidos: Fila[] }) {
  const prov = provs.find((p) => p.id === pedido.find((x) => x.proveedor_id)?.proveedor_id) ?? provs[0];
  const total = pedido.reduce((s, p) => s + (p.costo != null ? Number(p.costo) * p.faltan : 0), 0);
  const costosCompletos = pedido.every((p) => p.costo != null);
  const texto = `Hola${prov?.contacto ? ` ${prov.contacto}` : ""}, soy de ${gimnasio}. Necesito para reponer:\n${pedido.map((p) => `- ${p.faltan} x ${p.nombre}`).join("\n")}\n¿Me confirmás disponibilidad y precio? Gracias.`;
  const link = linkWhatsappSocio(prov?.telefono, texto);
  return (
    <aside className="d2-cn-lado" data-pedido-d2>
      <div className="d2-cl-lado-cab"><h2 className="d2-h2">Pedido para mañana</h2><span className="d2-mu">armado solo</span></div>
      {pedido.length === 0 ? <p className="d2-mu">Nada bajó del mínimo. Cuando algo baje, el pedido se arma solo acá.</p> : (
        <>
          <ul className="d2-cn-pedido">{pedido.slice(0, 6).map((p) => <li key={p.producto_id}><span>{p.nombre}</span><b>× {p.faltan}</b></li>)}</ul>
          {pedido.length > 6 && <p className="d2-mu">+ {pedido.length - 6} más en <Link href="/panel/cantina?pestana=reponer">Reponer</Link></p>}
          <p className="d2-ln">{prov ? <span>{prov.nombre}</span> : <span>Sin proveedor cargado</span>}{costosCompletos && total > 0 ? <b>{formatearPesos(total)}</b> : null}</p>
          {link
            ? <a href={link} target="_blank" rel="noopener noreferrer" className="d2-pildora d2-p d2-toque d2-cn-wa" data-pedido-wa><Icono nombre="celular" /> Mandar pedido por WhatsApp</a>
            : <Link href="/panel/cantina?pestana=proveedores" className="d2-pildora d2-g d2-toque">{prov ? `${prov.nombre} no tiene WhatsApp: cargalo` : "Cargá un proveedor con su WhatsApp"}</Link>}
        </>
      )}
      {masVendidos.length > 0 && (
        <div className="d2-cn-top" data-mas-vendido><h3 className="d2-cl-sec">Lo más vendido</h3>
          <p>{masVendidos.map((p, i) => <span key={p.producto_id}>{i + 1}. {p.nombre} · {p.unidades}</span>)}</p></div>
      )}
    </aside>
  );
}
