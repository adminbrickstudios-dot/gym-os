import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Encabezado } from "@/components/panel/Marco";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { intentar } from "@/lib/panel/intentar";
import { llavePrendida } from "@/lib/panel/llaves";
import { sedeActiva } from "@/lib/panel/sede";
import { contextoPanel, exigirRol, exigirSeccion, lectura, rpcLote } from "@/lib/panel/servidor";
import { CopiarSemana } from "./CopiarSemana";

export const metadata: Metadata = { title: "Estadísticas de clases" };
const DIAS = ["", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const PERIODOS = [30, 60, 90] as const;
const suma = (d: string, n: number) => new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)) + n)).toISOString().slice(0, 10);

type Horario = { actividad: string; dow: number; hora: string; clases: number; cupo: number; anotados: number; presentes: number; faltas: number; ocupacion: number | null; sugerencia: "mover" | "llena" | null };
type Datos = { horarios: Horario[]; profes: { profe_id: string | null; profe: string; clases: number; presentes: number }[] };

/** Etapa 8 (llave clases_2): qué clases se llenan y cuáles no, las faltas y los presentes por profe (para pagar). */
export default async function EstadisticasClases({ searchParams }: { searchParams: Promise<{ dias?: string; sede?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "clases");
    exigirRol(panel, ["dueno", "encargado"]);
    if (!(await llavePrendida("clases_2"))) notFound();
    const { sede } = sedeActiva(panel, sp.sede);
    const dias = PERIODOS.find((d) => String(d) === sp.dias) ?? 30;
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria }).format(new Date());
    const [d] = await rpcLote(lectura<Datos>("estadisticas_clases", { p_gimnasio_id: panel.gimnasio.id, p_desde: suma(hoy, -dias), p_hasta: hoy }));
    // Lunes de esta semana y de las próximas tres, para copiar.
    const dow = (new Date(`${hoy}T12:00:00Z`).getUTCDay() + 6) % 7;
    const lunes = Array.from({ length: 5 }, (_, i) => { const v = suma(hoy, -dow + 7 * (i - 1)); return { valor: v, texto: `${v.slice(8, 10)}/${v.slice(5, 7)}` }; });
    const llenas = d.horarios.filter((h) => h.sugerencia === "llena"), vacias = d.horarios.filter((h) => h.sugerencia === "mover");
    return (
      <div className="space-y-8" data-estadisticas-clases>
        <Encabezado icono="tendencia" titulo="Estadísticas de clases" bajada="Qué se llena, qué no y quién dio cuántas clases." volver={{ href: "/panel/clases", texto: "Clases" }} />
        <nav className="flex flex-wrap gap-2" aria-label="Período">{PERIODOS.map((p) => <LinkPanel key={p} href={`/panel/clases/estadisticas?dias=${p}`} className={`pestana ${p === dias ? "pestana-activa" : ""}`}>{p} días</LinkPanel>)}</nav>
        {d.horarios.length === 0 ? (
          <div className="tarjeta p-6" data-estadisticas-vacias><p className="texto-suave">Todavía no hay clases dadas en estos {dias} días. Cuando las haya, acá ves cuáles se llenan.</p></div>
        ) : (
          <>
            {(llenas.length > 0 || vacias.length > 0) && (
              <div className="grid gap-3 sm:grid-cols-2" data-sugerencias>
                {llenas.length > 0 && <section className="tarjeta p-4"><h2 className="titulo text-xl mb-2">Se llenan</h2><ul>{llenas.map((h, i) => <li key={i} className="py-1">{h.actividad} · {DIAS[h.dow]} {h.hora} <span className="numero">({h.ocupacion}%)</span></li>)}</ul><p className="texto-suave mt-2">Pensá en sumar cupo o una clase más.</p></section>}
                {vacias.length > 0 && <section className="tarjeta p-4"><h2 className="titulo text-xl mb-2">Casi vacías</h2><ul>{vacias.map((h, i) => <li key={i} className="py-1">{h.actividad} · {DIAS[h.dow]} {h.hora} <span className="numero">({h.ocupacion}%)</span></li>)}</ul><p className="texto-suave mt-2">Probá moverlas a otro horario.</p></section>}
              </div>
            )}
            <section className="tarjeta p-4 overflow-x-auto"><h2 className="titulo text-xl mb-3">Ocupación por clase y horario</h2>
              <table className="w-full text-left"><thead><tr><th className="py-2 pr-3">Clase</th><th className="pr-3">Horario</th><th className="pr-3 text-right">Clases</th><th className="pr-3 text-right">Ocupación</th><th className="pr-3 text-right">Presentes</th><th className="text-right">Faltas</th></tr></thead>
                <tbody>{d.horarios.map((h, i) => <tr key={i} className="border-t border-[var(--borde)]"><td className="py-2 pr-3">{h.actividad}</td><td className="pr-3">{DIAS[h.dow]} {h.hora}</td><td className="pr-3 text-right numero">{h.clases}</td><td className="pr-3 text-right numero">{h.ocupacion == null ? "—" : `${h.ocupacion}%`}</td><td className="pr-3 text-right numero">{h.presentes}</td><td className="text-right numero">{h.faltas}</td></tr>)}</tbody></table></section>
            <section className="tarjeta p-4"><h2 className="titulo text-xl mb-1">Presentes por profe</h2><p className="texto-suave mb-3">Para pagar: los alumnos que vinieron a las clases de cada uno.</p>
              <ul className="divide-y divide-[var(--borde)]">{d.profes.map((p, i) => <li key={i} className="flex justify-between py-2"><span>{p.profe} <span className="texto-suave">· {p.clases} clases</span></span><span className="numero">{p.presentes} presentes</span></li>)}</ul></section>
          </>
        )}
        <CopiarSemana sedeId={sede.id} lunes={lunes} />
      </div>
    );
  });
}
