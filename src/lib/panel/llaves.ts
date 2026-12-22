import { headers } from "next/headers";
import { esLlaveNormal } from "./llaves-normales";

/** ¿Este gimnasio tiene prendida la llave? (prendidas en los [demo], apagadas en los reales). Las llaves viajan con la dirección
 *  (gimnasio_por_host / gimnasio_por_slug, en el proxy): no suman viajes. Sin cabecera, "no": una llave que no se pudo leer nunca prende lo nuevo.
 *  Es para elegir qué pantalla se dibuja; los permisos los sigue validando cada función de la base. */
export async function llavePrendida(clave: string): Promise<boolean> {
  if (esLlaveNormal(clave)) return true;   // Etapa 18: ya no son llaves, son lo normal (ver llaves-normales.ts)
  return ((await headers()).get("x-gimnasio-llaves") ?? "").split(",").includes(clave);
}
