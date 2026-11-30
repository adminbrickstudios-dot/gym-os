"use client";
// Vuelta grande 29/11 (JS por ruta): la ventana de la Entrada (VD-1: F2, "/", el lector USB, la barrita y la barra fija) es lo más pesado
// del marco del panel y viajaba en el primer JS de 88 rutas. Ahora se baja aparte, apenas termina de cargar la pantalla (ssr: false): el
// primer JS de cada ruta es más chico y los atajos andan igual a los pocos milisegundos. Lo que hace no cambia.
import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { VentanaEntrada as Ventana } from "./VentanaEntrada";

const VentanaEntrada = dynamic(() => import("./VentanaEntrada").then((m) => m.VentanaEntrada), { ssr: false, loading: () => null });

export function VentanaEntradaDiferida(props: ComponentProps<typeof Ventana>) {
  return <VentanaEntrada {...props} />;
}
