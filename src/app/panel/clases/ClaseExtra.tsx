"use client";
// Etapa 17 · clase extra: una clase suelta fuera de la grilla (solo dueño y encargado). Las actividades se piden al abrir, así la pantalla no suma viajes.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { actividadesParaExtra, crearClaseExtra } from "./acciones-2";

export function ClaseExtra({ gimnasioId, sedeId, dia, d2 = false }: { gimnasioId: string; sedeId: string; dia: string; d2?: boolean }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [acts, setActs] = useState<{ id: string; nombre: string }[] | null>(null);
  const [actividad, setActividad] = useState("");
  const [cuando, setCuando] = useState(`${dia}T19:00`);
  const [dur, setDur] = useState(60);
  const [cupo, setCupo] = useState("");
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>({});
  const [ocupado, empezar] = useTransition();
  const abrir = () => {
    setAbierto(true); setMsg({});
    if (!acts) void actividadesParaExtra(gimnasioId).then((r) => { if (r.error) setMsg({ error: r.error }); else { setActs(r.lista ?? []); setActividad(r.lista?.[0]?.id ?? ""); } });
  };
  if (!abierto) return <button type="button" className={d2 ? "d2-pildora d2-toque" : "boton"} onClick={abrir} data-clase-extra-abrir>Clase extra</button>;
  const crear = () => empezar(async () => {
    const r = await crearClaseExtra(sedeId, actividad, cuando, dur, cupo ? Number(cupo) : null);
    if (r.error) setMsg({ error: r.error }); else { setMsg({ ok: "Clase creada." }); router.refresh(); setAbierto(false); }
  });
  return (
    <section className="tarjeta p-4 space-y-3 mb-4" data-clase-extra role="dialog" aria-label="Clase extra">
      <h2 className="titulo text-lg">Clase extra <span className="texto-suave text-base">(fuera de la grilla, una sola vez)</span></h2>
      {acts && acts.length === 0 && <p className="texto-suave">Primero creá una actividad en la grilla.</p>}
      <label className="grid gap-1"><span className="etiqueta">Actividad</span>
        <select className="campo" value={actividad} onChange={(e) => setActividad(e.target.value)} data-extra-actividad>{(acts ?? []).map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}</select></label>
      <label className="grid gap-1"><span className="etiqueta">Día y hora</span><input type="datetime-local" className="campo" value={cuando} onChange={(e) => setCuando(e.target.value)} data-extra-cuando /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1"><span className="etiqueta">Duración (min)</span><input type="number" min={10} max={480} className="campo" value={dur} onChange={(e) => setDur(Number(e.target.value))} data-extra-duracion /></label>
        <label className="grid gap-1"><span className="etiqueta">Cupo (vacío = sin tope)</span><input type="number" min={1} max={500} className="campo" value={cupo} onChange={(e) => setCupo(e.target.value)} data-extra-cupo /></label>
      </div>
      {msg.error && <p role="alert" className="mensaje mensaje-error">{msg.error}</p>}
      <div className="flex gap-2">
        <button type="button" className="boton boton-principal" disabled={ocupado || !actividad} onClick={crear} data-extra-crear>{ocupado ? "Creando…" : "Crear la clase"}</button>
        <button type="button" className="boton" onClick={() => setAbierto(false)}>Cancelar</button>
      </div>
    </section>
  );
}
