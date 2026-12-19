"use client";
// Pago adelantado en la ficha: elegir 3, 6 o 12 meses y el medio. Una sola vez mientras el adelanto siga vigente.
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatearPesos } from "@/lib/formato";
import { cobrarAdelantado, opcionesAdelantado, type OpcionesAdelantado } from "./acciones-adelantado";

const MEDIOS = [["efectivo", "Efectivo"], ["transferencia", "Transferencia"], ["debito", "Débito"], ["credito", "Crédito"]] as const;

export function PagoAdelantado({ socioId, zona }: { socioId: string; zona: string }) {
  const router = useRouter();
  const [medio, setMedio] = useState("transferencia");
  const [datos, setDatos] = useState<OpcionesAdelantado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  useEffect(() => { void opcionesAdelantado(socioId, medio).then((r) => { if (r.error) setError(r.error); else setDatos(r.datos ?? null); }); }, [socioId, medio, listo]);
  if (!datos || (datos.opciones.length === 0 && !datos.ya_tiene)) return null;
  const f = (d: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "numeric", month: "numeric", year: "numeric" }).format(new Date(d));
  return (
    <div data-pago-adelantado className="space-y-2">
      <h3 className="titular text-lg">Pago adelantado</h3>
      {datos.ya_tiene ? <p className="texto-suave text-sm" data-adelantado-vigente>Ya pagó por adelantado{datos.vigente_hasta ? ` hasta el ${f(datos.vigente_hasta)}` : ""}. No se puede cobrar otro hasta que termine.</p> : (
        <>
          <label className="grid gap-1"><span className="etiqueta">Medio de pago</span>
            <select className="campo" value={medio} onChange={(e) => setMedio(e.target.value)} data-adelantado-medio>{MEDIOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          <ul className="grid gap-2">{datos.opciones.map((o) => (
            <li key={o.meses} className="tarjeta p-3 flex flex-wrap items-center justify-between gap-2">
              <span><b>{o.meses} meses</b> · {formatearPesos(o.total)} <span className="texto-suave">({o.porcentaje}% menos: ahorra {formatearPesos(o.descuento)})</span></span>
              <button type="button" className="boton boton-principal min-h-11" disabled={ocupado} data-adelantado-cobrar={o.meses}
                onClick={() => empezar(async () => { setError(null); const r = await cobrarAdelantado(socioId, o.meses, medio); if (r.error) setError(r.error); else { setListo(`Cobrado ${formatearPesos(r.total ?? 0)}${r.cubre_hasta ? `: cubre hasta el ${f(r.cubre_hasta)}` : ""}.`); router.refresh(); } })}>Cobrar {o.meses} meses</button>
            </li>))}</ul>
        </>)}
      {error && <p role="alert" className="tarjeta p-3" data-adelantado-error>{error}</p>}
      {listo && <p role="status" className="tarjeta p-3" data-adelantado-ok>{listo}</p>}
    </div>
  );
}
