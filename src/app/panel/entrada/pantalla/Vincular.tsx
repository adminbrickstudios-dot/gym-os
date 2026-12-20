"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { ajustarPantalla, desvincularPantalla, vincularPantalla } from "./acciones";

export type PantallaVinculada = { id: string; nombre: string; sede: string; vinculada_en: string; reposo_segundos?: number; sonido?: boolean };
const REPOSOS = [3, 5, 8, 12, 20, 30, 60];

export function Vincular({ sedes, pantallas, puedeQuitar }: { sedes: { id: string; nombre: string }[]; pantallas: PantallaVinculada[]; puedeQuitar: boolean }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [codigo, setCodigo] = useState(""); const [sede, setSede] = useState(sedes[0]?.id ?? ""); const [nombre, setNombre] = useState("");
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const resp = (r: { error?: string }, ok: string) => { setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: ok }); if (!r.error) router.refresh(); };
  return (
    <div className="space-y-4">
      <section className="tarjeta p-4 space-y-3" data-vincular-pantalla>
        <h2 className="titulo text-xl">Vincular una pantalla</h2>
        <p className="texto-suave">Abrí <strong>/puerta/pantalla</strong> en el monitor de la puerta: va a mostrar un código de 6 dígitos. Escribilo acá.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1"><span className="etiqueta">Código</span><input className="campo min-h-13" inputMode="numeric" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))} /></label>
          <label className="grid gap-1"><span className="etiqueta">Sede</span><select className="campo min-h-13" value={sede} onChange={(e) => setSede(e.target.value)}>{sedes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></label>
          <label className="grid gap-1"><span className="etiqueta">Nombre <span className="texto-tenue font-normal">(opcional)</span></span><input className="campo min-h-13" maxLength={60} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Monitor de la puerta" /></label>
        </div>
        <button type="button" className="boton boton-principal min-h-13" disabled={ocupado || codigo.length !== 6} data-vincular
          onClick={() => empezar(async () => { const r = await vincularPantalla(codigo, sede, nombre); resp(r, "Listo: la pantalla ya está vinculada."); if (!r.error) { setCodigo(""); setNombre(""); } })}>Vincular</button>
        {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
      </section>
      {pantallas.length > 0 && (
        <ul className="space-y-2" data-pantallas-vinculadas>
          {pantallas.map((p) => (
            <li key={p.id} className="tarjeta p-3 flex flex-wrap items-center justify-between gap-2" data-pantalla={p.id}>
              <span><strong>{p.nombre}</strong> <span className="texto-suave">· {p.sede}</span></span>
              <span className="flex flex-wrap items-center gap-3" data-ajustes-pantalla>
                <label className="flex items-center gap-2"><span className="texto-suave">Vuelve al reposo a los</span>
                  <select className="campo min-h-11" defaultValue={p.reposo_segundos ?? 8} disabled={ocupado} data-reposo onChange={(e) => empezar(async () => resp(await ajustarPantalla(p.id, Number(e.target.value), p.sonido ?? true), "Listo: guardado."))}>{REPOSOS.map((s) => <option key={s} value={s}>{s} s</option>)}</select></label>
                <label className="flex items-center gap-2 min-h-11"><input type="checkbox" defaultChecked={p.sonido ?? true} disabled={ocupado} data-sonido onChange={(e) => empezar(async () => resp(await ajustarPantalla(p.id, p.reposo_segundos ?? 8, e.target.checked), "Listo: guardado."))} /> Suena</label>
              </span>
              {puedeQuitar && <button type="button" className="boton boton-secundario min-h-11" disabled={ocupado} onClick={() => empezar(async () => resp(await desvincularPantalla(p.id), "Pantalla desvinculada."))}>Desvincular</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
