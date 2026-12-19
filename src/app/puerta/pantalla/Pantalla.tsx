"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { esperarPantalla, pedirCodigo, type EstadoPuerta } from "./acciones";

const LLAVE = "puerta-pantalla-token";
function Chips({ chips }: { chips?: { tipo: string; texto: string }[] }) {
  if (!chips?.length) return null;
  return <ul className="flex flex-wrap justify-center gap-3" data-puerta-chips>{chips.map((c) => <li key={c.tipo} data-chip={c.tipo} className="rounded-[var(--radio)] bg-white/25 px-5 py-2 text-3xl font-semibold">{c.texto}</li>)}</ul>;
}

function pitido(estado: string) {
  try {
    const ctx = new AudioContext(); const o = ctx.createOscillator(); const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination); g.gain.value = 0.15;
    o.frequency.value = estado === "pasa" || estado === "pasa_aviso" ? 880 : 220; o.type = estado === "pasa" || estado === "pasa_aviso" ? "sine" : "square";
    o.start(); o.stop(ctx.currentTime + (estado === "pasa" || estado === "pasa_aviso" ? 0.18 : 0.5));
  } catch { /* sin audio: la pantalla sigue igual */ }
}

/** Etapa 2 · el monitor mirando al socio. Sin menú ni botones: un código para vincular, el resultado de la puerta y el reposo. */
export function PantallaPuerta() {
  const [codigo, setCodigo] = useState<string | null>(null);
  const [estado, setEstado] = useState<EstadoPuerta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sinConexion, setSinConexion] = useState<string | null>(null);
  const token = useRef<string | null>(null);
  const visto = useRef<string | null>(null);

  const vincular = useCallback(async () => {
    const r = await pedirCodigo();
    if (r.error || !r.token) { setError(r.error ?? "No se pudo pedir el código."); return; }
    token.current = r.token; window.localStorage.setItem(LLAVE, r.token); setCodigo(r.codigo ?? null); setError(null);
  }, []);

  useEffect(() => {
    token.current = window.localStorage.getItem(LLAVE);
    let vivo = true;
    // Devuelve true si la base contestó bien (entonces se vuelve a esperar de inmediato); false si falló (se reintenta a los 1,5 s).
    const vuelta = async (): Promise<boolean> => {
      if (!vivo) return true;
      if (!token.current) { await vincular(); return false; }
      const r: Awaited<ReturnType<typeof esperarPantalla>> = await esperarPantalla(token.current, visto.current ?? "").catch(() => ({ error: "sin red" }));
      if (!vivo) return true;
      if (r.sinVinculo) { window.localStorage.removeItem(LLAVE); token.current = null; setEstado(null); await vincular(); return false; }
      if (r.error || !r.estado) { setSinConexion(new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })); return false; }
      setSinConexion(null); setEstado(r.estado);
      const u = r.estado.ultimo;
      if (u && u.id !== visto.current) { visto.current = u.id; if (r.estado.sonido) pitido(u.estado); }
      return true;
    };
    // La base espera el cambio (hasta 8 s) y contesta al instante: la pantalla se entera en décimas de segundo. Si falla, reintenta a los 1,5 s.
    void (async () => { while (vivo) { const bien = await vuelta(); if (!bien) await new Promise((x) => setTimeout(x, 1500)); } })();
    return () => { vivo = false; };
  }, [vincular]);

  const pantallaCompleta = () => { if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => {}); };
  const u = estado?.vinculada ? estado.ultimo : null;
  const clase = u?.estado === "pasa" ? "bg-[var(--exito,#16a34a)] text-white" : u?.estado === "pasa_aviso" ? "bg-[var(--aviso,#f59e0b)] text-black"
    : u?.estado === "no_pasa" ? "bg-[var(--peligro,#dc2626)] text-white" : u?.estado === "congelado" ? "bg-[var(--tarjeta-alta,#6b7280)] text-white" : "bg-[var(--fondo)] text-[var(--texto)]";

  return (
    <main onClick={pantallaCompleta} className={`min-h-dvh grid place-items-center p-6 text-center select-none transition-colors duration-200 ${clase}`} data-puerta-pantalla data-estado={u?.estado ?? (estado?.vinculada ? "reposo" : "sin_vincular")}>
      {error && <p role="alert" className="text-2xl" data-puerta-error>{error}</p>}
      {!error && estado && !estado.vinculada && codigo && (
        <div className="space-y-4" data-puerta-codigo-caja>
          <p className="text-2xl">Para vincular esta pantalla, escribí este código en recepción</p>
          <p className="font-bold tracking-[0.3em] text-7xl" data-puerta-codigo>{codigo}</p>
          <p className="text-lg opacity-70">Entrada → Pantalla de la puerta</p>
        </div>
      )}
      {!error && !estado && <p className="text-2xl opacity-70">Conectando…</p>}
      {u?.estado === "pasa" && (
        <div className="space-y-4"><p className="font-bold text-8xl">¡PASÁ!</p><p className="text-5xl" data-puerta-nombre>{u.nombre}</p><Chips chips={u.chips} /></div>
      )}
      {u?.estado === "pasa_aviso" && (
        <div className="space-y-4"><p className="font-bold text-8xl">¡PASÁ!</p><p className="text-5xl" data-puerta-nombre>{u.nombre}</p><Chips chips={u.chips} /></div>
      )}
      {u?.estado === "no_pasa" && <div className="space-y-4"><p className="font-bold text-7xl">UN MOMENTO</p><p className="text-4xl">Acercate a recepción</p></div>}
      {u?.estado === "congelado" && <div className="space-y-4"><p className="font-bold text-6xl">Tu plan está congelado</p><p className="text-4xl">Hablá con recepción</p></div>}
      {!u && estado?.vinculada && (
        <div className="space-y-4" data-puerta-reposo>
          <p className="font-bold text-8xl">¡HOLA!</p>
          {estado.clase_ahora && <p className="text-4xl">Ahora: {estado.clase_ahora}</p>}
          {!!estado.entrenando && estado.entrenando > 0 && <p className="text-3xl opacity-80">{estado.entrenando} {estado.entrenando === 1 ? "persona entrena" : "personas entrenan"} ahora</p>}
          <p className="text-2xl opacity-60">{estado.gimnasio}</p>
        </div>
      )}
      {sinConexion && <p className="fixed bottom-3 inset-x-0 text-sm opacity-70" data-puerta-sin-conexion>sin conexión · última vez {sinConexion}</p>}
    </main>
  );
}
