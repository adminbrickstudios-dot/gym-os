"use client";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { EscanerCamara } from "./EscanerCamara";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { formatearPesos, leerMonto } from "@/lib/formato";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { aplicarListaPrecios, contarStockProductos, deshacerListaPrecios, guardarProveedor, llegoMercaderia, registrarMerma } from "./acciones";

export type Prod = { producto_id: string; nombre: string; precio: number; costo: number | null; stock: number | null; margen: number | null };
export type Proveedor = { id: string; nombre: string; telefono: string | null; contacto: string | null; que_compro: string | null; dias_entrega: number | null; ultimo_pedido: string | null };
export type Pedido = { producto_id: string; nombre: string; stock: number; minimo: number; faltan: number; costo: number | null; proveedor_id: string | null };
type Msj = { tipo: "exito" | "error"; texto: string } | null;

const Campo = ({ t, children }: { t: string; children: ReactNode }) => <label className="grid gap-1"><span className="etiqueta">{t}</span>{children}</label>;
const BTN = "boton boton-principal min-h-13";
const INP = "campo min-h-13";

function useEnvio(luego?: () => void) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [msj, setMsj] = useState<Msj>(null);
  const enviar = (f: () => Promise<{ error?: string } & Record<string, unknown>>, ok: (r: Record<string, unknown>) => string) => empezar(async () => {
    const r = await f();
    if (r.error) { setMsj({ tipo: "error", texto: r.error }); return; }
    setMsj({ tipo: "exito", texto: ok(r) }); luego?.(); router.refresh();
  });
  return { ocupado, msj, setMsj, enviar };
}
const Aviso = ({ m }: { m: Msj }) => m ? <Mensaje tipo={m.tipo}>{m.texto}</Mensaje> : null;

export function FormLlegada({ productos, proveedores }: { productos: Prod[]; proveedores: Proveedor[] }) {
  const { ocupado, msj, enviar } = useEnvio();
  const alEnviar = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = e.currentTarget; const d = new FormData(f);
    enviar(() => llegoMercaderia(d), (r) => `Listo: quedan ${r.stock} y el costo promedio es ${formatearPesos(Number(r.costo))}.`); };
  return (
    <form onSubmit={alEnviar} className="tarjeta p-4 space-y-3" data-form-llegada>
      <h2 className="titulo text-xl">Llegó mercadería</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo t="Producto"><select name="producto" className={INP} required>{productos.map((p) => <option key={p.producto_id} value={p.producto_id}>{p.nombre} (hay {p.stock})</option>)}</select></Campo>
        <Campo t="Proveedor"><select name="proveedor" className={INP}><option value="">Sin proveedor</option>{proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select></Campo>
        <Campo t="Cuántas llegaron"><input name="cantidad" inputMode="numeric" className={INP} required /></Campo>
        <Campo t="Costo de cada una"><input name="costo" inputMode="decimal" className={INP} placeholder="1.250" required /></Campo>
      </div>
      <Aviso m={msj} />
      <button className={BTN} disabled={ocupado}>{ocupado ? "Guardando…" : "Cargar mercadería"}</button>
    </form>
  );
}

const CAUSAS = [["roto", "Roto"], ["vencido", "Vencido"], ["consumo_interno", "Consumo interno"]] as const;
export function FormMerma({ productos, perdido, dias }: { productos: Prod[]; perdido: number; dias: number }) {
  const { ocupado, msj, enviar } = useEnvio();
  const alEnviar = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = e.currentTarget; const d = new FormData(f);
    enviar(() => registrarMerma(d), () => { f.reset(); return "Merma anotada: el stock bajó."; }); };
  return (
    <form onSubmit={alEnviar} className="tarjeta p-4 space-y-3" data-form-merma>
      <h2 className="titulo text-xl">Anotar una merma</h2>
      <p className="texto-suave">En los últimos {dias} días perdiste {formatearPesos(perdido)} en mermas.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo t="Producto"><select name="producto" className={INP} required>{productos.map((p) => <option key={p.producto_id} value={p.producto_id}>{p.nombre} (hay {p.stock})</option>)}</select></Campo>
        <Campo t="Causa"><select name="causa" className={INP} required>{CAUSAS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Campo>
        <Campo t="Cuántas unidades"><input name="cantidad" inputMode="numeric" className={INP} required /></Campo>
        <Campo t="Motivo (opcional)"><input name="motivo" className={INP} maxLength={200} /></Campo>
      </div>
      <Aviso m={msj} />
      <button className={BTN} disabled={ocupado}>{ocupado ? "Guardando…" : "Anotar merma"}</button>
    </form>
  );
}

export function PedidoPorWhatsApp({ pedido, proveedores, gimnasio }: { pedido: Pedido[]; proveedores: Proveedor[]; gimnasio: string }) {
  const [prov, setProv] = useState(pedido.find((p) => p.proveedor_id)?.proveedor_id ?? proveedores[0]?.id ?? "");
  const elegido = proveedores.find((p) => p.id === prov);
  const texto = `Hola${elegido?.contacto ? ` ${elegido.contacto}` : ""}, soy de ${gimnasio}. Necesito para reponer:\n${pedido.map((p) => `- ${p.faltan} x ${p.nombre}`).join("\n")}\n¿Me confirmás disponibilidad y precio? Gracias.`;
  const link = linkWhatsappSocio(elegido?.telefono, texto);
  return (
    <section className="tarjeta p-4 space-y-3" data-pedido>
      <h2 className="titulo text-xl">Pedido armado</h2>
      <p className="texto-suave">Lo que bajó del mínimo, con lo que falta para tener el doble.</p>
      <ul className="divide-y divide-[var(--borde)]">{pedido.map((p) => <li key={p.producto_id} className="flex justify-between py-2"><span>{p.nombre} <span className="texto-suave">· hay {p.stock}, mínimo {p.minimo}</span></span><span className="numero">pedir {p.faltan}</span></li>)}</ul>
      {proveedores.length === 0 ? <Mensaje tipo="info">Cargá un proveedor con su WhatsApp para mandar el pedido.</Mensaje> : (
        <>
          <Campo t="Proveedor"><select className={INP} value={prov} onChange={(e) => setProv(e.target.value)}>{proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select></Campo>
          {link ? <a href={link} target="_blank" rel="noopener noreferrer" className={BTN} data-pedido-wa>Mandar pedido por WhatsApp</a>
                : <Mensaje tipo="aviso">{elegido?.nombre} no tiene un WhatsApp cargado. Agregalo en Proveedores.</Mensaje>}
        </>)}
    </section>
  );
}

export function Proveedores({ proveedores }: { proveedores: Proveedor[] }) {
  const [editando, setEditando] = useState<Proveedor | null>(null);
  const { ocupado, msj, enviar } = useEnvio(() => setEditando(null));
  const alEnviar = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = e.currentTarget; const d = new FormData(f);
    enviar(() => guardarProveedor(d), () => { f.reset(); return "Proveedor guardado."; }); };
  return (
    <div className="space-y-6" data-proveedores>
      {proveedores.length === 0
        ? <div className="tarjeta p-6" data-proveedores-vacio><p className="texto-suave">Todavía no cargaste proveedores. Con uno cargado, el pedido sale por WhatsApp.</p></div>
        : <ul className="grid gap-3 sm:grid-cols-2">{proveedores.map((p) => (
          <li key={p.id} className="tarjeta p-4 space-y-1"><h2 className="titulo text-xl">{p.nombre}</h2>
            <p className="texto-suave">{[p.contacto, p.telefono].filter(Boolean).join(" · ") || "Sin contacto"}</p>
            {p.que_compro && <p>Le comprás: {p.que_compro}</p>}
            <p className="texto-suave">{p.dias_entrega != null ? `Entrega en ${p.dias_entrega} días` : "Sin días de entrega"} · {p.ultimo_pedido ? `último pedido ${new Date(p.ultimo_pedido).toLocaleDateString("es-AR")}` : "sin pedidos todavía"}</p>
            <button type="button" className="boton boton-chico min-h-11" onClick={() => setEditando(p)}>Editar</button></li>))}</ul>}
      <form key={editando?.id ?? "nuevo"} onSubmit={alEnviar} className="tarjeta p-4 space-y-3" data-form-proveedor>
        <h2 className="titulo text-xl">{editando ? `Editar a ${editando.nombre}` : "Nuevo proveedor"}</h2>
        <input type="hidden" name="id" value={editando?.id ?? ""} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo t="Nombre"><input name="nombre" className={INP} defaultValue={editando?.nombre} maxLength={80} required /></Campo>
          <Campo t="WhatsApp"><input name="telefono" inputMode="tel" className={INP} defaultValue={editando?.telefono ?? ""} /></Campo>
          <Campo t="Contacto"><input name="contacto" className={INP} defaultValue={editando?.contacto ?? ""} /></Campo>
          <Campo t="Qué le comprás"><input name="que" className={INP} defaultValue={editando?.que_compro ?? ""} /></Campo>
          <Campo t="Días de entrega"><input name="dias" inputMode="numeric" className={INP} defaultValue={editando?.dias_entrega ?? ""} /></Campo>
        </div>
        <Aviso m={msj} />
        <div className="flex gap-2"><button className={BTN} disabled={ocupado}>{ocupado ? "Guardando…" : "Guardar proveedor"}</button>
          {editando && <button type="button" className="boton min-h-13" onClick={() => setEditando(null)}>Cancelar</button>}</div>
      </form>
    </div>
  );
}

const norm = (t: string) => t.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function ImportarPrecios({ productos }: { productos: Prod[] }) {
  const [texto, setTexto] = useState("");
  const [lote, setLote] = useState<string | null>(null);
  const { ocupado, msj, setMsj, enviar } = useEnvio();
  const filas = texto.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [n, c] = l.split(/[;\t]/); const p = productos.find((x) => norm(x.nombre) === norm(n ?? "")); const costo = leerMonto(c ?? "");
    const ok = !!p && costo > 0;
    return { linea: l, p, costo, ok, nuevo: ok ? Math.round(Number(p!.precio) * costo / Number(p!.costo)) : null };
  });
  const validas = filas.filter((f) => f.ok);
  return (
    <div className="space-y-4" data-importar-precios>
      <div className="tarjeta p-4 space-y-3">
        <h2 className="titulo text-xl">Lista de precios del proveedor</h2>
        <p className="texto-suave">Pegá una línea por producto: nombre y costo nuevo, separados por punto y coma o tab. Tu margen se mantiene.</p>
        <textarea className="campo min-h-32" value={texto} onChange={(e) => { setTexto(e.target.value); setLote(null); setMsj(null); }} placeholder={"Agua 500;720\nAlfajor;300"} aria-label="Lista de precios" data-lista-precios />
      </div>
      {filas.length > 0 && (
        <div className="tarjeta p-4 space-y-3" data-vista-previa>
          <h3 className="titulo text-lg">Vista previa</h3>
          <ul className="divide-y divide-[var(--borde)]">{filas.map((f, i) => (
            <li key={i} className="flex flex-wrap justify-between gap-2 py-2">{f.ok
              ? <><span>{f.p!.nombre}</span><span className="numero">{formatearPesos(f.p!.precio)} → {formatearPesos(f.nuevo!)} <span className="texto-suave">(costo {formatearPesos(Number(f.p!.costo))} → {formatearPesos(f.costo)})</span></span></>
              : <><span>{f.linea}</span><span className="texto-suave">no lo encuentro o el costo no es válido: se ignora</span></>}</li>))}</ul>
          <Aviso m={msj} />
          {!lote && <button className={BTN} disabled={ocupado || validas.length === 0} data-aplicar-precios
            onClick={() => enviar(() => aplicarListaPrecios(validas.map((f) => ({ producto_id: f.p!.producto_id, costo: f.costo }))), (r) => { setLote(String(r.lote)); return `Listo: cambiaron ${r.cambiados} precios.`; })}>
            {ocupado ? "Aplicando…" : `Aplicar ${validas.length} precios`}</button>}
          {lote && <button className="boton min-h-13" disabled={ocupado} data-deshacer-precios
            onClick={() => enviar(() => deshacerListaPrecios(lote), (r) => { setLote(null); return `Deshecho: volvieron ${r.restaurados} precios${Number(r.omitidos) ? ` (${r.omitidos} se dejaron porque ya los habías cambiado)` : ""}.`; })}>Deshacer esta lista</button>}
        </div>)}
    </div>
  );
}

export function ConteoStock({ productos, codigos, camara = false }: { productos: Prod[]; codigos?: Record<string, string>; camara?: boolean }) {
  const [buscar, setBuscar] = useState("");
  const [contados, setContados] = useState<Record<string, string>>({});
  const { ocupado, msj, enviar } = useEnvio(() => setContados({}));
  const dif = productos.map((p) => ({ p, c: contados[p.producto_id] })).filter((x) => x.c !== undefined && x.c !== "" && Number(x.c) !== x.p.stock);
  const visibles = productos.filter((p) => norm(p.nombre).includes(norm(buscar)));
  return (
    <div className="space-y-4" data-conteo>
      <Campo t="Buscar un producto"><input className={INP} value={buscar} onChange={(e) => setBuscar(e.target.value)} /></Campo>
      {camara && <EscanerCamara alLeer={(c) => { const id = codigos?.[c]; const p = productos.find((x) => x.producto_id === id); setBuscar(p ? p.nombre : c); }} />}
      <ul className="tarjeta divide-y divide-[var(--borde)]">{visibles.map((p) => (
        <li key={p.producto_id} className="flex items-center justify-between gap-3 p-3"><span>{p.nombre} <span className="texto-suave">· hay {p.stock}</span></span>
          <input inputMode="numeric" aria-label={`Contado de ${p.nombre}`} className="campo min-h-13 w-28 text-right" value={contados[p.producto_id] ?? ""} onChange={(e) => setContados({ ...contados, [p.producto_id]: e.target.value.replace(/\D/g, "") })} /></li>))}</ul>
      {dif.length > 0 && (
        <div className="tarjeta p-4 space-y-3" data-diferencias><h3 className="titulo text-lg">Diferencias</h3>
          <ul>{dif.map(({ p, c }) => <li key={p.producto_id} className="flex justify-between py-1"><span>{p.nombre}</span><span className="numero">{p.stock} → {c} ({Number(c) - Number(p.stock) > 0 ? "+" : ""}{Number(c) - Number(p.stock)})</span></li>)}</ul>
          <Aviso m={msj} />
          <button className={BTN} disabled={ocupado} data-ajustar-conteo onClick={() => enviar(() => contarStockProductos(dif.map(({ p, c }) => ({ id: p.producto_id, contado: Number(c) }))), (r) => `Listo: se ajustaron ${r.hechos} productos.`)}>
            {ocupado ? "Ajustando…" : `Ajustar ${dif.length} productos`}</button></div>)}
      {dif.length === 0 && <Aviso m={msj} />}
    </div>
  );
}
