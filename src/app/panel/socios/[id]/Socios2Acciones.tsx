"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { consentimientoWhatsapp, transferirSede } from "../acciones-2";

export function Socios2Acciones({ socioId, sedes, sedeActual, puedeMover, acepta }: { socioId: string; sedes: { id: string; nombre: string }[]; sedeActual: string | null; puedeMover: boolean; acepta: boolean }) {
  const [sede, setSede] = useState("");
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const router = useRouter();
  const hecho = (r: { error?: string }) => { if (r.error) setError(r.error); else { setError(null); router.refresh(); } };
  return (
    <div className="space-y-2">
      {error && <p className="text-sm" role="alert" data-socios2-error>{error}</p>}
      <button type="button" className="boton boton-chico" disabled={ocupado} data-consentimiento-boton onClick={() => empezar(async () => hecho(await consentimientoWhatsapp(socioId, !acepta)))}>
        {acepta ? "Sacar el consentimiento de WhatsApp" : "Anotar que aceptó WhatsApp"}</button>
      {puedeMover && sedes.length > 1 && (
        <div className="flex flex-wrap items-end gap-2" data-transferir-sede>
          <label className="grid gap-1"><span className="etiqueta">Pasar a otra sede</span>
            <select className="campo" value={sede} onChange={(e) => setSede(e.target.value)}><option value="">Elegí la sede…</option>{sedes.filter((s) => s.id !== sedeActual).map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></label>
          <input className="campo" placeholder="Motivo (opcional)" maxLength={200} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          <button type="button" className="boton" disabled={ocupado || !sede} data-transferir-confirmar onClick={() => empezar(async () => hecho(await transferirSede(socioId, sede, motivo)))}>Transferir</button>
        </div>
      )}
    </div>
  );
}
