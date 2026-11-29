"use client";
// El QR para entrar (ENT-2). Lo firma la base y cambia cada 30 segundos:
// una captura vieja no sirve. Se renueva solo, un poco antes de vencer.
// Sin señal: reintenta cada pocos segundos; al volver a la app (pantalla bloqueada, otra pestaña) renueva en el momento;
// si ya venció y no se pudo renovar, no deja a la vista un QR que no sirve y avisa qué hacer.
import { useEffect, useRef, useState } from "react";
import { codigoQR } from "./acciones";
import { Icono } from "@/components/ui/Icono";

const REINTENTO_MS = 5000;
/** Nunca se pide un QR nuevo a menos de 5 s del anterior: aunque el reloj del celular esté corrido, no se bombardea a la base. */
const MINIMO_MS = 5000;
export const TEXTO_SIN_SENAL = "Sin señal: decí tu DNI en la recepción.";

export function MiQR({ gimnasioId, socioId, inicial }: { gimnasioId: string; socioId: string; inicial: { codigo: string; vence_en: string; ahora?: string } }) {
  const [qr, setQr] = useState<{ codigo: string; vence_en: string; ahora?: string }>(inicial);
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fallos, setFallos] = useState(0);
  // Lo que depende de la hora se dibuja DESPUÉS de montar: el servidor y el navegador no comparten reloj (error de hidratación de React si se calcula en los dos).
  const [quedan, setQuedan] = useState<number | null>(null);
  const renovando = useRef(false);
  const ultimoPedido = useRef(0);
  // El código de la ventana que sigue, pedido antes de que venza el que se muestra (`de`: el vence_en del que se muestra).
  const siguiente = useRef<{ de: string; qr: { codigo: string; vence_en: string } } | null>(null);
  // Cuánto va el reloj de la base respecto del del navegador (ms). Se mide con el 'ahora' que devuelve mi_qr; sin él (base vieja) vale 0.
  const desfase = useRef(0);
  const medir = (q: { ahora?: string }) => { const a = q.ahora ? Date.parse(q.ahora) : NaN; desfase.current = Number.isNaN(a) ? 0 : a - Date.now(); };
  const ahoraBase = () => Date.now() + desfase.current;
  useEffect(() => { medir(inicial); }, [inicial]);

  // Pide un código nuevo. Si falla (sin señal, la base no contesta) lo anota y el efecto reintenta.
  useEffect(() => {
    let vivo = true;
    const renovar = async () => {
      if (renovando.current) return;
      // Parte 3 (24/11): con la pestaña oculta no se pide nada; al volver (alVolver) se renueva si hace falta.
      if (document.visibilityState === "hidden") return;
      renovando.current = true; ultimoPedido.current = Date.now();
      try {
        const r = await codigoQR(gimnasioId, socioId);
        if (!vivo) return;
        if (r.error || !r.codigo) throw new Error(r.error ?? "No se pudo renovar el QR");
        medir(r); setError(null); setQr({ codigo: r.codigo, vence_en: r.vence_en!, ahora: r.ahora });
      } catch (e) {
        if (!vivo) return;
        setError(e instanceof Error && e.message ? e.message : "No se pudo renovar el QR");
        setFallos((n) => n + 1);
      } finally { renovando.current = false; }
    };
    const vence = Date.parse(qr.vence_en);
    // 29/11: 3 s antes de vencer se pide el código de la ventana SIGUIENTE (la que empieza en vence_en) y, al vencer, se cambia en el acto:
    // ya no queda "Renovando…" hasta 5 s si la app abre al final de una ventana. Si ese pedido falla, sigue como antes (renovar al vencer).
    const pedirSiguiente = async () => {
      if (document.visibilityState === "hidden" || siguiente.current?.de === qr.vence_en) return;
      const r = await codigoQR(gimnasioId, socioId, qr.vence_en).catch(() => null);
      if (vivo && r?.codigo && r.vence_en && Date.parse(r.vence_en) > vence) siguiente.current = { de: qr.vence_en, qr: { codigo: r.codigo, vence_en: r.vence_en } };
    };
    const alVencer = () => {
      const s = siguiente.current;
      if (s && s.de === qr.vence_en) { siguiente.current = null; setError(null); setQr({ ...s.qr, ahora: qr.ahora }); }
      else void renovar();
    };
    const resta = vence - ahoraBase();
    const previo = error ? null : setTimeout(pedirSiguiente, Math.max(0, resta - 3000));
    // Si ya falló una vez, cada REINTENTO_MS; si no, al vencer (con el siguiente ya pedido). Nunca antes de MINIMO_MS desde el último pedido.
    const t = setTimeout(error ? renovar : alVencer, error ? REINTENTO_MS : Math.max(Math.max(0, resta) + 100, ultimoPedido.current ? MINIMO_MS - (Date.now() - ultimoPedido.current) : 0));
    const alVolver = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - ultimoPedido.current < MINIMO_MS) return;
      if (vence - ahoraBase() < 3000) { clearTimeout(t); void renovar(); }
    };
    document.addEventListener("visibilitychange", alVolver);
    window.addEventListener("online", alVolver);
    window.addEventListener("focus", alVolver);
    return () => {
      vivo = false; clearTimeout(t); if (previo) clearTimeout(previo);
      document.removeEventListener("visibilitychange", alVolver); window.removeEventListener("online", alVolver); window.removeEventListener("focus", alVolver);
    };
  }, [qr, error, fallos, gimnasioId, socioId]);

  useEffect(() => {
    let vivo = true;
    // F0.5: la librería del QR se baja aparte (no pesa en el primer JS del Inicio).
    import("qrcode").then(({ default: QRCode }) => QRCode.toString(qr.codigo, { type: "svg", margin: 1, errorCorrectionLevel: "M" })).then((s) => { if (vivo) setSvg(s); });
    const vence = Date.parse(qr.vence_en);
    const tic = setInterval(() => setQuedan(Math.max(0, Math.ceil((vence - ahoraBase()) / 1000))), 500);
    setQuedan(Math.max(0, Math.ceil((vence - ahoraBase()) / 1000)));
    return () => { vivo = false; clearInterval(tic); };
  }, [qr]);

  const vencido = quedan !== null && quedan <= 0;
  return (
    <section className="tarjeta p-6 text-center space-y-3" data-mi-qr data-codigo={qr.codigo} data-vencido={vencido ? "si" : "no"} aria-label="Tu QR para entrar">
      <p className="titulo text-2xl"><Icono nombre="celular" /> Tu QR para entrar</p>
      {/* Fondo blanco siempre: un lector no lee un QR sobre fondo oscuro. */}
      <div className="mx-auto w-64 max-w-full aspect-square rounded-[var(--radio)] bg-white p-3" aria-hidden
        style={vencido ? { opacity: 0.08 } : undefined}
        dangerouslySetInnerHTML={svg ? { __html: svg } : undefined} />
      {vencido
        ? <p role="alert" className="pildora pildora-rojo whitespace-normal"><Icono nombre="alerta" /> {error ? TEXTO_SIN_SENAL : "Renovando tu QR…"}</p>
        : <p className="texto-suave">Mostralo en la recepción{quedan !== null ? ` · se renueva en ${quedan} s` : ""}</p>}
      {error && !vencido && <p role="alert" className="pildora pildora-rojo whitespace-normal"><Icono nombre="alerta" /> {error}</p>}
    </section>
  );
}
