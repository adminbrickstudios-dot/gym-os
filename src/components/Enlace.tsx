import Link from "next/link";
import type { ComponentProps } from "react";
import { direccionFinal } from "@/lib/panel/organizacion";

/** El link de la app (Etapa 23 · velocidad): va directo a la dirección final (sin el 307 del proxy) y no precarga por estar a la vista:
 *  cada precarga es un viaje con `contexto_pantalla`. Las secciones del menú las precarga NavegacionD2, de a una. */
export default function Enlace({ href, prefetch = false, ...resto }: ComponentProps<typeof Link>) {
  return <Link href={typeof href === "string" ? direccionFinal(href) : href} prefetch={prefetch} {...resto} />;
}
