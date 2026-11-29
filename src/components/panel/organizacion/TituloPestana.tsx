"use client";
// Pase 2.0 · organización (29/11): dentro de un bloque (/panel/bloque/<entrada>?pestana=), el título de la pantalla es el de su pestaña
// ("Tareas", "Marca y reglas", "Interesados"…), no el que la pantalla tenía sola. Las pestañas las pone el layout (solo con la llave);
// sin la llave o fuera de un bloque, el título es el de siempre.
import { createContext, useContext, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { PestanasDeBloque } from "./PestanasBloque";

const Contexto = createContext<PestanasDeBloque[]>([]);

export function PestanasDelPanel({ bloques, children }: { bloques: PestanasDeBloque[]; children: ReactNode }) {
  return <Contexto.Provider value={bloques}>{children}</Contexto.Provider>;
}

/** La pestaña activa de un bloque, con el mismo criterio que la fila de pestañas. */
export function pestanaActiva(bloque: PestanasDeBloque, pedida: string | null, vista: string | null) {
  return bloque.pestanas.find((p) => p.seccion === pedida)
    ?? (vista === "interesados" ? bloque.pestanas.find((p) => p.seccion === "prospectos") : undefined)
    ?? bloque.pestanas[0];
}

export function TituloPestana({ titulo }: { titulo: string }) {
  const bloques = useContext(Contexto);
  const ruta = usePathname();
  const sp = useSearchParams();
  const clave = /^\/panel\/bloque\/([a-z]+)$/.exec(ruta ?? "")?.[1];
  const bloque = clave ? bloques.find((b) => b.clave === clave) : undefined;
  if (!bloque || bloque.pestanas.length < 2) return <>{titulo}</>;
  return <>{pestanaActiva(bloque, sp.get("pestana"), sp.get("vista"))?.titulo ?? titulo}</>;
}
