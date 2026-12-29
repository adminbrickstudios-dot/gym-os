"use client";
// FA-9 (Etapa 22 en el diseño 2) · Selección múltiple de Socios: «Elegir varios» prende las casillas; con socios elegidos aparece la barra
// (WhatsApp, etiqueta, exportar, cambiar plan, dar de baja). La tabla la dibuja el servidor; acá solo vive lo elegido.
import { createContext, useContext, useMemo, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { aCsv } from "@/lib/csv";
import { CambiarPlanLote } from "./CambiarPlanLote";
import { darDeBajaVarios, etiquetarVarios, sociosSinMensajes } from "./acciones";

export type FilaSocio = { socio_id: string; numero: number; nombre: string; telefono: string | null; dni: string | null; plan: string | null; color: string; texto: string; dado_de_baja: boolean; puede?: boolean; autoalta?: boolean;
  /** Cierre para vender (25/11): socios.cubierto_hasta, la última entrada y la regla de "dejó de venir" de Retención (todo de buscar_socios). */
  vence?: string | null; ultima_vez?: string | null; dejo_de_venir?: boolean;
  /** P11: está al día pero a esta hora no entra por el horario de su plan. En la lista no se pinta de rojo ni se ofrece cobrar. */
  fuera_de_horario?: boolean };
const soloDigitos = (t: string) => t.replace(/\D/g, "");
type Sel = { varios: boolean; elegidos: Set<string>; alternar: (id: string) => void; poner: (ids: string[]) => void; setVarios: (v: boolean) => void };
const Ctx = createContext<Sel | null>(null);
const useSel = () => useContext(Ctx)!;

export function SeleccionSocios({ children }: { children: ReactNode }) {
  const [varios, prender] = useState(false);
  const [elegidos, setElegidos] = useState<Set<string>>(new Set());
  const sel: Sel = {
    varios, elegidos,
    setVarios: (v) => { prender(v); if (!v) setElegidos(new Set()); },
    alternar: (id) => setElegidos((a) => { const n = new Set(a); if (n.has(id)) n.delete(id); else n.add(id); return n; }),
    poner: (ids) => setElegidos(new Set(ids)),
  };
  return <Ctx.Provider value={sel}>{children}</Ctx.Provider>;
}

export function BotonElegirVarios() {
  const s = useSel();
  return <button type="button" className="d2-chip d2-toque" aria-pressed={s.varios} data-elegir-varios onClick={() => s.setVarios(!s.varios)}>{s.varios ? "Dejar de elegir" : "Elegir varios"}</button>;
}

export function CasillaSocio({ id, nombre }: { id: string; nombre: string }) {
  const s = useSel();
  if (!s.varios) return null;
  return <label className="d2-elige"><input type="checkbox" className="size-5" aria-label={`Elegir a ${nombre}`} checked={s.elegidos.has(id)} onChange={() => s.alternar(id)} data-elegir={id} /></label>;
}

export function BarraSeleccion({ filas, etiquetas, puedeEtiquetar, puedeArchivar }: { filas: FilaSocio[]; etiquetas: { id: string; nombre: string }[]; puedeEtiquetar: boolean; puedeArchivar: boolean }) {
  const { varios, elegidos, poner } = useSel();
  const [panel, setPanel] = useState<"whatsapp" | "etiqueta" | "baja" | "plan" | null>(null);
  const [motivoBaja, setMotivoBaja] = useState("");
  const [mensaje, setMensaje] = useState("Hola {nombre}! ");
  const [sinMensajes, setSinMensajes] = useState<Set<string>>(new Set());
  const [etiqueta, setEtiqueta] = useState("");
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const marcados = useMemo(() => filas.filter((f) => elegidos.has(f.socio_id)), [filas, elegidos]);
  const todos = filas.length > 0 && marcados.length === filas.length;

  const exportar = () => {
    const datos = marcados.map((f) => [f.nombre, f.numero, f.plan ?? "", f.dni ?? "", f.telefono ?? "", f.dado_de_baja ? "Dado de baja" : f.texto]);
    const url = URL.createObjectURL(new Blob([aCsv(["Nombre", "Número", "Plan", "DNI", "Teléfono", "Estado"], datos)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "socios-elegidos.csv"; a.click(); URL.revokeObjectURL(url);
  };
  const abrirWhatsApp = () => {
    setPanel("whatsapp"); setMsj(null);
    empezar(async () => { const r = await sociosSinMensajes(marcados.map((f) => f.socio_id)); if (r.error) setMsj({ tipo: "error", texto: r.error }); else setSinMensajes(new Set(r.ids)); });
  };
  const aplicarEtiqueta = () => empezar(async () => {
    setMsj(null);
    const r = await etiquetarVarios(marcados.map((f) => f.socio_id), etiqueta);
    setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: `Listo: “${etiqueta.trim()}” puesta a ${r.hechos} ${r.hechos === 1 ? "socio" : "socios"}.` });
    if (!r.error) router.refresh();
  });
  const conTelefono = marcados.filter((f) => f.telefono && soloDigitos(f.telefono).length >= 8);
  const enviables = conTelefono.filter((f) => !sinMensajes.has(f.socio_id));
  if (!varios) return null;

  return (
    <div className="space-y-2" data-seleccion-socios>
      <label className="flex items-center gap-2 min-h-11 cursor-pointer"><input type="checkbox" checked={todos} onChange={() => poner(todos ? [] : filas.map((f) => f.socio_id))} data-elegir-todos /> Elegir los {filas.length} de la lista</label>
      {marcados.length === 0 && msj && <div data-resultado-lote><Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje></div>}
      {marcados.length > 0 && (
        <div className="tarjeta p-3 space-y-3" data-barra-seleccion={marcados.length} role="region" aria-label="Acciones sobre los elegidos">
          <div className="flex flex-wrap items-center gap-2">
            <b>{marcados.length} {marcados.length === 1 ? "elegido" : "elegidos"}</b>
            <button type="button" className="d2-pildora d2-g d2-toque" data-accion="whatsapp" onClick={abrirWhatsApp}>WhatsApp</button>
            {puedeEtiquetar && <button type="button" className="d2-pildora d2-g d2-toque" data-accion="etiqueta" onClick={() => { setPanel("etiqueta"); setMsj(null); }}>Poner etiqueta</button>}
            <button type="button" className="d2-pildora d2-g d2-toque" data-accion="exportar" onClick={exportar}>Exportar a Excel</button>
            {puedeArchivar && <button type="button" className="d2-pildora d2-g d2-toque" data-accion="cambiar-plan" onClick={() => { setPanel("plan"); setMsj(null); }}>Cambiar plan</button>}
            {puedeArchivar && <button type="button" className="d2-pildora d2-g d2-toque" data-accion="archivar" onClick={() => { setPanel("baja"); setMsj(null); }}>Archivar (dar de baja)</button>}
            <button type="button" className="d2-pildora d2-toque" onClick={() => poner([])}>Sacar la selección</button>
          </div>
          {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
          {panel === "plan" && <CambiarPlanLote ids={marcados.map((f) => f.socio_id)} alTerminar={setMsj} />}
          {panel === "baja" && (
            <div className="space-y-2" data-panel-baja>
              <label className="grid gap-1"><span className="etiqueta">Motivo de la baja (el mismo para los {marcados.length})</span>
                <input className="campo" value={motivoBaja} maxLength={200} onChange={(e) => setMotivoBaja(e.target.value)} data-baja-motivo /></label>
              <p className="texto-suave text-sm">No se borra nada: queda en el historial de cada uno y se deshace dándolo de alta de nuevo.</p>
              <button type="button" className="d2-pildora d2-p d2-toque" disabled={ocupado || motivoBaja.trim().length < 3} data-baja-confirmar
                onClick={() => empezar(async () => { const r = await darDeBajaVarios(marcados.map((f) => f.socio_id), motivoBaja); setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: `Listo: ${r.hechos} dados de baja${r.fallaron.length ? `, ${r.fallaron.length} no se pudieron (${r.fallaron[0].error})` : ""}.` }); if (!r.error) { setMotivoBaja(""); setPanel(null); poner([]); router.refresh(); } })}>
                {ocupado ? "Dando de baja…" : `Dar de baja a ${marcados.length}`}</button>
            </div>
          )}
          {panel === "whatsapp" && (
            <div className="space-y-2" data-panel-whatsapp>
              <label className="grid gap-1"><span className="etiqueta">Mensaje (usá {"{nombre}"} para el primer nombre)</span>
                <textarea className="campo" rows={2} maxLength={500} value={mensaje} onChange={(e) => setMensaje(e.target.value)} /></label>
              <p className="texto-suave text-sm">{enviables.length} de {marcados.length} se pueden escribir
                {marcados.length - conTelefono.length > 0 && ` · ${marcados.length - conTelefono.length} sin teléfono`}
                {conTelefono.length - enviables.length > 0 && ` · ${conTelefono.length - enviables.length} con la marca “no escribirle” (no se les manda)`}. Cada botón abre el chat con el mensaje listo: lo mandás vos.</p>
              <ul className="grid gap-1 sm:grid-cols-2">{enviables.map((f) => (
                <li key={f.socio_id}><a className="boton w-full !justify-start" target="_blank" rel="noopener noreferrer" data-wa-socio
                  href={`https://wa.me/${soloDigitos(f.telefono!)}?text=${encodeURIComponent(mensaje.replaceAll("{nombre}", f.nombre.trim().split(/\s+/)[0] ?? ""))}`}>{f.nombre}</a></li>
              ))}</ul>
            </div>
          )}
          {panel === "etiqueta" && (
            <form className="flex flex-wrap items-end gap-2" data-panel-etiqueta onSubmit={(e) => { e.preventDefault(); if (etiqueta.trim()) aplicarEtiqueta(); }}>
              <label className="grid gap-1 flex-1 min-w-48"><span className="etiqueta">Etiqueta (elegí una o escribí una nueva)</span>
                <input className="campo" list="etiquetas-existentes" maxLength={40} value={etiqueta} onChange={(e) => setEtiqueta(e.target.value)} /></label>
              <datalist id="etiquetas-existentes">{etiquetas.map((t) => <option key={t.id} value={t.nombre} />)}</datalist>
              <button type="submit" className="d2-pildora d2-p d2-toque" disabled={ocupado || !etiqueta.trim()}>{ocupado ? "Poniendo…" : `Ponérsela a ${marcados.length}`}</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
