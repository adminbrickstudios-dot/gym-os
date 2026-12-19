"use client";
// Etapa 3 · ventas sin conexión: las que quedaron guardadas en este aparato, y su envío automático al volver internet.
import { useCallback, useEffect, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { cobrar } from "../vender/acciones";
import { leerCola, mandarPendientes, sacarVenta, type VentaGuardada } from "./sin-conexion";

export function VentasSinMandar({ sedeId }: { sedeId: string }) {
  const [cola, setCola] = useState<VentaGuardada[]>([]);
  const [mandando, setMandando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const propias = (c: VentaGuardada[]) => c.filter((v) => v.datos.sedeId === sedeId);
  const mandar = useCallback(async () => {
    if (mandando || !navigator.onLine) return;
    setMandando(true);
    const r = await mandarPendientes(localStorage, (d) => cobrar(d as Parameters<typeof cobrar>[0]));
    setCola(propias(leerCola(localStorage)));
    if (r.mandadas) setAviso(r.mandadas === 1 ? "Se mandó 1 venta que estaba sin conexión." : `Se mandaron ${r.mandadas} ventas que estaban sin conexión.`);
    setMandando(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mandando, sedeId]);
  useEffect(() => {
    setCola(propias(leerCola(localStorage)));
    const alVolver = () => void mandar();
    const alGuardar = () => setCola(propias(leerCola(localStorage)));
    window.addEventListener("online", alVolver); window.addEventListener("gymos-cola-caja", alGuardar);
    const t = setInterval(alVolver, 30_000); void mandar();
    return () => { window.removeEventListener("online", alVolver); window.removeEventListener("gymos-cola-caja", alGuardar); clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sedeId]);
  if (cola.length === 0 && !aviso) return null;
  return (
    <section className="cja-sinred" data-ventas-sin-mandar={cola.length} aria-live="polite">
      {aviso && cola.length === 0 && <p className="pildora pildora-verde"><Icono nombre="ok" /> {aviso}</p>}
      {cola.length > 0 && <>
        <p className="pildora pildora-amarillo whitespace-normal"><Icono nombre="alerta" /> {cola.length === 1 ? "1 venta sin mandar" : `${cola.length} ventas sin mandar`}: se mandan solas cuando vuelve internet.</p>
        <ul>{cola.map((v) => (
          <li key={v.clave}>
            <span>{v.resumen}{v.error ? ` · No se pudo: ${v.error}` : ""}</span>
            {v.error && <button type="button" className="boton boton-chico" onClick={() => setCola(propias(sacarVenta(localStorage, v.clave)))}>Descartar</button>}
          </li>
        ))}</ul>
        <button type="button" className="boton boton-chico" disabled={mandando} onClick={() => void mandar()}>{mandando ? "Mandando…" : "Mandar ahora"}</button>
      </>}
    </section>
  );
}
