"use client";
// Cantina 2: combos que descuentan el stock de cada producto, precio por cantidad y vencimiento. Todo se guarda por producto.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatearPesos } from "@/lib/formato";
import { guardarCombo, guardarPrecioCantidad, guardarVencimiento, type Combo, type ProductoC2 } from "./acciones-2";

export function Cantina2({ productos, combos }: { productos: ProductoC2[]; combos: Combo[] }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [comboId, setComboId] = useState("");
  const [comp, setComp] = useState<{ producto_id: string; cantidad: number }[]>([]);
  const simples = productos.filter((p) => !p.es_combo);
  const hecho = (r: { error?: string }, texto: string) => { if (r.error) { setError(r.error); setOk(null); } else { setError(null); setOk(texto); router.refresh(); } };
  const elegirCombo = (id: string) => { setComboId(id); const c = combos.find((x) => x.combo_id === id); setComp((c?.componentes ?? []).map((x) => ({ producto_id: x.producto_id, cantidad: x.cantidad }))); };
  return (
    <div className="space-y-8" data-cantina-2>
      {error && <p role="alert" className="tarjeta p-3" data-cantina2-error>{error}</p>}
      {ok && <p role="status" className="tarjeta p-3" data-cantina2-ok>{ok}</p>}

      <section className="tarjeta p-4 space-y-3" data-combos>
        <h2 className="titulo text-xl">Combos</h2>
        <p className="texto-suave text-sm">El combo es un producto aparte (con su precio) que al venderse descuenta el stock de cada producto que trae adentro. No lleva stock propio.</p>
        {combos.length > 0 && <ul className="divide-y divide-[var(--borde)]">{combos.map((c) => (
          <li key={c.combo_id} className="py-2"><b>{c.nombre}</b> <span className="texto-suave">· {formatearPesos(c.precio)} · {(c.componentes ?? []).map((x) => `${x.cantidad} ${x.nombre}`).join(", ")}</span></li>))}</ul>}
        <label className="grid gap-1"><span className="etiqueta">Producto que hace de combo</span>
          <select className="campo" value={comboId} onChange={(e) => elegirCombo(e.target.value)} data-combo-elegir>
            <option value="">Elegí un producto…</option>
            {productos.filter((p) => !p.lleva_stock).map((p) => <option key={p.producto_id} value={p.producto_id}>{p.nombre}</option>)}
          </select></label>
        {comboId && (
          <div className="space-y-2">
            {comp.map((c, i) => (
              <div key={i} className="flex gap-2">
                <select className="campo flex-1" value={c.producto_id} onChange={(e) => setComp(comp.map((x, j) => (j === i ? { ...x, producto_id: e.target.value } : x)))}>
                  {simples.filter((p) => p.producto_id !== comboId).map((p) => <option key={p.producto_id} value={p.producto_id}>{p.nombre}</option>)}</select>
                <input className="campo w-24" inputMode="numeric" aria-label="Cantidad" value={c.cantidad} onChange={(e) => setComp(comp.map((x, j) => (j === i ? { ...x, cantidad: Number(e.target.value.replace(/\D/g, "")) || 0 } : x)))} />
                <button type="button" className="boton-texto" onClick={() => setComp(comp.filter((_, j) => j !== i))}>Sacar</button>
              </div>))}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="boton" data-combo-agregar onClick={() => { const p = simples.find((x) => x.producto_id !== comboId && !comp.some((c) => c.producto_id === x.producto_id)); if (p) setComp([...comp, { producto_id: p.producto_id, cantidad: 1 }]); }}>Agregar un producto</button>
              <button type="button" className="boton boton-principal" disabled={ocupado} data-combo-guardar onClick={() => empezar(async () => hecho(await guardarCombo(comboId, comp), "Combo guardado."))}>Guardar el combo</button>
            </div>
          </div>)}
      </section>

      <section className="tarjeta p-4" data-precio-cantidad-vencimiento>
        <h2 className="titulo text-xl mb-1">Precio por cantidad y vencimiento</h2>
        <p className="texto-suave text-sm mb-3">Desde cuántas unidades baja el precio de cada una, y cuándo vence el lote (se avisa 7 días antes en «Para hacer hoy»).</p>
        <ul className="divide-y divide-[var(--borde)]">{simples.map((p) => <FilaProducto key={p.producto_id} p={p} ocupado={ocupado} empezar={empezar} hecho={hecho} />)}</ul>
      </section>
    </div>
  );
}

function FilaProducto({ p, ocupado, empezar, hecho }: { p: ProductoC2; ocupado: boolean; empezar: (f: () => Promise<void>) => void; hecho: (r: { error?: string }, t: string) => void }) {
  const [desde, setDesde] = useState(p.desde?.toString() ?? "");
  const [precio, setPrecio] = useState(p.precio_cantidad?.toString() ?? "");
  const [vence, setVence] = useState(p.vence_en ?? "");
  return (
    <li className="py-3 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end" data-fila-c2={p.producto_id}>
      <span><b>{p.nombre}</b> <span className="texto-suave">· {formatearPesos(p.precio)}{p.categoria ? ` · ${p.categoria}` : ""}</span></span>
      <label className="grid gap-1"><span className="etiqueta">Desde (u.)</span><input className="campo w-24" inputMode="numeric" value={desde} onChange={(e) => setDesde(e.target.value.replace(/\D/g, ""))} data-desde /></label>
      <label className="grid gap-1"><span className="etiqueta">Precio c/u</span><input className="campo w-28" inputMode="decimal" value={precio} onChange={(e) => setPrecio(e.target.value.replace(/[^\d.]/g, ""))} data-precio-cantidad /></label>
      <button type="button" className="boton" disabled={ocupado} data-guardar-cantidad onClick={() => empezar(async () => hecho(await guardarPrecioCantidad(p.producto_id, desde ? Number(desde) : null, precio ? Number(precio) : null), `Precio por cantidad de ${p.nombre} guardado.`))}>Guardar</button>
      <label className="grid gap-1 sm:col-span-3"><span className="etiqueta">Vence</span><input type="date" className="campo" value={vence} onChange={(e) => setVence(e.target.value)} data-vence /></label>
      <button type="button" className="boton" disabled={ocupado} data-guardar-vence onClick={() => empezar(async () => hecho(await guardarVencimiento(p.producto_id, vence || null), `Vencimiento de ${p.nombre} guardado.`))}>Guardar vencimiento</button>
    </li>
  );
}
