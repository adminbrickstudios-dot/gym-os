import { cache } from "react";
import { gimnasioActual } from "@/lib/supabase/servidor";
import { rpcLectura } from "./servidor";

/** Diseño 2: ¿este gimnasio tiene prendida la llave "diseno_2"? (prendida en los [demo], apagada en los reales). Una lectura por pedido (cache de React);
 *  el layout la lanza a la vez que el contexto del panel, así que no suma espera. Si la lectura falla, la respuesta es "no": el panel queda como siempre
 *  (una llave que no se pudo leer nunca prende lo nuevo). */
export const disenoDos = cache(async (): Promise<boolean> => {
  try {
    const g = await gimnasioActual();
    const activas = await rpcLectura<string[] | null>("funciones_nuevas_activas", { p_gimnasio_id: g.id });
    return !!activas?.includes("diseno_2");
  } catch { return false; }
});
