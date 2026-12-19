"use client";
import { useEffect, useState, useTransition } from "react";
import { Mensaje } from "@/components/ui/Mensaje";
import { guardarAvisosAppConfig, leerAvisosAppConfig, type AvisosAppConfig as Config } from "./acciones";

const VENCE = [1, 3, 5, 7, 15];
const CLASE = [15, 30, 60, 120];

/** Etapa 15 · C14 (llave app_2): cuándo avisa la app a los socios. Se calcula al abrir la app; solo avisa. Si la llave está apagada, no se dibuja. */
export function AvisosAppConfig({ puedeEditar }: { puedeEditar: boolean }) {
  const [c, setC] = useState<Config | null>(null);
  const [apagada, setApagada] = useState(false);
  const [msj, setMsj] = useState<{ ok?: string; error?: string }>({});
  const [ocupado, empezar] = useTransition();
  useEffect(() => {
    let vivo = true;
    void leerAvisosAppConfig().then((r) => { if (!vivo) return; if (r.config) setC(r.config); else setApagada(true); });
    return () => { vivo = false; };
  }, []);
  if (apagada || !c) return null;
  const guardar = (n: Config) => { setMsj({}); empezar(async () => { const r = await guardarAvisosAppConfig(n); if (r.error) setMsj({ error: r.error }); else { setC(n); setMsj({ ok: "Listo: la app avisa así desde ahora." }); } }); };
  return (
    <section className="tarjeta p-5 sm:p-6 space-y-4" data-avisos-app-config>
      <p className="titulo text-2xl">Avisos en la app del socio</p>
      <p className="texto-suave">Cuándo le avisa la app a cada socio. Solo avisa: no cambia el acceso ni los cobros.</p>
      <div className="space-y-2"><p className="font-semibold">Cuota por vencer: avisar desde</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Días antes del vencimiento">
          {VENCE.map((d) => <button key={d} type="button" className={`pestana ${c.vence_dias === d ? "ring-2 ring-[var(--acento)]" : ""}`} data-vence-dias={d} disabled={!puedeEditar || ocupado} onClick={() => guardar({ ...c, vence_dias: d })}>{d === 1 ? "1 día" : `${d} días`}</button>)}
        </div></div>
      <div className="space-y-2"><p className="font-semibold">Clase por empezar: avisar</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Minutos antes de la clase">
          {CLASE.map((m) => <button key={m} type="button" className={`pestana ${c.clase_minutos === m ? "ring-2 ring-[var(--acento)]" : ""}`} data-clase-min={m} disabled={!puedeEditar || ocupado} onClick={() => guardar({ ...c, clase_minutos: m })}>{m < 60 ? `${m} min antes` : `${m / 60} h antes`}</button>)}
        </div></div>
      <label className="flex items-center gap-3 min-h-11"><input type="checkbox" checked={c.racha_activa} disabled={!puedeEditar || ocupado} data-racha-activa onChange={(e) => guardar({ ...c, racha_activa: e.target.checked })} /> Avisar la racha («llevás N semanas seguidas»)</label>
      {msj.error && <Mensaje tipo="error">{msj.error}</Mensaje>}
      {msj.ok && !msj.error && <Mensaje tipo="exito">{msj.ok}</Mensaje>}
    </section>
  );
}
