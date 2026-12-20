"use client";
import { useState, useTransition } from "react";
import { Mensaje } from "@/components/ui/Mensaje";
import { Icono } from "@/components/ui/Icono";
import { guardarPromoTv, quitarPromoTv, vincularTvCodigo } from "./acciones-bloques";

export type PromoTv = { id: string; titulo: string; precio: number | null; hasta: string | null; imagen_url: string | null; vencida: boolean };
type Msj = { tipo: "exito" | "error"; texto: string } | null;
const pesos = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);

/** Etapa 15 · C17 (llave tv_2): vincular una TV con el código de 6 dígitos que muestra. */
export function VincularCodigo({ gimnasioId, sedes }: { gimnasioId: string; sedes: { id: string; nombre: string }[] }) {
  const [codigo, setCodigo] = useState(""); const [nombre, setNombre] = useState(""); const [sede, setSede] = useState(sedes[0]?.id ?? "");
  const [msj, setMsj] = useState<Msj>(null); const [ocupado, empezar] = useTransition();
  return (
    <form className="tarjeta p-5 space-y-3" data-tv-codigo-form onSubmit={(e) => {
      e.preventDefault();
      empezar(async () => { const r = await vincularTvCodigo(gimnasioId, codigo, sede, nombre); if (r.error) setMsj({ tipo: "error", texto: r.error }); else { setMsj({ tipo: "exito", texto: "Listo: la TV ya está vinculada." }); setCodigo(""); setNombre(""); } });
    }}>
      <p className="titulo text-xl"><Icono nombre="pantalla" /> Vincular con el código de la TV</p>
      <p className="texto-suave">Abrí la dirección del gimnasio en la TV: muestra un código de 6 dígitos. Escribilo acá.</p>
      <div className="flex flex-wrap gap-3">
        <input className="campo min-w-40 min-h-13 numero" inputMode="numeric" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))} placeholder="000000" aria-label="Código de la TV" />
        <input className="campo grow min-w-52 min-h-13" maxLength={40} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Sala de spinning" aria-label="Nombre de la TV (código)" />
        {sedes.length > 1 && <select className="campo min-h-13" value={sede} onChange={(e) => setSede(e.target.value)} aria-label="Sede (código)">{sedes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select>}
        <button type="submit" className="boton boton-principal min-h-13" disabled={ocupado || codigo.length !== 6 || !nombre.trim()} data-vincular-tv>Vincular</button>
      </div>
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
    </form>
  );
}

/** Etapa 15 · C17 (llave tv_2): las promos que rotan en la TV (título, precio, hasta cuándo, imagen). */
export function Promos({ gimnasioId, promos, puedeEditar }: { gimnasioId: string; promos: PromoTv[]; puedeEditar: boolean }) {
  const [titulo, setTitulo] = useState(""); const [precio, setPrecio] = useState(""); const [hasta, setHasta] = useState(""); const [imagen, setImagen] = useState("");
  const [msj, setMsj] = useState<Msj>(null); const [ocupado, empezar] = useTransition();
  return (
    <section className="space-y-3" data-tv-promos-panel>
      <h2 className="titulo text-xl">Promos de la TV</h2>
      {promos.length === 0 ? <p className="texto-suave">Todavía no hay promos. Si no cargás ninguna, ese bloque no se muestra.</p> : (
        <ul className="space-y-2">{promos.map((p) => (
          <li key={p.id} className="tarjeta p-4 flex flex-wrap items-center gap-3 justify-between" data-promo={p.titulo}>
            <span><strong>{p.titulo}</strong>{p.precio != null && <> · {pesos(p.precio)}</>}{p.hasta && <> · hasta el {p.hasta.slice(8, 10)}/{p.hasta.slice(5, 7)}</>}{p.vencida && <span className="texto-suave"> · vencida (no se muestra)</span>}</span>
            {puedeEditar && <button type="button" className="boton boton-chico min-h-11" disabled={ocupado} onClick={() => empezar(async () => { const r = await quitarPromoTv(gimnasioId, p.id); setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: "Promo sacada." }); })}>Sacar</button>}
          </li>))}</ul>
      )}
      {puedeEditar && (
        <form className="tarjeta p-4 space-y-3" data-nueva-promo onSubmit={(e) => {
          e.preventDefault();
          empezar(async () => { const r = await guardarPromoTv(gimnasioId, null, titulo, precio, hasta, imagen); if (r.error) setMsj({ tipo: "error", texto: r.error }); else { setMsj({ tipo: "exito", texto: "Promo guardada." }); setTitulo(""); setPrecio(""); setHasta(""); setImagen(""); } });
        }}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1"><span className="etiqueta">Título</span><input className="campo min-h-13" maxLength={60} value={titulo} onChange={(e) => setTitulo(e.target.value)} data-promo-titulo /></label>
            <label className="grid gap-1"><span className="etiqueta">Precio (opcional)</span><input className="campo min-h-13" inputMode="decimal" value={precio} onChange={(e) => setPrecio(e.target.value)} data-promo-precio /></label>
            <label className="grid gap-1"><span className="etiqueta">Hasta cuándo (opcional)</span><input type="date" className="campo min-h-13" value={hasta} onChange={(e) => setHasta(e.target.value)} data-promo-hasta /></label>
            <label className="grid gap-1"><span className="etiqueta">Imagen (link https, opcional)</span><input className="campo min-h-13" value={imagen} onChange={(e) => setImagen(e.target.value)} data-promo-imagen /></label>
          </div>
          <button type="submit" className="boton boton-principal min-h-13" disabled={ocupado || !titulo.trim()} data-guardar-promo><Icono nombre="mas" /> Agregar promo</button>
        </form>
      )}
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
    </section>
  );
}
