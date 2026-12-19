"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { guardarCampana, guardarInversion, pausarCampana } from "./acciones";

export type Campana = { codigo: string; nombre: string; canal: string; activa: boolean; consultas: number; vinieron: number; socios: number; invertido: number; costo_por_socio: number | null; meses: Record<string, number> };
const CANALES: Record<string, string> = { instagram: "Instagram", whatsapp: "WhatsApp", anuncio: "Anuncio", facebook: "Facebook", otro: "Otro" };
const pesos = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);

export function Campanas({ campanas, linkBase, whatsapp, mes, puedeInvertir }: { campanas: Campana[]; linkBase: string; whatsapp: string | null; mes: string; puedeInvertir: boolean }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const [nombre, setNombre] = useState(""); const [canal, setCanal] = useState("instagram"); const [codigo, setCodigo] = useState("");
  const [montos, setMontos] = useState<Record<string, string>>({});
  const avisar = (r: { error?: string }, ok: string) => { setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: ok }); if (!r.error) router.refresh(); };
  return (
    <div className="space-y-4">
      <section className="tarjeta p-4 space-y-3" data-nueva-campana>
        <h2 className="titulo text-xl">Nueva campaña</h2>
        <p className="texto-suave">Cada campaña tiene su link y su código. Quien se anota por ahí queda con su origen.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1"><span className="etiqueta">Nombre</span><input className="campo min-h-13" value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} placeholder="Bio de Instagram" /></label>
          <label className="grid gap-1"><span className="etiqueta">Por dónde sale</span><select className="campo min-h-13" value={canal} onChange={(e) => setCanal(e.target.value)}>{Object.entries(CANALES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="grid gap-1"><span className="etiqueta">Código <span className="texto-tenue font-normal">(opcional)</span></span><input className="campo min-h-13" value={codigo} maxLength={12} onChange={(e) => setCodigo(e.target.value)} placeholder="A12" /></label>
        </div>
        <button type="button" className="boton boton-principal min-h-13" disabled={ocupado || !nombre.trim()} data-crear-campana
          onClick={() => empezar(async () => { const r = await guardarCampana(nombre, canal, codigo); avisar(r, `Listo: campaña ${r.codigo}.`); if (!r.error) { setNombre(""); setCodigo(""); } })}>Crear campaña</button>
        {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
      </section>
      {campanas.length === 0 ? null : (
        <ul className="space-y-3" data-lista-campanas>
          {campanas.map((c) => {
            const link = `${linkBase}/i/${c.codigo}`;
            const wa = whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, vengo por [${c.codigo}]`)}` : null;
            return (
              <li key={c.codigo} className={`tarjeta p-4 space-y-3 ${c.activa ? "" : "opacity-60"}`} data-campana={c.codigo}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="titulo text-lg">{c.nombre} <span className="pildora">{c.codigo}</span> <span className="texto-suave text-base">{CANALES[c.canal] ?? c.canal}</span></p>
                  <button type="button" className="boton boton-secundario min-h-11" disabled={ocupado} onClick={() => empezar(async () => avisar(await pausarCampana(c.codigo, c.nombre, c.canal, !c.activa), c.activa ? "Campaña pausada: su link deja de recibir." : "Campaña activa de nuevo."))}>{c.activa ? "Pausar" : "Activar"}</button>
                </div>
                <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5 text-center">
                  <div><dt className="texto-suave">Consultas</dt><dd className="titulo text-xl">{c.consultas}</dd></div>
                  <div><dt className="texto-suave">Vinieron</dt><dd className="titulo text-xl">{c.vinieron}</dd></div>
                  <div><dt className="texto-suave">Socios</dt><dd className="titulo text-xl">{c.socios}</dd></div>
                  <div><dt className="texto-suave">Invertido</dt><dd className="titulo text-xl">{pesos(c.invertido)}</dd></div>
                  <div><dt className="texto-suave">Cada socio</dt><dd className="titulo text-xl" data-costo-socio>{c.costo_por_socio != null ? pesos(c.costo_por_socio) : "—"}</dd></div>
                </dl>
                <p className="texto-suave break-all">Link: <a className="underline" href={link}>{link}</a></p>
                {wa && <p className="texto-suave break-all">WhatsApp con código: <a className="underline" href={wa} target="_blank" rel="noreferrer">“Hola, vengo por [{c.codigo}]”</a></p>}
                {puedeInvertir && (
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="grid gap-1 grow sm:grow-0"><span className="etiqueta">Invertido este mes ($)</span>
                      <input className="campo min-h-13" inputMode="decimal" value={montos[c.codigo] ?? String(c.meses[mes] ?? "")} onChange={(e) => setMontos({ ...montos, [c.codigo]: e.target.value })} aria-label={`Invertido este mes en ${c.nombre}`} /></label>
                    <button type="button" className="boton boton-secundario min-h-13" disabled={ocupado} data-guardar-inversion={c.codigo}
                      onClick={() => empezar(async () => avisar(await guardarInversion(c.codigo, mes, Number((montos[c.codigo] ?? String(c.meses[mes] ?? "")).replace(",", ".")) || 0), "Inversión guardada."))}>Guardar</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
