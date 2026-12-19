"use client";
import { useEffect, useRef, useState } from "react";
import { activarTv, estadoCodigoTv, pedirCodigoTv } from "./acciones";
import { Icono } from "@/components/ui/Icono";

/** Etapa 15 · C17 (llave tv_2): la TV sin autorizar muestra un código de 6 dígitos; el equipo lo escribe en Clases → TV de la sala y la TV queda lista sola. */
export function CodigoTv({ mensajeViejo }: { mensajeViejo: string }) {
  const [codigo, setCodigo] = useState<string | null>(null);
  const [sinCodigo, setSinCodigo] = useState(false);
  const token = useRef<string | null>(null);
  useEffect(() => {
    let vivo = true;
    const pedir = async () => {
      const r: { codigo?: string; token?: string; error?: string } = await pedirCodigoTv().catch(() => ({ error: "sin red" }));
      if (!vivo) return;
      if (r.codigo && r.token) { token.current = r.token; setCodigo(r.codigo); setSinCodigo(false); } else setSinCodigo(true);
    };
    void pedir();
    const id = setInterval(async () => {
      if (!token.current) { void pedir(); return; }
      const r = await estadoCodigoTv(token.current).catch(() => null);
      if (!vivo || !r) return;
      if (r.vinculada) { await activarTv(token.current); window.location.href = "/tv"; }
      else if (r.vencido) { token.current = null; void pedir(); }
    }, 3000);
    return () => { vivo = false; clearInterval(id); };
  }, []);
  return (
    <main className="min-h-dvh grid place-items-center p-6" data-tono="pista">
      <div className="max-w-lg text-center space-y-4" data-tv="sin-autorizar">
        <p className="text-6xl" aria-hidden><Icono nombre="pantalla" /></p>
        <h1 className="titular text-4xl">TV sin autorizar</h1>
        {codigo && !sinCodigo ? (
          <>
            <p className="texto-suave text-lg">Entrá a Clases → TV de la sala y escribí este código:</p>
            <p className="numero text-8xl tracking-widest" data-tv-codigo>{codigo}</p>
          </>
        ) : <p className="texto-suave text-lg">{mensajeViejo}</p>}
      </div>
    </main>
  );
}
