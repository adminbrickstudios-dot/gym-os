"use client";
import { useRef, useState, useTransition } from "react";
import { formatearPesos } from "@/lib/formato";
import { informarPago } from "./acciones";
import { Mensaje } from "@/components/ui/Mensaje";
import { Icono } from "@/components/ui/Icono";

/** Datos para transferir y subir el comprobante. El pago queda pendiente hasta que el gimnasio lo aprueba. */
export function Pagar({ gimnasioId, socioId, monto, datos, secundario = false }: { gimnasioId: string; socioId: string; monto: number | null; datos: { alias: string | null; cbu: string | null; titular: string | null; banco?: string | null }; secundario?: boolean }) {
  const [copiado, setCopiado] = useState<string | null>(null);
  const [estado, setEstado] = useState<{ ok?: boolean; texto?: string }>({});
  const [subiendo, empezar] = useTransition();
  const archivo = useRef<HTMLInputElement>(null);
  const clave = useRef(crypto.randomUUID());   // VD-34: el mismo intento (doble toque) es un solo pago
  // Sin permiso de portapapeles (o sin HTTPS) no se rompe: avisa y el texto queda a la vista para copiarlo a mano.
  const copiar = async (t: string) => {
    try { await navigator.clipboard.writeText(t); setCopiado(t); setTimeout(() => setCopiado(null), 1500); }
    catch { setEstado({ texto: "No se pudo copiar solo. Mantené apretado el texto y copialo." }); }
  };

  const subir = (original: File) => empezar(async () => {
    const { comprobanteLiviano } = await import("@/lib/achicar-cliente");
    const f = await comprobanteLiviano(original);
    if (f.size > 5 * 1024 * 1024) { setEstado({ texto: "El archivo pesa más de 5 MB" }); return; }
    const ext = (f.name.split(".").pop() ?? "jpg").toLowerCase();
    const path = `${gimnasioId}/${socioId}/${crypto.randomUUID()}.${ext}`;
    // Parte 3 (24/11): el cliente de Supabase (auth, realtime, storage: ~180 KB) baja recién al subir el comprobante, no con la app.
    const { crearClienteNavegador } = await import("@/lib/supabase/navegador");
    const { error } = await crearClienteNavegador().storage.from("comprobantes").upload(path, f, { contentType: f.type });
    if (error) { console.error("comprobante: no se pudo subir", error); setEstado({ texto: "No se pudo subir el comprobante. Revisá tu conexión y probá de nuevo; si sigue igual, mostralo en la recepción." }); return; }
    const r = await informarPago(socioId, path, clave.current);
    setEstado(r.error ? { texto: r.error } : { ok: true, texto: "Listo: el gimnasio lo revisa y te habilita." });
  });

  return (
    <section className="tarjeta p-5 space-y-4">
      <p className="titulo text-2xl"><Icono nombre="banco" /> Pagar por transferencia</p>
      {monto != null && <p><span className="numero text-4xl">{formatearPesos(monto)}</span> <span className="texto-suave">por transferencia</span></p>}
      {[["Alias", datos.alias], ["CBU / CVU", datos.cbu]].filter(([, v]) => v).map(([k, v]) => (
        <button key={k} type="button" onClick={() => copiar(v!)} className="boton w-full !justify-between">
          <span className="text-left"><span className="block text-[13px] texto-tenue">{k}</span><span className="block font-semibold break-all">{v}</span></span>
          <span className="text-sm texto-suave">{copiado === v ? <><Icono nombre="ok" /> Copiado</> : <><Icono nombre="lista" /> Copiar</>}</span>
        </button>
      ))}
      {(datos.titular || datos.banco) && <p className="texto-suave text-sm">{[datos.titular && `A nombre de ${datos.titular}`, datos.banco].filter(Boolean).join(" · ")}</p>}
      <input ref={archivo} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && subir(e.target.files[0])} />
      <button type="button" disabled={subiendo || estado.ok} onClick={() => archivo.current?.click()} className={`boton ${secundario ? "" : "boton-principal"} w-full text-lg`}>
        {subiendo ? "Subiendo…" : <><Icono nombre="camara" /> Ya transferí: subir comprobante</>}
      </button>
      {estado.texto && <Mensaje tipo={estado.ok ? "exito" : "error"}>{estado.texto}</Mensaje>}
    </section>
  );
}
