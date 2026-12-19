"use client";
// Etapa 3 · B.2: la línea de carga rápida. El primer Enter muestra lo que se entendió, con nombre y total; el segundo lo carga.
// No hay una segunda forma de cobrar: usa las mismas acciones que Cobrar y vender (la base valida precios, stock y permisos).
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { entenderCarga } from "@/lib/caja-carga-rapida";
import type { PreciosVenta } from "@/app/panel/vender/tipos";
import { Icono } from "@/components/ui/Icono";
import { preparador, type Deshacer, type Listo } from "./preparar";

export function CargaRapida({ sedeId, turnoId, productos, puedeAnular }: { sedeId: string; turnoId: string | null; productos: PreciosVenta["productos"]; puedeAnular: boolean }) {
  // B.6: diez segundos para volver atrás lo último.
  const [deshacer, setDeshacer] = useState<Deshacer | null>(null);
  useEffect(() => {
    if (!deshacer) return;
    const reloj = setTimeout(() => setDeshacer(null), 10_000);
    return () => clearTimeout(reloj);
  }, [deshacer]);
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [listo, setListo] = useState<Listo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hecho, setHecho] = useState<string | null>(null);
  // No es una transición: el refresco de la tabla no tiene que tragarse el Enter de la línea siguiente.
  const [ocupado, setOcupado] = useState(false);
  const enCurso = useRef(false);
  const clave = useRef<string>("");
  const catalogo = productos.map((p) => ({ id: p.producto_id, nombre: p.nombre }));
  const vista = texto.trim() ? entenderCarga(texto, catalogo) : null;

  const preparar = preparador({ sedeId, turnoId, productos, puedeAnular });

  const enter = async () => {
    if (enCurso.current) return;
    enCurso.current = true;
    setOcupado(true);
    try { await paso(); }
    catch { setError("No se pudo cargar: revisá la conexión y mirá la planilla antes de repetirlo."); setListo(null); }
    finally { enCurso.current = false; setOcupado(false); }
  };
  const paso = async () => {
    setError(null); setHecho(null); setDeshacer(null);
    if (!vista) return;
    if (!listo) {
      if (!vista.entendido) { setError(vista.error); return; }
      const r = await preparar(vista.entendido);
      if ("error" in r) { setError(r.error); return; }
      clave.current = crypto.randomUUID();
      setListo(r);
      return;
    }
    const r = await listo.hacer(clave.current);
    if (r.error) { setError(r.error); setListo(null); return; }
    setHecho(`Cargado: ${listo.resumen}`); setListo(null); setTexto(""); setDeshacer(r.deshacer ?? null);
    router.refresh();
  };

  return (
    <section className="cja-rapida" data-carga-rapida>
      <form onSubmit={(e) => { e.preventDefault(); enter(); }}>
        <input aria-label="Carga rápida" autoComplete="off" placeholder="Carga rápida: agua 2 efectivo · gasto limpieza 8500 · juan cuota · retiro 20000 benja" value={texto}
          onChange={(e) => { setTexto(e.target.value); setListo(null); setError(null); setHecho(null); }} onKeyDown={(e) => { if (e.key === "Escape") { setTexto(""); setListo(null); } }} />
        <button type="submit" className="boton boton-principal !min-h-11" disabled={!vista || ocupado}>{ocupado ? "Un momento…" : listo ? "Cargar (Enter)" : "Revisar"}</button>
      </form>
      {listo && <p role="status" data-carga-entendida>Entendí: <b>{listo.resumen}</b>. Enter lo carga.</p>}
      {!listo && vista?.error && !error && <p className="texto-suave text-sm">{vista.error}</p>}
      {error && <p role="alert" className="pildora pildora-rojo whitespace-normal" data-carga-error>{error}</p>}
      {hecho && <p role="status" className="pildora pildora-verde whitespace-normal" data-carga-hecha>{hecho}</p>}
      {deshacer && (
        <button type="button" className="boton-texto self-start" data-deshacer-ultimo disabled={ocupado} onClick={async () => {
          const d = deshacer;
          setDeshacer(null); setOcupado(true);
          const r = await d.hacer().catch(() => ({ error: "No se pudo deshacer: miralo en la planilla." }));
          setOcupado(false);
          if (r.error) { setError(r.error); return; }
          setHecho(d.texto === "Deshacer" ? "Deshecho" : "Pedido enviado");
          router.refresh();
        }}><Icono nombre="deshacer" /> {deshacer.texto}</button>
      )}
    </section>
  );
}
