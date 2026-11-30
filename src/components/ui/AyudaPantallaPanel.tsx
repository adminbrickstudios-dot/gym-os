"use client";
// Ítem 1 (29/11): en el panel, dentro de un bloque (/panel/bloque/<x>?pestana=), la ayuda es la de la pantalla de esa pestaña. Aparte de
// AyudaPantalla para que la app del socio no cargue useSearchParams ni ruta-de-siempre en su primer JS.
import { usePathname, useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { rutaDeSiempre } from "@/lib/panel/ruta-de-siempre";
import { AyudaPantalla } from "./AyudaPantalla";

export function AyudaPantallaPanel(props: Omit<ComponentProps<typeof AyudaPantalla>, "ruta">) {
  return <AyudaPantalla {...props} ruta={rutaDeSiempre(usePathname(), useSearchParams().get("pestana"))} />;
}
