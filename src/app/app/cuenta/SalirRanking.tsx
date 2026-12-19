"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mensaje } from "@/components/ui/Mensaje";
import { guardarSalirRanking } from "./acciones2";

/** Etapa 13 (llave tv_2): el socio elige si aparece, con nombre e inicial, entre los más constantes del mes en la TV de la sala. */
export function SalirRanking({ socioId, sale }: { socioId: string; sale: boolean }) {
  const router = useRouter();
  const [ocupado, empezar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const cambiar = (nuevo: boolean) => empezar(async () => { const r = await guardarSalirRanking(socioId, nuevo); setError(r.error ?? null); if (!r.error) router.refresh(); });
  return (
    <div className="tarjeta p-4 space-y-3" data-ranking-tv>
      <h2 className="titulo text-xl">Los más constantes de la TV</h2>
      <p className="texto-suave">{sale ? "No aparecés en la TV del gimnasio." : "Si venís seguido, tu nombre y la inicial del apellido pueden salir en la TV del gimnasio."}</p>
      <button type="button" className="boton boton-secundario min-h-13" disabled={ocupado} data-ranking-cambiar onClick={() => cambiar(!sale)}>{sale ? "Volver a aparecer" : "No quiero aparecer"}</button>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
    </div>
  );
}
