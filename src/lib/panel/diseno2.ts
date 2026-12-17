import { headers } from "next/headers";

/** Diseño 2: ¿este gimnasio tiene prendida la llave "diseno_2"? (prendida en los [demo], apagada en los reales). La llave viaja con la dirección
 *  (gimnasio_por_host / gimnasio_por_slug, en el proxy): no suma viajes. Sin cabecera, "no": una llave que no se pudo leer nunca prende lo nuevo. */
export async function disenoDos(): Promise<boolean> {
  return (await headers()).get("x-gimnasio-diseno2") === "si";
}
