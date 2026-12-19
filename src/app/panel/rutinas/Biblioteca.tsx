"use client";
import { useState, useTransition } from "react";
import { NOMBRE_PRODUCTO } from "@/lib/producto";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { traerPlantilla } from "./acciones2";

export type PlantillaPase = { clave: string; nombre: string; descripcion: string; ejercicios: number; dias: number; ya_traida: boolean };

/** Etapa 10 · «Traer de la biblioteca de Pase»: rutinas listas que se copian al gimnasio con sus ejercicios. */
export function Biblioteca({ plantillas }: { plantillas: PlantillaPase[] }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [buscar, setBuscar] = useState("");
  const norm = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const visibles = plantillas.filter((p) => norm(`${p.nombre} ${p.descripcion}`).includes(norm(buscar.trim())));
  const [msj, setMsj] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  return (
    <section className="space-y-3" data-biblioteca-pase>
      <h2 className="titulo text-3xl">Biblioteca de {NOMBRE_PRODUCTO}</h2>
      <p className="texto-suave">{plantillas.length} rutinas listas para traer a tu gimnasio. Después las editás como cualquier otra, y en cada ejercicio podés pegar el link de tu propio video.</p>
      {plantillas.length > 8 && <input className="campo max-w-md" type="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar: glúteos, casa, fuerza, 3 días…" aria-label="Buscar en la biblioteca" data-buscar-biblioteca />}
      {visibles.length === 0 && <p className="texto-suave">Ninguna rutina coincide con esa búsqueda.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {visibles.map((p) => (
          <li key={p.clave} className="tarjeta p-4 space-y-2" data-plantilla-pase={p.clave}>
            <p className="font-semibold text-lg">{p.nombre}</p>
            <p className="texto-suave">{p.descripcion}</p>
            <p className="texto-suave text-sm">{p.dias} días · {p.ejercicios} ejercicios</p>
            <button type="button" className="boton boton-secundario min-h-13" disabled={ocupado || p.ya_traida} data-traer={p.clave}
              onClick={() => empezar(async () => { const r = await traerPlantilla(p.clave); setMsj(r.error ? { tipo: "error", texto: r.error } : { tipo: "exito", texto: `Listo: «${p.nombre}» ya está en tus rutinas.` }); if (!r.error) router.refresh(); })}>
              {p.ya_traida ? "Ya la tenés" : "Traer a mi gimnasio"}</button>
          </li>
        ))}
      </ul>
      {msj && <Mensaje tipo={msj.tipo}>{msj.texto}</Mensaje>}
    </section>
  );
}
