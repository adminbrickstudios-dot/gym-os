import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado } from "@/components/panel/Marco";
import { Vacio } from "@/components/ui/Vacio";
import { Icono } from "@/components/ui/Icono";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, rpc } from "@/lib/panel/servidor";
import { llavePrendida } from "@/lib/panel/llaves";

export const metadata: Metadata = { title: "Mis clases" };
type Persona = { socio_id: string; nombre: string; estado: string; presente: boolean; posicion: number | null };
type Datos = {
  actual: { id: string; inicio: string; fin: string; cupo: number; actividad: string | null; lista: Persona[] } | null;
  proxima: { id: string; inicio: string; actividad: string | null } | null;
  mes_inicio: string;
  mes: { id: string; inicio: string; fin: string; cancelada: boolean; actividad: string | null; anotados: number; presentes: number }[];
};

/** App del profe (etapa 15 · C11d, llave rutinas_2): la clase de ahora con su lista y las clases del mes. Cada profe ve solo las suyas. */
export default async function MisClases({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "clases");
    exigirRol(panel, ["dueno", "encargado", "profe"]);
    if (!(await llavePrendida("rutinas_2"))) return <Encabezado icono="calendario" titulo="Mis clases" volver={{ href: "/panel/clases", texto: "Clases" }} bajada="Esta función no está prendida en tu gimnasio." />;
    const mes = /^\d{4}-\d{2}$/.test(sp.mes ?? "") ? `${sp.mes}-01` : null;
    const d = await rpc<Datos>("mis_clases_profe", { p_gimnasio_id: panel.gimnasio.id, p_mes: mes });
    const zona = panel.gimnasio.zona_horaria;
    const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
    const dia = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, weekday: "short", day: "numeric" }).format(new Date(m));
    const base = new Date(`${d.mes_inicio}T12:00:00Z`);
    const otro = (n: number) => { const x = new Date(base); x.setUTCMonth(x.getUTCMonth() + n); return x.toISOString().slice(0, 7); };
    const nombreMes = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" }).format(base);
    return (
      <>
        <Encabezado icono="calendario" titulo="Mis clases" volver={{ href: "/panel/clases", texto: "Clases" }} bajada="Tu clase de ahora con quiénes están anotados, y las clases del mes." />
        <div className="space-y-10">
          {d.actual ? (
            <section className="tarjeta p-5 space-y-3" data-clase-actual={d.actual.id}>
              <h2 className="titulo text-3xl"><Icono nombre="reloj" /> Ahora: {d.actual.actividad ?? "Clase"} · {hora(d.actual.inicio)}</h2>
              {d.actual.lista.length === 0 ? <p className="texto-suave">Todavía no hay nadie anotado.</p> : (
                <ul className="space-y-1">{d.actual.lista.map((p) => (
                  <li key={p.socio_id} className="flex items-center gap-3 min-h-[44px]" data-anotado>
                    <span className="flex-1 min-w-0 truncate font-semibold">{p.nombre}</span>
                    {p.estado === "espera" && <span className="pildora pildora-amarillo">En espera{p.posicion ? ` ${p.posicion}` : ""}</span>}
                    {p.presente ? <span className="pildora pildora-verde"><Icono nombre="ok" /> Presente</span> : <span className="pildora">Falta</span>}
                  </li>))}</ul>)}
              <Link href={`/panel/clases/${d.actual.id}`} className="boton boton-principal" data-tomar-presente>Tomar presente</Link>
            </section>
          ) : d.proxima ? (
            <p className="tarjeta p-4" data-clase-proxima>Tu próxima clase de hoy: <strong>{d.proxima.actividad ?? "Clase"}</strong> a las {hora(d.proxima.inicio)}. <Link href={`/panel/clases/${d.proxima.id}`} className="underline">Abrirla</Link></p>
          ) : <p className="texto-suave" data-sin-clase-ahora>No tenés una clase en este momento.</p>}
          <section className="space-y-3" data-clases-del-mes={d.mes.length}>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="titulo text-3xl capitalize flex-1">{nombreMes}</h2>
              <Link href={`/panel/clases/mis-clases?mes=${otro(-1)}`} className="boton boton-chico" aria-label="Mes anterior"><Icono nombre="izquierda" /></Link>
              <Link href={`/panel/clases/mis-clases?mes=${otro(1)}`} className="boton boton-chico" aria-label="Mes siguiente"><Icono nombre="derecha" /></Link>
            </div>
            {d.mes.length === 0 ? <Vacio icono="calendario" titulo="Sin clases este mes">No tenés clases asignadas en este mes.</Vacio> : (
              <ul className="space-y-2">{d.mes.map((c) => (
                <li key={c.id}><Link href={`/panel/clases/${c.id}`} className="tarjeta flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 min-h-[56px]">
                  <span className="font-semibold capitalize">{dia(c.inicio)} · {hora(c.inicio)}</span>
                  <span className="flex-1 min-w-0 truncate">{c.actividad ?? "Clase"}</span>
                  {c.cancelada ? <span className="pildora pildora-rojo">Cancelada</span> : <span className="texto-suave text-sm">{c.anotados} {c.anotados === 1 ? "anotado" : "anotados"} · {c.presentes} {c.presentes === 1 ? "presente" : "presentes"}</span>}
                </Link></li>))}</ul>)}
          </section>
        </div>
      </>
    );
  });
}
