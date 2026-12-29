// Clases con el diseño 2 (molde docs/base/diseno/clases-referencia.html): la semana en una grilla (hora × día) y, al costado, la clase elegida con sus anotados.
// Todo sale de las funciones de siempre (clases_del_dia, lista_clase, config_clases_panel): ningún dato propio. Las acciones (presente, anotar, avisar) siguen en la clase.
import Link from "next/link";
import { ClaseExtra } from "./ClaseExtra";
import { ArrastreClases, CancelarDia, MoverClase } from "./MoverClases";
import { Icono } from "@/components/ui/Icono";
import { sedeActiva } from "@/lib/panel/sede";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { fijo, lectura, lecturaPorCada, rpcLote, type PanelGimnasio } from "@/lib/panel/servidor";
import "@/components/d2/d2.css";

type Clase = { clase_id: string; actividad: string; emoji: string | null; color: string | null; inicio: string; fin: string; profe: string | null; profe_id?: string | null;
  cupo: number | null; confirmadas: number; en_espera: number; cancelada: boolean; cancelada_motivo: string | null };
type Fila = { socio_id: string; nombre: string; estado: string; posicion: number | null; presente: boolean };
import { MenuLista } from "@/components/d2/MenuLista";
export type BuscaClases = { dia?: string; sede?: string; semana?: string; vista?: string; clase?: string; profe?: string };

const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIA = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const sumar = (d: string, n: number) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const diaSemana = (d: string) => new Date(`${d}T12:00:00Z`).getUTCDay();

export async function ClasesD2({ panel, sp }: { panel: PanelGimnasio; sp: BuscaClases }) {
  const zona = panel.gimnasio.zona_horaria;
  const { sede, puedeCambiar } = sedeActiva(panel, sp.sede);
  const gestiona = ["dueno", "encargado"].includes(panel.yo.rol);
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date());
  const FECHA = /^\d{4}-\d{2}-\d{2}$/;
  const base = sp.semana && FECHA.test(sp.semana) ? sp.semana : hoy;
  const lunes = sumar(base, -((diaSemana(base) + 6) % 7));
  const soloHoy = sp.vista === "hoy";
  const siete = Array.from({ length: 7 }, (_, i) => sumar(lunes, i));
  // Todo en UN viaje: la semana, la config y, de yapa, la lista de la próxima clase (la que se elige por defecto; si la elegida es otra, se pide aparte).
  const [clasesSemana, cfg, proxima, listaProxima] = await rpcLote(
    ...siete.map((d) => lectura<Clase[]>("clases_del_dia", { p_sede_id: sede.id, p_dia: d })),
    lectura<{ casi_lleno_pct: number } | null>("config_clases_panel", { p_gimnasio_id: panel.gimnasio.id }, true),
    lectura<{ clase_id: string; inicio: string }[] | null>("clase_proxima", { p_sede_id: sede.id }, true),
    lecturaPorCada<Fila[] | null>("lista_clase", 8, "clase_id", "p_clase_id", false, true),   // tolerante: la lista de la clase de otro profe da error y entonces no se usa
  ).then((r) => [r.slice(0, 7) as unknown as Clase[][], r[7] as unknown as { casi_lleno_pct: number } | null, r[8] as unknown as { clase_id: string }[] | null, r[9] as unknown as Record<string, Fila[] | null> | null] as const);
  const umbral = cfg?.casi_lleno_pct ?? 85;
  const dias = soloHoy ? [hoy] : siete.filter((d, i) => i < 6 || clasesSemana[6].length > 0);
  const delDia = (d: string) => (clasesSemana[siete.indexOf(d)] ?? []).filter((c) => !sp.profe || c.profe === sp.profe);
  const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
  const todas = clasesSemana.flat();
  const profes = [...new Set(todas.map((c) => c.profe).filter((p): p is string => !!p))].sort();
  // Para soloHoy el día puede caer fuera de la semana pedida: se lee su propia semana.
  const visibles = dias.flatMap((d) => delDia(d));
  const horas = [...new Set(visibles.map((c) => hora(c.inicio)))].sort();
  const ahora = Date.now();
  const elegida = visibles.find((c) => c.clase_id === sp.clase)
    ?? visibles.find((c) => !c.cancelada && new Date(c.fin).getTime() >= ahora) ?? visibles[0] ?? null;
  // Etapa 22: día local de un instante y si la clase se puede mover.
  const diaDe = (m: string) => new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date(m));
  const movible = (c: Clase) => gestiona && !c.cancelada && new Date(c.fin).getTime() >= ahora;
  const ajena = (c: Clase) => panel.yo.rol === "profe" && (c.profe_id !== undefined ? c.profe_id !== panel.yo.equipo_id : c.profe !== panel.yo.nombre);
  const [lista] = elegida && !ajena(elegida)
    ? (proxima?.[0]?.clase_id === elegida.clase_id && listaProxima && listaProxima[elegida.clase_id] ? [listaProxima[elegida.clase_id]] as const
      : await rpcLote(lectura<Fila[]>("lista_clase", { p_clase_id: elegida.clase_id })).catch(() => [null] as const))
    : await rpcLote(fijo<Fila[] | null>(null));
  const anotados = (lista ?? []).filter((f) => f.estado !== "espera");
  const espera = (lista ?? []).filter((f) => f.estado === "espera");
  const vinieron = anotados.filter((f) => f.presente).length;
  const estado = (c: Clase) => {
    const lleno = c.cupo != null && c.confirmadas >= c.cupo;
    const pct = c.cupo ? Math.min(100, Math.round((c.confirmadas / c.cupo) * 100)) : 0;
    return { lleno, pct, casi: !lleno && c.cupo != null && c.cupo > 0 && pct >= umbral };
  };
  const q = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const todo = { semana: soloHoy ? undefined : lunes !== sumar(hoy, -((diaSemana(hoy) + 6) % 7)) ? lunes : undefined, vista: soloHoy ? "hoy" : undefined, profe: sp.profe, sede: sp.sede, ...extra };
    for (const [k, v] of Object.entries(todo)) if (v) p.set(k, v);
    const s = p.toString();
    return `/panel/clases${s ? `?${s}` : ""}`;
  };
  const rango = `${Number(lunes.slice(8))}${lunes.slice(5, 7) === sumar(lunes, 5).slice(5, 7) ? "" : ` ${MES[Number(lunes.slice(5, 7)) - 1]}`} al ${Number(sumar(lunes, 5).slice(8))} ${MES[Number(sumar(lunes, 5).slice(5, 7)) - 1]}`;
  const etiquetaDia = (d: string) => `${DIA[diaSemana(d)]} ${Number(d.slice(8))}`;
  const fechaLarga = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, weekday: "short", day: "numeric" }).format(new Date(m)).replace(",", "");

  return (
    <div className="d2 d2-clases" data-d2-pagina data-clases-d2>
      <header className="d2-cab">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h1 className="d2-titulo">Clases <Icono nombre="calendario" /></h1>
          <span className="d2-dia" data-semana-d2>
            <Link href={q({ semana: sumar(lunes, -7) })} aria-label="Semana anterior" data-semana-anterior>‹</Link>
            <b>{soloHoy ? "Hoy" : `Semana del ${rango}`}</b>
            <Link href={q({ semana: sumar(lunes, 7) })} aria-label="Semana siguiente" data-semana-siguiente>›</Link>
          </span>
          <nav className="d2-seg" aria-label="Vista" data-vista-d2>
            <Link href={q({ vista: "hoy", semana: undefined })} aria-current={soloHoy ? "true" : undefined}>Hoy</Link>
            <Link href={q({ vista: undefined })} aria-current={!soloHoy ? "true" : undefined}>Semana</Link>
          </nav>
        </div>
        <div className="d2-der">
          {gestiona && <MenuLista tipo="clases" />}
          {/* Etapa 21: las pantallas de Grados, TV de la sala y Estadísticas se habían quedado sin link al sacar la pantalla clásica. */}
          {gestiona && <Link href="/panel/clases/estadisticas" className="d2-pildora d2-g d2-toque" data-ir-estadisticas><Icono nombre="tendencia" /> Estadísticas</Link>}
          {!gestiona && <Link href="/panel/clases/grilla" className="d2-pildora d2-g d2-toque" data-ir-grilla><Icono nombre="calendario" /> Ver la grilla</Link>}
          <Link href="/panel/clases/tv" className="d2-pildora d2-g d2-toque" data-ir-tv><Icono nombre="pantalla" /> TV de la sala</Link>
          {gestiona && <Link href="/panel/grados" className="d2-pildora d2-g d2-toque" data-ir-grados><Icono nombre="pesa" /> Grados</Link>}
          {profes.length > 0 && (
            <details className="d2-cl-profe" data-filtro-profe>
              <summary className="d2-pill d2-toque"><em>Profe</em> <b>{sp.profe ?? "Todos"}</b> <span className="d2-chev" aria-hidden /></summary>
              <div>
                <Link href={q({ profe: undefined })} aria-current={!sp.profe ? "true" : undefined}>Todos</Link>
                {profes.map((p) => <Link key={p} href={q({ profe: p })} aria-current={sp.profe === p ? "true" : undefined}>{p}</Link>)}
              </div>
            </details>
          )}
          {gestiona && <ClaseExtra d2 gimnasioId={panel.gimnasio.id} sedeId={sede.id} dia={hoy} />}
          {gestiona && <Link href="/panel/clases/grilla" className="d2-pildora d2-p d2-toque" data-nueva-clase><Icono nombre="mas" /> Clase</Link>}
        </div>
      </header>
      {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/clases" />}
      <div className="d2-cl-pos">
        <section className="d2-cl-semana" data-grilla-semana aria-label="Clases de la semana">
          {gestiona && <ArrastreClases />}
          <div className="d2-cl-grid" style={{ gridTemplateColumns: `52px repeat(${dias.length}, minmax(0, 1fr))` }}>
            <span />
            {dias.map((d) => <b key={d} className={`d2-cl-dia ${d === hoy ? "es-hoy" : ""}`}>{etiquetaDia(d)}</b>)}
            {horas.length === 0 && <p className="d2-cl-vacio" style={{ gridColumn: "1 / -1" }}>No hay clases {soloHoy ? "hoy" : "esta semana"}.{gestiona ? <> Armalas en <Link href="/panel/clases/grilla">la grilla</Link>.</> : null}</p>}
            {horas.map((h) => (
              <div key={h} className="d2-cl-fila">
                <b className="d2-cl-hora">{h.replace(/^0/, "")}</b>
                {dias.map((d) => {
                  const cs = delDia(d).filter((c) => hora(c.inicio) === h);
                  return (
                    <div key={d} data-dia-destino={d} className={`d2-cl-celda ${cs.length ? "" : "vacia"}`}>
                      {cs.map((c) => {
                        const e = estado(c);
                        const pasada = new Date(c.fin).getTime() < ahora;
                        return (
                          <Link key={c.clase_id} href={q({ clase: c.clase_id })} data-clase-d2={c.clase_id} data-clase-inicio={c.inicio} data-clase-dia={d} data-clase-movible={movible(c) ? "" : undefined} draggable={movible(c)} aria-current={elegida?.clase_id === c.clase_id ? "true" : undefined}
                            className={`d2-cl-card ${d === hoy ? "es-hoy" : ""} ${c.cancelada || pasada ? "apagada" : ""}`}>
                            <span className="d2-cl-nom"><Icono nombre={c.emoji ?? "calendario"} /> {c.actividad}</span>
                            <span className="d2-cl-sub">{c.cancelada ? "Cancelada" : `${c.profe ?? "Sin profe"} · ${e.lleno ? "LLENA" : c.cupo != null ? `${c.confirmadas}/${c.cupo}` : `${c.confirmadas}`}`}</span>
                            {!c.cancelada && c.cupo != null && <span className="d2-cl-barra" data-estado={e.lleno ? "lleno" : e.casi ? "casi" : "hay"} aria-hidden><i style={{ width: `${e.pct}%` }} /></span>}
                          </Link>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="d2-cl-pie"><span><i className="d2-cl-pt" data-estado="hay" /> hay lugar · <i className="d2-cl-pt" data-estado="casi" /> casi llena · <i className="d2-cl-pt" data-estado="lleno" /> llena</span>
            {gestiona && <span>Mover una clase: arrastrala a otro día, o elegila y tocá «Mover»</span>}</p>
        </section>
        <aside className="d2-cl-lado" data-clase-elegida={elegida?.clase_id ?? ""}>
          {!elegida ? <p className="d2-mu">Elegí una clase para ver quién está anotado.</p> : (() => {
            const e = estado(elegida);
            return (
              <>
                <div className="d2-cl-lado-cab"><h2 className="d2-h2"><Icono nombre={elegida.emoji ?? "calendario"} /> {elegida.actividad} · {hora(elegida.inicio)}</h2><span className="d2-mu">{fechaLarga(elegida.inicio)}{elegida.profe ? ` · ${elegida.profe}` : ""}</span></div>
                <div className="d2-cl-cupo"><b>{elegida.confirmadas}<small>{elegida.cupo != null ? `/${elegida.cupo}` : ""}</small></b>
                  {elegida.cancelada ? <span className="d2-pildora d2-g">Cancelada</span> : e.lleno ? <span className="d2-etq" data-tn="rojo">LLENA</span> : e.casi ? <span className="d2-etq" data-tn="amarillo">CASI LLENA</span> : null}</div>
                {!ajena(elegida) && !elegida.cancelada && (
                  <div className="d2-cl-acc">
                    <Link href={`/panel/clases/${elegida.clase_id}`} className="d2-pildora d2-p d2-toque" data-presente-d2><Icono nombre="ok" /> Tomar presente</Link>
                    <Link href={`/panel/clases/${elegida.clase_id}?ver=anotados`} className="d2-pildora d2-g d2-toque"><Icono nombre="mas" /> Anotar</Link>
                    <Link href={`/panel/clases/${elegida.clase_id}`} className="d2-pildora d2-g d2-toque"><Icono nombre="celular" /> Avisar</Link>
                  </div>
                )}
                {movible(elegida) && <MoverClase key={elegida.clase_id} claseId={elegida.clase_id} cuando={`${diaDe(elegida.inicio)}T${hora(elegida.inicio)}`} />}
                {elegida.cancelada && <p className="d2-mu">Cancelada{elegida.cancelada_motivo ? ` · ${elegida.cancelada_motivo}` : ""}</p>}
                {lista && (
                  <>
                    <h3 className="d2-cl-sec">Anotados · {vinieron} vinieron</h3>
                    <ul className="d2-cl-anot" data-anotados-d2>
                      {anotados.slice(0, 8).map((f) => <li key={f.socio_id}><i className={f.presente ? "vino" : ""} aria-hidden />{f.nombre}</li>)}
                    </ul>
                    {anotados.length > 8 && <p className="d2-mu">+ {anotados.length - 8} más</p>}
                    {anotados.length === 0 && <p className="d2-mu">Todavía no hay nadie anotado.</p>}
                  </>
                )}
                {(espera.length > 0 || elegida.en_espera > 0) && (
                  <p className="d2-cl-espera" data-espera-d2><Icono nombre="reloj" /> <b>Lista de espera · {Math.max(espera.length, elegida.en_espera)}</b><span>si alguien cancela, entra el primero y le avisa</span></p>
                )}
              </>
            );
          })()}
          {gestiona && <CancelarDia key={elegida?.clase_id ?? "hoy"} dia={elegida ? diaDe(elegida.inicio) : hoy} sedeId={sede.id} />}
        </aside>
      </div>
    </div>
  );
}
