import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { propsMarca } from "@/lib/marca";
import { traerLanding } from "@/lib/landing";
import { llavePrendida } from "@/lib/panel/llaves";
import { disenoDos } from "@/lib/panel/diseno2";
import { PantallaPuerta } from "./Pantalla";

export const metadata: Metadata = { title: "Pantalla de la puerta", robots: { index: false, follow: false } };

/** Etapa 2 (llave puerta_2) · /puerta/pantalla: el monitor mirando al socio, sin login; se vincula con un código de 6 dígitos. */
export default async function PaginaPuerta() {
  const h = await headers();
  const host = h.get("x-gymos-contexto") === "gimnasio" ? h.get("x-gimnasio-host") : null;
  if (!host || !(await llavePrendida("puerta_2"))) notFound();
  const landing = await traerLanding(host).catch(() => null);
  return <div {...(landing ? propsMarca(landing.marca) : {})}><PantallaPuerta d2={await disenoDos()} /></div>;
}
