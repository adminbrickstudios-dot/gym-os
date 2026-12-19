"use client";
// Etapa 7 (llave planes_2): por cada plan, duplicar, ver cómo cambió su precio y cargar los descuentos por pagar 3, 6 o 12 meses juntos.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { formatearPesos } from "@/lib/formato";
import { detallePlan, duplicarPlan, guardarAdelantado, type Historial } from "./acciones2";

type P = { plan_id: string; nombre: string; tipo: string; activo: boolean };
type Msj = { tipo: "exito" | "error"; texto: string } | null;

function Fila({ p, puedeDescontar }: { p: P; puedeDescontar: boolean }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [abierto, setAbierto] = useState(false);
  const [hist, setHist] = useState<Historial | null>(null);
  const [desc, setDesc] = useState<Record<string, string>>({});
  const [msj, setMsj] = useState<Msj>(null);
  const abrir = () => {
    if (abierto) { setAbierto(false); return; }
    empezar(async () => {
      const r = await detallePlan(p.plan_id);
      if (r.error) { setMsj({ tipo: "error", texto: r.error }); setAbierto(true); return; }
      setHist(r.historial ?? []); setDesc(Object.fromEntries(Object.entries(r.descuentos ?? {}).map(([k, v]) => [k, String(v)]))); setMsj(null); setAbierto(true);
    });
  };
  const duplicar = () => empezar(async () => {
    const r = await duplicarPlan(p.plan_id);
    if (r.error) setMsj({ tipo: "error", texto: r.error }); else { setMsj({ tipo: "exito", texto: "Listo: queda una copia inactiva para que la revises." }); router.refresh(); }
  });
  const guardar = (meses: number) => empezar(async () => {
    const v = (desc[String(meses)] ?? "").replace(",", ".").trim();
    const n = v === "" ? null : Number(v);
    if (n !== null && !Number.isFinite(n)) { setMsj({ tipo: "error", texto: "Escribí el descuento como un número, por ejemplo 10." }); return; }
    const r = await guardarAdelantado(p.plan_id, meses, n);
    setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: n ? `Guardado: ${n}% por pagar ${meses} meses juntos.` : `Sacaste el descuento de ${meses} meses.` });
  });
  return (
    <li className="tarjeta p-4 space-y-3" data-plan-herramientas={p.plan_id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="titulo text-lg">{p.nombre} {!p.activo && <span className="texto-suave">· inactivo</span>}</span>
        <span className="flex flex-wrap gap-2">
          <button type="button" className="boton boton-chico min-h-11" onClick={duplicar} disabled={ocupado} data-duplicar-plan>Duplicar</button>
          <button type="button" className="boton boton-chico min-h-11" onClick={abrir} disabled={ocupado} aria-expanded={abierto} data-detalle-plan>{abierto ? "Cerrar" : "Historial y adelantado"}</button>
        </span>
      </div>
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
      {abierto && hist && (
        <div className="space-y-4" data-detalle-abierto>
          <div><h3 className="titulo text-base mb-1">Historial de precios</h3>
            {hist.length === 0 ? <p className="texto-suave">Todavía no tiene precios cargados.</p> : (
              <ul className="divide-y divide-[var(--borde)]">{hist.map((h, i) => (
                <li key={i} className="flex flex-wrap justify-between gap-2 py-2"><span className="texto-suave">{new Date(h.desde).toLocaleDateString("es-AR")}{h.sede ? ` · ${h.sede}` : ""}{h.medio_pago ? ` · ${h.medio_pago}` : ""}{h.quien ? ` · ${h.quien}` : ""}</span><span className="numero">{formatearPesos(h.monto)}</span></li>))}</ul>)}
          </div>
          {p.tipo === "membresia" && (
            <div><h3 className="titulo text-base mb-1">Pago adelantado</h3>
              <p className="texto-suave mb-2">Descuento por pagar varios meses juntos. Queda cargado como dato; todavía no se aplica solo al cobrar.</p>
              <div className="grid gap-3 sm:grid-cols-3">{[3, 6, 12].map((m) => (
                <label key={m} className="grid gap-1"><span className="etiqueta">{m} meses (%)</span>
                  <span className="flex gap-2"><input inputMode="decimal" className="campo min-h-13 w-full" value={desc[String(m)] ?? ""} disabled={!puedeDescontar} onChange={(e) => setDesc({ ...desc, [String(m)]: e.target.value })} aria-label={`Descuento por ${m} meses`} />
                    <button type="button" className="boton min-h-13" disabled={ocupado || !puedeDescontar} onClick={() => guardar(m)}>Guardar</button></span></label>))}</div>
              {!puedeDescontar && <p className="texto-suave mt-2">Los descuentos los carga la persona dueña.</p>}
            </div>)}
        </div>)}
    </li>
  );
}

export function Herramientas2({ planes, puedeDescontar }: { planes: P[]; puedeDescontar: boolean }) {
  if (planes.length === 0) return null;
  return (
    <section className="space-y-3 mt-10" data-herramientas-planes>
      <h2 className="titulo text-2xl">Herramientas por plan</h2>
      <ul className="grid gap-3">{planes.map((p) => <Fila key={p.plan_id} p={p} puedeDescontar={puedeDescontar} />)}</ul>
    </section>
  );
}
