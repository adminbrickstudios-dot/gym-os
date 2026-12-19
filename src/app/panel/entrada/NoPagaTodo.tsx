"use client";
// Caja nueva (llave caja_2) · "Si hoy no puede pagar todo": el pase del día al precio del plan de pase diario, o "transferencia pendiente"
// como un "Dejar pasar igual" con ese motivo (mismo cupo, sin crear ningún pago). No hay link de pago.
import { useRef, useState } from "react";
import { cobrar, preciosPara } from "@/app/panel/vender/acciones";
import { armarItems, totalCarrito, type Linea, type Medio, type PreciosVenta } from "@/app/panel/vender/tipos";
import { Icono } from "@/components/ui/Icono";
import { formatearPesos } from "@/lib/formato";
import { MEDIOS_PLANILLA } from "../caja/planilla/tipos";

export const MOTIVO_TRANSFERENCIA = "Transferencia pendiente";

export function NoPagaTodo({ sedeId, socioId, alCobrar, alTransferencia }: { sedeId: string; socioId: string; alCobrar: () => void; alTransferencia: (() => void) | null }) {
  const [precios, setPrecios] = useState<PreciosVenta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const clave = useRef("");
  const pase = precios?.pases[0];
  const linea = (): Linea => ({ clave: "pase", tipo: "pase", nombre: pase!.nombre, plan_id: pase!.plan_id, precios: pase!.precios, cantidad: 1 });
  const abrir = async (abierto: boolean) => {
    if (!abierto || precios) return;
    const r = await preciosPara(sedeId, socioId);
    if (r.precios) { setPrecios(r.precios); clave.current = crypto.randomUUID(); } else setError(r.error ?? "No se pudieron leer los precios.");
  };
  const pagar = async (medio: Medio) => {
    const total = totalCarrito([linea()], medio);
    if (total == null) { setError("El pase no tiene precio para ese medio."); return; }
    setOcupado(true); setError(null);
    // La misma clave hasta que se cobre: un segundo toque o un reintento no cobra dos veces.
    const r = await cobrar({ sedeId, socioId, turnoId: null, items: armarItems([linea()]), pagos: total === 0 ? [] : [{ medio, monto: total }], claveOperacion: clave.current })
      .catch(() => ({ venta: undefined, error: "Se cortó la conexión: mirá en Caja si quedó cobrado antes de repetir." }));
    setOcupado(false);
    if (!r.venta) { setError(r.error ?? "No se pudo cobrar."); return; }
    alCobrar();
  };

  return (
    <details className="tarjeta p-4 mt-4" data-no-paga-todo onToggle={(e) => { void abrir(e.currentTarget.open); }}>
      <summary className="cursor-pointer font-semibold min-h-11 flex items-center gap-2"><Icono nombre="ayuda" /> Si hoy no puede pagar todo</summary>
      <div className="mt-3 space-y-3">
        {pase && (
          <div data-pase-del-dia>
            <p className="font-semibold">{pase.nombre}: {formatearPesos(totalCarrito([linea()], precios!.medios[0] ?? "efectivo") ?? 0)}</p>
            <p className="texto-suave text-sm mb-2">Entra hoy; la cuota queda como está.</p>
            <div className="flex flex-wrap gap-2">
              {precios!.medios.filter((m) => m !== "cuenta_corriente").map((m) => (
                <button key={m} type="button" className="boton !min-h-11" disabled={ocupado} onClick={() => pagar(m)} data-pase-medio={m}>Cobrar en {MEDIOS_PLANILLA[m]?.toLowerCase() ?? m}</button>
              ))}
            </div>
          </div>
        )}
        {precios && !pase && <p className="texto-suave text-sm">No hay un pase diario cargado en Planes.</p>}
        {alTransferencia && (
          <div>
            <button type="button" className="boton !min-h-11" onClick={alTransferencia} data-transferencia-pendiente><Icono nombre="puerta" /> Transferencia pendiente</button>
            <p className="texto-suave text-sm mt-1">Lo deja pasar y queda registrado. No anota ningún pago: cobralo cuando llegue.</p>
          </div>
        )}
        {error && <p role="alert" className="pildora pildora-rojo whitespace-normal">{error}</p>}
      </div>
    </details>
  );
}
