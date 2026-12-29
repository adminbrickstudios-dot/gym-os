import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { miSocio } from "@/lib/app/socio";
import { intentar } from "@/lib/panel/intentar";
import { rpc } from "@/lib/panel/servidor";
import { frasesDelAnio, type ResumenApp } from "@/lib/app/resumen";
import { MetaPropia } from "./MetaPropia";
import { llavePrendida } from "@/lib/panel/llaves";
import { ProgresoD2, type Fechas } from "./ProgresoD2";
import type { Objetivo } from "@/components/rutinas/Objetivos";
import type { Progreso } from "@/components/rutinas/Progreso";
import type { ProgresoSocio } from "../ProgresoInicio";

export const metadata: Metadata = { title: "Mi año" };

/** FA-14: mis insignias y el resumen de mi año. Todo lo calcula la base de lo que ya pasó; no decide nada sobre la entrada. */
export default async function MiAnio({ searchParams }: { searchParams: Promise<{ socio?: string }> }) {
  const pedido = (await searchParams).socio;
  return intentar(async () => {
    const { g, yo } = await miSocio(pedido);
    if (yo.elegir || !yo.socio) return <p className="texto-suave">Elegí primero <Link href="/app" className="underline">qué socio sos</Link>.</p>;
    const q = yo.socios.length > 1 ? `?socio=${yo.socio.socio_id}` : "";
    const r = await rpc<ResumenApp>("resumen_app_socio", { p_socio_id: yo.socio.socio_id });
    // Ítem 18: el ranking del mes, solo si el gimnasio lo prendió (apagado, la base dice que no: no se muestra).
    const ranking = await rpc<{ puesto: number; nombre: string; visitas: number }[]>("ranking_constancia", { p_gimnasio_id: g.id }).catch(() => null);
    const conObj = await llavePrendida("rutinas_2");
    const [inicioP, objetivosP, ritmoP, marcasP, fechas] = await Promise.all([

      rpc<ProgresoSocio>("progreso_inicio", { p_socio_id: yo.socio.socio_id }).catch(() => null),
      conObj ? rpc<Objetivo[]>("objetivos_de_socio", { p_socio_id: yo.socio.socio_id }).catch(() => null) : null,
      conObj ? rpc<{ objetivo_id: string; texto: string }[]>("ritmo_objetivos", { p_socio_id: yo.socio.socio_id }).catch(() => null) : null,
      rpc<Progreso>("progreso_socio", { p_socio_id: yo.socio.socio_id }).catch(() => null),
      rpc<Fechas>("progreso_fechas", { p_socio_id: yo.socio.socio_id }, { lectura: true }).catch(() => null),
    ]);
    const frases = frasesDelAnio(r.anio);
    const logradas = r.insignias.filter((i) => i.lograda);
    return (
      <div className="space-y-6" data-mi-anio>
        <ProgresoD2 nombre={yo.socio.nombre} inicio={inicioP} objetivos={objetivosP} ritmo={ritmoP} marcas={marcasP} fechas={fechas} zona={yo.zona!} agregar={conObj ? `/app/rutina${q}#objetivos` : null} />
        <Link href={`/app/yo${q}`} className="texto-suave inline-flex min-h-11 items-center">← Volver</Link>
        <h1 className="titular text-[28px]">Mi año {r.anio.anio}</h1>
        <section className="tarjeta p-5 space-y-2" aria-label="Resumen del año" data-resumen-anio>
          {frases.length ? frases.map((f) => <p key={f} className="text-lg">{f}</p>) : <p className="texto-suave text-lg">Todavía no hay entradas este año. Cuando vengas, acá vas a ver cómo te va.</p>}
        </section>
        <section className="space-y-3" aria-label="Insignias">
          <h2 className="titulo text-3xl">Mis insignias <span className="texto-tenue text-xl">{logradas.length}/{r.insignias.length}</span></h2>
          <ul className="grid grid-cols-2 gap-3">
            {r.insignias.map((i) => (
              <li key={i.clave} data-insignia={i.clave} data-lograda={i.lograda ? "si" : "no"} className={`tarjeta p-4 text-center space-y-1 ${i.lograda ? "" : "opacity-60"}`}>
                <span className="text-4xl block" aria-hidden>{i.emoji}</span>
                <span className="block font-semibold">{i.titulo}</span>
                <span className="block texto-suave text-sm">{i.lograda ? "¡Conseguida!" : `${i.avance} de ${i.meta}`}</span>
              </li>
            ))}
          </ul>
        </section>
        <MetaPropia socioId={yo.socio.socio_id} />
        {ranking && ranking.length > 0 && (
          <section className="tarjeta p-5 space-y-2" aria-label="Ranking del mes" data-ranking={ranking.length}>
            <h2 className="titulo text-2xl">Los que más vinieron este mes</h2>
            <ol className="space-y-1">{ranking.map((x) => (
              <li key={`${x.puesto}-${x.nombre}`} className="flex justify-between gap-3"><span><span className="texto-tenue tabular-nums">{x.puesto}.</span> {x.nombre}</span><span className="numero">{x.visitas}</span></li>
            ))}</ol>
          </section>
        )}
      </div>
    );
  });
}
