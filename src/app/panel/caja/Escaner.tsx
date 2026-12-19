"use client";
// Lee un código de barras con la cámara usando el lector del navegador (Chrome en Android y en algunas compus). Donde no existe, se dice:
// el lector USB o escribir el número funcionan igual en el buscador.
import { useEffect, useRef, useState } from "react";

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

export function Escaner({ alLeer, alCerrar }: { alLeer: (codigo: string) => void; alCerrar: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [sin, setSin] = useState<string | null>(null);
  useEffect(() => {
    const Clase = (window as unknown as { BarcodeDetector?: new () => Detector }).BarcodeDetector;
    if (!Clase || !navigator.mediaDevices?.getUserMedia) { setSin("Este navegador no lee códigos con la cámara. Usá un lector o escribí el número en el buscador."); return; }
    const detector = new Clase();
    let flujo: MediaStream | null = null, vivo = true, reloj: ReturnType<typeof setTimeout> | undefined;
    const mirar = async () => {
      const v = video.current;
      if (!vivo || !v) return;
      const r = v.readyState >= 2 ? await detector.detect(v).catch(() => []) : [];
      if (!vivo) return;
      if (r[0]?.rawValue) { alLeer(r[0].rawValue); return; }
      reloj = setTimeout(mirar, 150);
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((s) => {
        flujo = s;
        if (!vivo) { s.getTracks().forEach((t) => t.stop()); return; }
        if (video.current) { video.current.srcObject = s; video.current.play().catch(() => { /* se cerró antes de empezar */ }); }
        void mirar();
      })
      .catch(() => setSin("No hay cámara disponible (o no diste permiso)."));
    return () => { vivo = false; clearTimeout(reloj); flujo?.getTracks().forEach((t) => t.stop()); };
    // Se abre una sola vez: alLeer cierra la hoja.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="cja-esc" data-escaner>
      {sin ? <p className="cja-mu" role="status">{sin}</p> : <video ref={video} playsInline muted />}
      <button type="button" className="d2-pildora d2-toque" onClick={alCerrar}>Cerrar la cámara</button>
    </div>
  );
}
