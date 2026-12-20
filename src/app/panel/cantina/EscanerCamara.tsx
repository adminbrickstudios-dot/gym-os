"use client";
// Cámara para el conteo: lee el código de barras con el detector del navegador (sin librerías ni servicios). Si el navegador no lo trae, lo dice.
import { useEffect, useRef, useState } from "react";

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type ConDetector = { BarcodeDetector?: new (o?: { formats: string[] }) => Detector };

export function EscanerCamara({ alLeer }: { alLeer: (codigo: string) => void }) {
  const [abierta, setAbierta] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!abierta) return;
    let vivo = true; let flujo: MediaStream | null = null; let timer: ReturnType<typeof setInterval> | null = null;
    const D = (window as unknown as ConDetector).BarcodeDetector;
    if (!D || !navigator.mediaDevices?.getUserMedia) { setAviso("Este navegador no lee códigos de barras con la cámara: escribí el nombre para buscarlo."); setAbierta(false); return; }
    const detector = new D({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"] });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then((s) => {
      if (!vivo) { s.getTracks().forEach((t) => t.stop()); return; }
      flujo = s;
      if (video.current) { video.current.srcObject = s; void video.current.play(); }
      timer = setInterval(async () => {
        if (!video.current) return;
        const r = await detector.detect(video.current).catch(() => []);
        if (r[0]?.rawValue) { alLeer(r[0].rawValue); setAbierta(false); }
      }, 400);
    }, () => { setAviso("No pude abrir la cámara: revisá el permiso del navegador."); setAbierta(false); });
    return () => { vivo = false; if (timer) clearInterval(timer); flujo?.getTracks().forEach((t) => t.stop()); };
  }, [abierta, alLeer]);
  return (
    <div className="space-y-2" data-escaner>
      <button type="button" className="boton min-h-11" data-escaner-abrir onClick={() => { setAviso(null); setAbierta(!abierta); }}>{abierta ? "Cerrar la cámara" : "Escanear con la cámara"}</button>
      {aviso && <p className="texto-suave text-sm" role="status" data-escaner-aviso>{aviso}</p>}
      {abierta && <video ref={video} className="w-full max-w-sm rounded-[var(--radio)]" muted playsInline aria-label="Cámara para leer el código de barras" />}
    </div>
  );
}
