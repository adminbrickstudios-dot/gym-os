import type { Metadata } from "next";
import { conSemaforo } from "@/lib/semaforo";
import Link from "next/link";
import { Encabezado } from "@/components/panel/Marco";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirSeccion, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import { sedeActiva } from "@/lib/panel/sede";
import { llavePrendida } from "@/lib/panel/llaves";
import { ArrastreClases } from "./ArrastreClases";
import { ClaseExtra } from "./ClaseExtra";
import { CancelarDia } from "./CancelarDia";
import { Vacio } from "@/components/ui/Vacio";
import { Icono } from "@/components/ui/Icono";
import { disenoDos } from "@/lib/panel/diseno2";
import { ClasesD2, type BuscaClases } from "./ClasesD2";

export const metadata: Metadata = { title: "Clases" };
type Clase = { clase_id: string; actividad: string; emoji: string | null; color: string | null; inicio: string; fin: string; profe: string | null; profe_id?: string | null;
  cupo: number | null; confirmadas: number; en_espera: number; cancelada: boolean; cancelada_motivo: string | null };

function diaLocal(zona: string, sumar = 0) {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date());
  const d = new Date(`${hoy}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + sumar);
  return d.toISOString().slice(0, 10);
}

export default async function Clases({ searchParams }: { searchParams: Promise<BuscaClases> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const semaforo = await conSemaforo();
    const panel = await contextoPanel();
    exigirSeccion(panel, "clases");
    // Diseño 2: la semana en una grilla con la clase elegida al costado (llave diseno_2). Apagada, la pantalla de siempre.
    if (await disenoDos()) return <ClasesD2 panel={panel} sp={sp} />;
    const zona = panel.gimnasio.zona_horaria;
    const { sede, puedeCambiar } = sedeActiva(panel, sp.sede);
    const dias = Array.from({ length: 7 }, (_, i) => diaLocal(zona, i));
    // clases-de-hoy.png: "Ayer", de solo lectura (con Semáforo).
    const ayer = diaLocal(zona, -1);
    const dia = dias.includes(sp.dia ?? "") || (semaforo && sp.dia === ayer) ? sp.dia! : dias[0];
    const esAyer = dia === ayer;
    // Las clases y el umbral de "Casi lleno" del gimnasio (configuración, 85 % por defecto) en UN viaje.
    const [clases, cfg, activas] = await rpcLote(
      lectura<Clase[]>("clases_del_dia", { p_sede_id: sede.id, p_dia: dia }),
      semaforo ? lectura<{ casi_lleno_pct: number } | null>("config_clases_panel", { p_gimnasio_id: panel.gimnasio.id }, true) : fijo<{ casi_lleno_pct: number } | null>(null),
      // C2 (9/12, llave mejoras_listas): "Tomar presente" recién desde la hora de la clase.
      lectura<string[] | null>("funciones_nuevas_activas", { p_gimnasio_id: panel.gimnasio.id }, true),
    );
    const mejoras = activas?.includes("mejoras_listas") ?? false;
    const c2 = activas?.includes("clases_2") ?? false;
    const gestiona2 = ["dueno", "encargado"].includes(panel.yo.rol) && c2;
    const umbral = cfg?.casi_lleno_pct ?? 85;
    const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
    const nombreDia = (d: string, i: number) => (i === 0 ? "Hoy" : i === 1 ? "Mañana" : new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`)));
    const ahora = Date.now();
    return (
      <>
        <Encabezado icono="calendario" titulo="Clases" bajada={panel.modo_clases === "reserva" ? "Cupos, reservas y lista de espera. Tocá una clase para tomar presente." : "Tocá una clase para tomar presente."}
          accion={<span className="flex flex-wrap gap-2">
            <Link href="/panel/clases/grilla" className="boton">{["dueno", "encargado"].includes(panel.yo.rol) ? "Armar la grilla" : "Ver la grilla"}</Link>
            {["dueno", "encargado"].includes(panel.yo.rol) && (await llavePrendida("clases_2")) && <Link href="/panel/clases/estadisticas" className="boton" data-ir-estadisticas><Icono nombre="tendencia" /> Estadísticas</Link>}
            {activas?.includes("rutinas_2") && <Link href="/panel/clases/mis-clases" className="boton" data-ir-mis-clases><Icono nombre="calendario" /> Mis clases</Link>}
            <Link href="/panel/clases/tv" className="boton" data-ir-tv><Icono nombre="pantalla" /> TV de la sala</Link>
            <Link href="/panel/grados" className="boton" data-ir-grados><Icono nombre="pesa" /> Grados</Link>
          </span>} />
        {gestiona2 && !esAyer && <><ArrastreClases dia={dia} /><div className="mb-4 flex gap-2 flex-wrap"><CancelarDia dia={dia} sedeId={sede.id} /><ClaseExtra gimnasioId={panel.gimnasio.id} sedeId={sede.id} dia={dia} /></div></>}
        {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/clases" />}
        <nav aria-label="Día" className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4">
          {semaforo && (
            <Link href={`/panel/clases?dia=${ayer}${sp.sede ? `&sede=${sp.sede}` : ""}`} aria-current={esAyer ? "page" : undefined} data-dia-ayer
              className={`boton !min-h-12 whitespace-nowrap ${esAyer ? "!border-[var(--acento)]" : "opacity-75"}`}>Ayer</Link>
          )}
          {dias.map((d, i) => (
            <Link key={d} data-dia-destino={d} href={`/panel/clases?dia=${d}${sp.sede ? `&sede=${sp.sede}` : ""}`} aria-current={d === dia ? "page" : undefined}
              className={`boton !min-h-12 whitespace-nowrap first-letter:uppercase ${d === dia ? "!border-[var(--acento)]" : "opacity-75"}`}>{nombreDia(d, i)}</Link>
          ))}
        </nav>
        {clases.length === 0 ? <Vacio icono="calendario" titulo="No hay clases este día" acciones={panel.yo.rol === "dueno" || panel.yo.rol === "encargado" ? <Link href="/panel/clases/grilla" className="boton boton-principal" data-vacio-grilla><Icono nombre="grilla" /> Abrir la grilla</Link> : undefined}>Las clases salen de la grilla de la semana. Si hoy tendría que haber, revisá la grilla.</Vacio> : (
          semaforo ? (
          // Pista Semáforo (clases-de-hoy.png): una tarjeta por clase, con la hora grande, el cupo en una barra y los dos botones.
          <ul className="clases-semaforo" data-clases-semaforo>
            {clases.map((c) => {
              const lleno = c.cupo != null && c.confirmadas >= c.cupo;
              const pasada = new Date(c.fin).getTime() < ahora;
              const enCurso = !pasada && new Date(c.inicio).getTime() <= ahora;
              const ajena = panel.yo.rol === "profe" && (c.profe_id !== undefined ? c.profe_id !== panel.yo.equipo_id : c.profe !== panel.yo.nombre);
              const lleva = c.cupo ? Math.min(100, Math.round((c.confirmadas / c.cupo) * 100)) : 0;
              // "Casi lleno": el umbral del gimnasio (configuracion_gimnasio.casi_lleno_pct), sin estar lleno.
              const casi = !lleno && c.cupo != null && c.cupo > 0 && lleva >= umbral;
              return (
                <li key={c.clase_id} data-clase-id={c.clase_id} data-clase-inicio={c.inicio} data-clase-movible={gestiona2 && !c.cancelada && !pasada ? "" : undefined} draggable={gestiona2 && !c.cancelada && !pasada ? true : undefined} className={`tarjeta clases-semaforo-item ${enCurso ? "es-ahora" : ""} ${c.cancelada || pasada || ajena ? "opacity-55" : ""}`} data-clase={c.clase_id} data-clase-ajena={ajena ? "" : undefined}>
                  <div className="clases-semaforo-arriba">
                    <span className="numero clases-semaforo-hora">{hora(c.inicio)}</span>
                    {c.cancelada ? <span className="pildora">Cancelada</span> : lleno ? <span className="pildora pildora-rojo">Lleno{c.en_espera ? ` · ${c.en_espera} en espera` : ""}</span>
                      : casi ? <span className="pildora pildora-amarillo" data-casi-lleno>Casi lleno</span> : enCurso ? <span className="clases-semaforo-ahora">Ahora</span> : null}
                  </div>
                  <p className="clases-semaforo-actividad"><span aria-hidden><Icono nombre={c.emoji ?? "calendario"} /></span> {c.actividad}</p>
                  <p className="texto-suave">{c.cancelada ? `Cancelada · ${c.cancelada_motivo ?? ""}` : c.profe ? `Prof. ${c.profe}` : "Sin profe asignado"}</p>
                  {!c.cancelada && (
                    <div className="clases-semaforo-cupo">
                      {c.cupo != null && <span className="clases-semaforo-barra" aria-hidden><span style={{ width: `${lleva}%` }} className={lleva >= umbral ? "casi" : ""} /></span>}
                      <span className="font-bold">{c.confirmadas}{c.cupo != null ? ` de ${c.cupo}` : " anotados"}</span>
                    </div>
                  )}
                  {/* Ayer: solo lectura (se ve quién vino; para corregir un presente, la clase de siempre). */}
                  {esAyer && !ajena && !c.cancelada && <Link href={`/panel/clases/${c.clase_id}?ver=anotados`} className="boton boton-suave" data-clase-ayer>Ver quiénes vinieron</Link>}
                  {!esAyer && !ajena && !c.cancelada && (
                    <div className="clases-semaforo-botones">
                      {mejoras && !enCurso && !pasada
                        ? <span className="boton opacity-60 cursor-not-allowed" role="button" aria-disabled="true" data-presente-todavia title={`Se habilita a las ${hora(c.inicio)}`}>Presente desde las {hora(c.inicio)}</span>
                        : <Link href={`/panel/clases/${c.clase_id}`} className={`boton ${enCurso ? "boton-principal" : ""}`}>Tomar presente</Link>}
                      <Link href={`/panel/clases/${c.clase_id}?ver=anotados`} className="boton boton-suave">Anotados</Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          ) : (
          <ul className="space-y-2">
            {clases.map((c) => {
              const lleno = c.cupo != null && c.confirmadas >= c.cupo;
              const pasada = new Date(c.fin).getTime() < ahora;
              // REV-4: el profe ve toda la grilla del día, pero solo abre la lista de sus clases (la base no le deja ver las otras).
              // Por id (la base se lo devuelve al equipo). Con una base sin la migración nueva (profe_id undefined) cae al nombre, como antes.
              const ajena = panel.yo.rol === "profe" && (c.profe_id !== undefined ? c.profe_id !== panel.yo.equipo_id : c.profe !== panel.yo.nombre);
              const estilo = `tarjeta flex items-center gap-4 px-4 py-4 ${ajena ? "" : "hover:bg-[var(--tarjeta-alta)]"} ${c.cancelada || pasada || ajena ? "opacity-55" : ""}`;
              const contenido = (
                <>
                    <span className="numero text-3xl w-20">{hora(c.inicio)}</span>
                    <span className="icono" aria-hidden><Icono nombre={c.emoji ?? "calendario"} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-lg truncate">{c.actividad}</span>
                      <span className="block texto-suave truncate">{c.cancelada ? `Cancelada · ${c.cancelada_motivo ?? ""}` : c.profe ?? "Sin profe asignado"}</span>
                    </span>
                    {!c.cancelada && (
                      <span className={`pildora ${lleno ? "pildora-rojo" : ""}`}>
                        {c.confirmadas}{c.cupo != null ? `/${c.cupo}` : ""}{c.en_espera ? ` · ${c.en_espera} en espera` : ""}
                      </span>
                    )}
                </>
              );
              return (
                <li key={c.clase_id} data-clase-id={c.clase_id} data-clase-inicio={c.inicio} data-clase-movible={gestiona2 && !c.cancelada && !pasada ? "" : undefined} draggable={gestiona2 && !c.cancelada && !pasada ? true : undefined}>
                  {ajena
                    ? <div className={estilo} data-clase-ajena>{contenido}</div>
                    : <Link href={`/panel/clases/${c.clase_id}`} className={estilo}>{contenido}</Link>}
                </li>
              );
            })}
          </ul>
          )
        )}
      </>
    );
  });
}
