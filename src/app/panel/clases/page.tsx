import type { Metadata } from "next";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirSeccion } from "@/lib/panel/servidor";
import { ClasesD2, type BuscaClases } from "./ClasesD2";

export const metadata: Metadata = { title: "Clases" };

/** Clases: la semana en una grilla con la clase elegida al costado (diseño 2, desde la Etapa 18 el único). */
export default async function Clases({ searchParams }: { searchParams: Promise<BuscaClases> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "clases");
    return <ClasesD2 panel={panel} sp={sp} />;
  });
}
