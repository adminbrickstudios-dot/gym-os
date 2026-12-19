"use client";
// Traé un amigo: qué recibe quien trae a alguien cuando el amigo paga su primera cuota, y promos con fecha de inicio y de fin.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { guardarBeneficioReferido, guardarPromo, type BeneficioReferido } from "./acciones-2";

export function TraeAmigo({ datos, esDueno, zona }: { datos: BeneficioReferido; esDueno: boolean; zona: string }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [modo, setModo] = useState<string>(datos.modo);
  const [valor, setValor] = useState(datos.valor ? String(datos.valor) : "");
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [promo, setPromo] = useState({ codigo: "", tipo: "porcentaje", valor: "", desde: "", hasta: "" });
  const f = (d: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "numeric", month: "numeric" }).format(new Date(d));
  const fin = (r: { error?: string }, ok: string) => { setMsg(r.error ? { error: r.error } : { ok }); if (!r.error) router.refresh(); };
  return (
    <section className="tarjeta p-4 space-y-4" data-trae-amigo>
      <div>
        <h2 className="titulo text-xl">Traé un amigo</h2>
        <p className="texto-suave text-sm">Cuando alguien que entró por el link de un socio paga su primera cuota, quien lo trajo recibe esto. Empieza a contar desde que lo prendés.</p>
      </div>
      {esDueno ? (
        <div className="grid gap-2 sm:grid-cols-[auto_auto_auto] sm:items-end">
          <label className="grid gap-1"><span className="etiqueta">Beneficio</span>
            <select className="campo" value={modo} onChange={(e) => setModo(e.target.value)} data-beneficio-modo>
              <option value="apagado">Apagado</option><option value="dias">Días gratis</option><option value="porcentaje">Descuento (cupón de un uso)</option></select></label>
          {modo !== "apagado" && <label className="grid gap-1"><span className="etiqueta">{modo === "dias" ? "Cuántos días" : "Qué porcentaje"}</span>
            <input className="campo w-28" inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value.replace(/\D/g, ""))} data-beneficio-valor /></label>}
          <button type="button" className="boton boton-principal min-h-11" disabled={ocupado} data-beneficio-guardar
            onClick={() => empezar(async () => fin(await guardarBeneficioReferido(modo, Number(valor) || 0), "Guardado."))}>Guardar</button>
        </div>
      ) : <p>Hoy: <b>{datos.modo === "apagado" ? "apagado" : datos.modo === "dias" ? `${datos.valor} días gratis` : `${datos.valor}% de descuento`}</b>. Lo configura el dueño.</p>}
      {datos.otorgados.length > 0 && (
        <ul className="divide-y divide-[var(--borde)]" data-beneficios-otorgados>{datos.otorgados.map((o, i) => (
          <li key={i} className="py-2"><b>{o.referente}</b> trajo a {o.amigo} · {o.tipo === "dias" ? `${o.valor} días gratis` : `${o.valor}% de descuento con el cupón ${o.cupon}`} <span className="texto-suave">· {f(o.cuando)}</span></li>))}</ul>)}
      {esDueno && (
        <div className="space-y-2 border-t border-[var(--borde)] pt-3" data-promo>
          <h3 className="titular text-lg">Promo con fechas</h3>
          <p className="texto-suave text-sm">Un código que vale solo entre dos días (desde el primero hasta el último, inclusive).</p>
          <div className="grid gap-2 sm:grid-cols-5">
            <input className="campo" placeholder="Código" aria-label="Código" value={promo.codigo} onChange={(e) => setPromo({ ...promo, codigo: e.target.value.toUpperCase() })} data-promo-codigo />
            <select className="campo" aria-label="Tipo" value={promo.tipo} onChange={(e) => setPromo({ ...promo, tipo: e.target.value })}><option value="porcentaje">%</option><option value="monto">$</option></select>
            <input className="campo" inputMode="numeric" placeholder="Valor" aria-label="Valor" value={promo.valor} onChange={(e) => setPromo({ ...promo, valor: e.target.value.replace(/\D/g, "") })} data-promo-valor />
            <input type="date" className="campo" aria-label="Desde" value={promo.desde} onChange={(e) => setPromo({ ...promo, desde: e.target.value })} data-promo-desde />
            <input type="date" className="campo" aria-label="Hasta" value={promo.hasta} onChange={(e) => setPromo({ ...promo, hasta: e.target.value })} data-promo-hasta />
          </div>
          <button type="button" className="boton min-h-11" disabled={ocupado} data-promo-guardar
            onClick={() => empezar(async () => fin(await guardarPromo({ codigo: promo.codigo, tipo: promo.tipo, valor: Number(promo.valor) || 0, desde: promo.desde, hasta: promo.hasta, tope: null }), "Promo creada."))}>Crear la promo</button>
        </div>)}
      {msg.error && <p role="alert" className="tarjeta p-3" data-trae-error>{msg.error}</p>}
      {msg.ok && <p role="status" className="tarjeta p-3" data-trae-ok>{msg.ok}</p>}
    </section>
  );
}
