/* eslint-disable react-hooks/refs -- los pendientes del «Deshacer» viven en un ref y solo se leen en los manejadores, nunca para dibujar */
"use client";
// Diseño 2 · Para hacer hoy (docs/base/diseno/para-hacer-hoy.png + para-hacer-hoy-referencia.html). Solo con la llave diseno_2.
// Los mismos datos y las mismas acciones que ListaHoy (cobrar, avisar por wa.me, aprobar, tildar, deshacer, «¿Qué te dijo?»): cambia el armado.
// Grupos con su número y su plata, el mensaje del que está elegido al costado, y "Plata recuperada hoy". WhatsApp solo por wa.me, de a uno.
import { useCallback, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/Enlace";
import { BotonCobrar } from "@/components/panel/cobrar/BotonCobrar";
import { NombreSocio } from "@/components/panel/NombreSocio";
import { Icono } from "@/components/ui/Icono";
import { formatearPesos } from "@/lib/formato";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { marcarAvisado } from "../avisos/acciones";
import { aprobar } from "../transferencias/acciones";
import { marcarTarea } from "../tareas/acciones";
import { NuevaTarea } from "../tareas/Tareas";
import { anotarRespuesta, deshacerUltimoHecho, guardarNoMolestar, tildarHecho, type Respuesta } from "./acciones";
import type { ExtraHoy, FilaHoy, HechoHoy } from "./ListaHoy";

export type PersonaTarea = { id: string; nombre: string; yo?: boolean; rol?: string };
type Tipo = FilaHoy["tipo"];
type Filtro = Tipo | "todo" | "hechos";

const GRUPOS: { tipo: Tipo; titulo: string; icono: string }[] = [
  { tipo: "cobrar", titulo: "Cobrar", icono: "plata" }, { tipo: "vencen", titulo: "Avisar", icono: "mensaje" }, { tipo: "transferencias", titulo: "Aprobar", icono: "banco" },
  { tipo: "interesados", titulo: "Contestar", icono: "hoja" }, { tipo: "tareas", titulo: "Tareas del equipo", icono: "lista" },
];
const CHIPS: { f: Filtro; nombre: string; icono: string }[] = [
  { f: "cobrar", nombre: "Cobrar", icono: "plata" }, { f: "vencen", nombre: "Avisar", icono: "mensaje" }, { f: "transferencias", nombre: "Aprobar", icono: "banco" },
  { f: "interesados", nombre: "Contestar", icono: "hoja" }, { f: "tareas", nombre: "Equipo", icono: "lista" },
];
const PLAZO_DESHACER = 5000;
type Pendiente = { clave: string; texto: string; fn: () => Promise<{ error?: string }>; timer: ReturnType<typeof setTimeout> };
const OPCIONES: [Respuesta["resultado"], string, string][] = [["va_a_pagar", "Va a pagar el…", "calendario"], ["respondio", "Respondió", "mensaje"], ["no_contesto", "No contestó", "reloj-arena"], ["se_da_de_baja", "Se da de baja", "salir"]];

/** «Jueves 10/12», como en el molde. */
function fechaCorta(zona: string): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("es-AR", { timeZone: zona, weekday: "long", day: "numeric", month: "numeric" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.weekday} ${p.day}/${p.month}`;
}

/** Qué mensaje es: por la razón del aviso que arma la base (por_vencer, vencido, no_viene). */
type Clase = "vence" | "debe" | "extra";
const claseDe = (f: FilaHoy): Clase | null => (f.tipo === "cobrar" || f.avisoClave === "vencido" ? "debe" : f.avisoClave === "no_viene" ? "extra" : f.tipo === "vencen" ? "vence" : null);
const CLASES: [Clase, string][] = [["vence", "Vence hoy"], ["debe", "Debe"], ["extra", "Te extrañamos"]];

function tonoEtiqueta(e: string): "azul" | "amarillo" | "rojo" | "gris" {
  if (e.startsWith("prometió")) return "azul";
  if (e === "de ayer") return "amarillo";
  if (e.startsWith("avisado")) return "gris";
  return "rojo";
}

export function ListaHoyD2({ filas, total, hechos, zona, extra, puedeAjustar = false, equipo, hoy, socioId, gimnasio, primerMes, mas }: {
  mas?: ReactNode;
  filas: FilaHoy[]; total: number; hechos: HechoHoy[]; zona: string; extra?: ExtraHoy; puedeAjustar?: boolean; equipo: PersonaTarea[]; hoy: string;
  socioId?: string | null; gimnasio: string; primerMes?: ReactNode;
}) {
  const router = useRouter();
  const [filtro, setFiltro] = useState<Filtro>("todo");
  const [de, setDe] = useState<"todos" | "yo" | "recepcion" | "dueno">("todos");
  const [msj, setMsj] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const [nueva, setNueva] = useState(!!socioId);
  const [elegida, setElegida] = useState<string | null>(null);
  const [escribiendo, setEscribiendo] = useState(false);
  const [texto, setTexto] = useState<Record<string, string>>({});
  const [avisando, setAvisando] = useState<number | null>(null);
  const [saliendo, setSaliendo] = useState<Set<string>>(new Set());
  const [idas, setIdas] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState<{ clave: string; texto: string; firme?: boolean } | null>(null);
  const [aprobando, setAprobando] = useState<string | null>(null);
  const pendientes = useRef(new Map<string, Pendiente>());
  const sacar = (set: Set<string>, clave: string) => { const n = new Set(set); n.delete(clave); return n; };
  const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));

  const mandar = useCallback(async (p: Pendiente) => {
    pendientes.current.delete(p.clave);
    setAviso((a) => (a?.clave === p.clave ? null : a));
    const r = await p.fn().catch((e: Error) => ({ error: e.message }));
    if (r.error) { setMsj(r.error); setIdas((s) => sacar(s, p.clave)); setSaliendo((s) => sacar(s, p.clave)); }
    else empezar(() => router.refresh());
  }, [router]);
  useEffect(() => {
    const todo = () => { for (const p of [...pendientes.current.values()]) { clearTimeout(p.timer); void mandar(p); } };
    window.addEventListener("pagehide", todo);
    return () => { window.removeEventListener("pagehide", todo); todo(); };
  }, [mandar]);
  useEffect(() => { if (!aviso?.firme) return; const t = setTimeout(() => setAviso(null), 4000); return () => clearTimeout(t); }, [aviso]);

  const resolver = (f: FilaHoy, textoAviso: string, fn: () => Promise<{ error?: string }>) => {
    setMsj(null);
    setSaliendo((s) => new Set(s).add(f.clave));
    setTimeout(() => { if (pendientes.current.has(f.clave)) setIdas((s) => new Set(s).add(f.clave)); }, 220);
    const p: Pendiente = { clave: f.clave, texto: textoAviso, fn, timer: setTimeout(() => void mandar(p), PLAZO_DESHACER) };
    pendientes.current.set(f.clave, p);
    setAviso({ clave: f.clave, texto: textoAviso });
    navigator.vibrate?.(15);
  };
  const deshacer = () => {
    const p = aviso && pendientes.current.get(aviso.clave);
    if (!p) return;
    clearTimeout(p.timer); pendientes.current.delete(p.clave);
    setIdas((s) => sacar(s, p.clave)); setSaliendo((s) => sacar(s, p.clave)); setAviso(null);
  };
  const aprobarYa = async (f: FilaHoy) => {
    setMsj(null); setAprobando(f.clave);
    const r = await aprobar(f.pagoId!).catch((e: Error) => ({ error: e.message }));
    setAprobando(null);
    if (r.error) { setMsj(r.error); return; }
    setSaliendo((s) => new Set(s).add(f.clave));
    setTimeout(() => setIdas((s) => new Set(s).add(f.clave)), 220);
    setAviso({ clave: f.clave, texto: `Aprobada: ${f.nombre ?? f.titulo}`, firme: true });
    navigator.vibrate?.(15);
    empezar(() => router.refresh());
  };
  const hacer = (fn: () => Promise<{ error?: string }>) => empezar(async () => { setMsj(null); const r = await fn(); if (r.error) setMsj(r.error); else router.refresh(); });

  const deQuien = (f: FilaHoy) => de === "todos" || f.tipo !== "tareas" || !f.de || (de === "yo" ? f.de.mia : f.de.para_rol === de);
  const visibles = filas.filter((f) => !idas.has(f.clave) && deQuien(f));
  const cuenta = (t: Tipo) => visibles.filter((f) => f.tipo === t).length;
  const montoDe = (t: Tipo) => visibles.filter((f) => f.tipo === t).reduce((a, f) => a + f.monto, 0);
  const resueltas = hechos.length + idas.size;
  const entradas = filas.length + resueltas;
  const pct = entradas ? Math.round((resueltas / entradas) * 100) : 0;
  const recuperado = Number(extra?.recuperado ?? 0);
  const textoDe = (f: FilaHoy) => texto[f.clave] ?? f.mensaje ?? "";
  const linkDe = (f: FilaHoy) => linkWhatsappSocio(f.telefono, textoDe(f));
  const conMensaje = visibles.filter((f) => (f.tipo === "vencen" || f.tipo === "cobrar" || f.tipo === "interesados") && f.telefono);
  const sel = useMemo(() => visibles.find((f) => f.clave === elegida) ?? conMensaje.find((f) => f.tipo === "vencen") ?? conMensaje[0] ?? null, [visibles, elegida, conMensaje]);
  const aAvisar = visibles.filter((f) => f.tipo === "vencen" && linkDe(f));
  const avisar = (f: FilaHoy) => {
    const link = linkDe(f);
    if (!link) return;
    window.open(link, "_blank", "noopener,noreferrer");
    if (f.socioId && f.avisoReferencia) resolver(f, `Avisado: ${f.nombre ?? f.titulo}`, () => marcarAvisado(f.socioId!, f.avisoClave ?? "por_vencer", f.avisoReferencia!));
  };
  const grupos = GRUPOS.filter((g) => (filtro === "todo" || filtro === g.tipo) && (cuenta(g.tipo) > 0 || g.tipo === "tareas" || filtro === g.tipo));
  const hayAlgo = grupos.some((g) => cuenta(g.tipo) > 0);

  const fila = (f: FilaHoy) => {
    const wa = linkDe(f);
    const nombre = f.nombre ?? f.titulo;
    const boton = (() => {
      if (f.href) return <Link href={f.href} className="d2-pildora d2-g d2-toque" data-avisar-clase>Avisar</Link>;
      if (f.tipo === "cobrar" && f.socioId && f.cobrar) return <BotonCobrar socioId={f.socioId} origen="otro" cuota className="d2-pildora d2-g d2-toque">Cobrar</BotonCobrar>;
      if (f.tipo === "vencen") return wa ? <button type="button" className="d2-pildora d2-p d2-toque" onClick={(e) => { e.stopPropagation(); avisar(f); }} data-whatsapp-hoy>WhatsApp</button>
        : (f.cobrar && f.socioId ? <BotonCobrar socioId={f.socioId} origen="otro" cuota className="d2-pildora d2-g d2-toque">Cobrar</BotonCobrar> : <span />);
      if (f.tipo === "transferencias" && f.pagoId) return f.coincide
        ? <button type="button" className="d2-pildora d2-g d2-toque" disabled={aprobando === f.clave} onClick={() => void aprobarYa(f)} data-aprobar-hoy>{aprobando === f.clave ? "Aprobando…" : "Aprobar"}</button>
        : <Link href="/panel/transferencias" className="d2-pildora d2-g d2-toque" data-revisar-hoy>Revisar</Link>;
      if (f.tipo === "interesados") return wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="d2-pildora d2-p d2-toque">Seguir</a> : <span />;
      if (f.tipo === "tareas" && f.tareaId) return <button type="button" className="d2-pildora d2-g d2-toque" onClick={() => resolver(f, `Hecha: ${f.titulo}`, () => marcarTarea(f.tareaId!, true))} data-tarea-hecha>Hecho</button>;
      return <span />;
    })();
    const manual = f.manual && extra;
    return (
      <div key={f.clave} className={`d2-hf${sel?.clave === f.clave ? " d2-sel" : ""}${saliendo.has(f.clave) ? " fila-se-va" : ""}`} data-fila-hoy={f.tipo} data-clave={f.clave}
        onClick={() => { if (conMensaje.includes(f)) { setElegida(f.clave); setEscribiendo(false); } }}>
        {manual
          ? <label className="d2-cb-toque" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="d2-cb" aria-label={`Hecho: ${f.titulo}`}
              onChange={() => resolver(f, `Hecho: ${f.nombre ?? f.titulo}`, () => tildarHecho(f.clave, f.nombre ?? f.titulo))} data-tildar-hoy /></label>
          : <span className="d2-cb" aria-hidden />}
        <b className="d2-hn">{f.socioId ? <NombreSocio id={f.socioId} className="hover:underline">{nombre}</NombreSocio> : nombre}</b>
        <span className="d2-hw">{f.motivo ?? f.linea}{f.linea && f.motivo && f.linea !== f.motivo ? ` · ${f.linea}` : ""}
          {f.etiquetas?.map((e) => { const t = tonoEtiqueta(e); return t === "gris" ? <span key={e} className="d2-hw-av"> · {e}</span> : <span key={e} className="d2-tg2" data-tono={t}>{e.startsWith("prometió") ? <Icono nombre="calendario" /> : null} {e}</span>; })}
        </span>
        <span className="d2-hm">{f.monto > 0 ? formatearPesos(f.monto) : "—"}</span>
        <span className="d2-hb">{boton}</span>
      </div>
    );
  };

  const enlaceGrupo = (g: Tipo) => {
    const n = cuenta(g);
    if (g === "vencen" && aAvisar.length > 1) {
      return avisando == null
        ? <button type="button" className="d2-ver" onClick={() => { setAvisando(0); avisar(aAvisar[0]); }} data-avisar-varios={aAvisar.length}>Avisar a los {aAvisar.length}</button>
        : avisando + 1 < aAvisar.length
          ? <button type="button" className="d2-ver" onClick={() => { const i = avisando + 1; setAvisando(i); avisar(aAvisar[i]); }} data-avisar-siguiente>Siguiente: {aAvisar[avisando + 1].nombre}</button>
          : <span className="d2-ver">Listo: los {aAvisar.length} avisados</span>;
    }
    if (g === "tareas") return <button type="button" className="d2-ver" onClick={() => setNueva(true)}>+ Agregar</button>;
    if (filtro === "todo" && n > 0 && g !== "vencen") return <button type="button" className="d2-ver" onClick={() => setFiltro(g)}>Ver los {n}</button>;
    return null;
  };

  const primerNombre = (sel?.nombre ?? sel?.titulo ?? "").replace(/^Visitante · /, "").split(" ")[0];
  const ultimoAviso = sel?.socioId ? extra?.avisados.find((a) => a.socio_id === sel.socioId) : undefined;
  const deshacible = hechos.find((h) => h.puedo_deshacer);

  return (
    <div className="d2-hoy" data-d2-pagina data-para-hacer-hoy data-hoy-d2 data-en-juego={total}>
      <header className="d2-cab">
        <div className="min-w-0">
          <p className="d2-fecha first-letter:uppercase">{fechaCorta(zona)} · ordenado por plata en juego</p>
          <h1 className="d2-titulo">Para hacer hoy <Icono nombre="ok" /></h1>
        </div>
        <div className="d2-der">
          <span className="d2-prog" data-resueltas={resueltas}>Hiciste {resueltas} de {entradas} <span className="d2-bar"><i style={{ width: `${pct}%` }} /></span></span>
          {extra && filas.some((f) => f.tipo === "tareas") && (
            <label className="d2-pill"><em>De</em>
              <select value={de} onChange={(e) => setDe(e.target.value as typeof de)} aria-label="Tareas de" data-filtro-de>
                <option value="todos">Todos</option><option value="yo">Yo</option><option value="recepcion">Recepción</option><option value="dueno">Dueño</option>
              </select>
            </label>
          )}
          {mas}
          <button type="button" className="d2-pildora d2-p d2-toque" onClick={() => setNueva((v) => !v)} data-nueva-tarea-d2>+ Tarea</button>
          <span className="d2-hueco-campana" aria-hidden />
          <Link href="/panel/ayuda" className="d2-red d2-o d2-toque" aria-label="Ayuda" data-ayuda-redonda>?</Link>
        </div>
      </header>

      <nav className="d2-chips" aria-label="Filtrar" data-filtros-hoy>
        <button type="button" className="d2-chip d2-toque" aria-pressed={filtro === "todo"} onClick={() => setFiltro("todo")} data-filtro-hoy="todo">Todo <em data-cuenta-hoy>{visibles.length}</em></button>
        {CHIPS.map((c) => (
          <button key={c.f} type="button" className="d2-chip d2-toque" aria-pressed={filtro === c.f} onClick={() => setFiltro(c.f)} data-filtro-hoy={c.f}><Icono nombre={c.icono} /> {c.nombre} <em data-cuenta-hoy>{cuenta(c.f as Tipo)}</em></button>
        ))}
        <button type="button" className="d2-chip d2-toque" aria-pressed={filtro === "hechos"} onClick={() => setFiltro("hechos")} data-filtro-hoy="hechos"><Icono nombre="ok" /> Hechos hoy <em>{hechos.length}</em></button>
      </nav>
      {msj && <p role="alert" className="mensaje mensaje-error">{msj}</p>}
      {nueva && <div className="d2-nueva"><NuevaTarea equipo={equipo as never} hoy={hoy} socio={null} abierta /></div>}

      <div className="d2-g2">
        <section className="d2-lista" aria-label="Lo que falta">
          {filtro === "hechos" ? (
            <>
              <div className="d2-gt"><Icono nombre="ok" /> <b>HECHOS HOY</b> {hechos.length}</div>
              {hechos.length === 0 ? <p className="d2-vacio" data-hoy-vacio>Todavía nada.</p> : hechos.map((h) => (
                <div key={`${h.referencia}-${h.en}`} className="d2-hf d2-hecho"><span className="d2-cb d2-ok" aria-hidden /><b className="d2-hn">{h.texto}</b><span className="d2-hw">{h.quien ?? "—"}</span><span className="d2-hm">{hora(h.en)}</span><span /></div>
              ))}
              {deshacible && <button type="button" className="d2-pildora d2-g d2-toque" disabled={ocupado} onClick={() => hacer(deshacerUltimoHecho)} data-deshacer-ultimo>Deshacer el último</button>}
            </>
          ) : !hayAlgo ? <p className="d2-vacio" data-hoy-vacio>Nada por hacer acá. <Icono nombre="estrella" /></p> : grupos.map((g) => {
            const xs = visibles.filter((f) => f.tipo === g.tipo);
            if (xs.length === 0 && g.tipo !== "tareas") return null;
            const m = montoDe(g.tipo);
            return (
              <div key={g.tipo} className="d2-grupo" data-grupo-hoy={g.tipo}>
                <div className="d2-gt"><Icono nombre={g.icono} /> <b>{g.titulo.toUpperCase()}</b> {xs.length}{m > 0 ? ` · ${formatearPesos(m)}` : ""}{enlaceGrupo(g.tipo)}</div>
                {xs.map(fila)}
              </div>
            );
          })}
        </section>

        <aside className="d2-msg" aria-label="Mensaje" data-mensaje-hoy>
          {sel ? (
            <>
              <div className="d2-tt"><h2>Mensaje para {primerNombre}</h2><span>{sel.motivo ?? sel.linea}{sel.linea && sel.motivo !== sel.linea ? ` · ${sel.linea}` : ""}</span></div>
              <div className="d2-pl">
                {claseDe(sel) ? CLASES.map(([c, nombre]) => {
                  const otro = conMensaje.find((f) => claseDe(f) === c);
                  return <button key={c} type="button" aria-current={!escribiendo && claseDe(sel) === c ? "true" : undefined} disabled={!otro} onClick={() => { if (otro) { setElegida(otro.clave); setEscribiendo(false); } }} data-clase-mensaje={c}>{nombre}</button>;
                }) : <span aria-current={!escribiendo ? "true" : undefined}>{sel.tipo === "interesados" ? "Interesado" : sel.motivo ? sel.motivo.charAt(0).toUpperCase() + sel.motivo.slice(1) : "Aviso"}</span>}
                <button type="button" aria-current={escribiendo ? "true" : undefined} onClick={() => setEscribiendo((v) => !v)} data-escribir-hoy><Icono nombre="lapiz" /> Escribir</button>
              </div>
              <div className="d2-wa">
                {escribiendo
                  ? <textarea className="d2-bub d2-edit" rows={5} value={textoDe(sel)} onChange={(e) => setTexto((t) => ({ ...t, [sel.clave]: e.target.value }))} aria-label="Mensaje" data-mensaje-texto />
                  : <div className="d2-bub" data-mensaje-texto>{textoDe(sel) || "Sin mensaje armado para este caso."}<small>se abre en WhatsApp</small></div>}
              </div>
              {linkDe(sel)
                ? <button type="button" className="d2-big2 d2-toque" onClick={() => (sel.tipo === "vencen" ? avisar(sel) : window.open(linkDe(sel)!, "_blank", "noopener,noreferrer"))} data-abrir-whatsapp><Icono nombre="mensaje" /> Abrir WhatsApp con este mensaje</button>
                : <p className="d2-nota">Este socio no tiene teléfono cargado.</p>}
              {sel.socioId && (sel.tipo === "cobrar" || sel.tipo === "vencen") && extra && (
                <RespuestaD2 key={sel.clave} socioId={sel.socioId} dias={extra.no_molestar_dias} onListo={() => router.refresh()} />
              )}
              <p className="d2-nota">Último aviso: {ultimoAviso ? (ultimoAviso.hace_dias === 0 ? "hoy" : `hace ${ultimoAviso.hace_dias} d`) : "nunca"}</p>
            </>
          ) : <p className="d2-nota" data-sin-mensaje>Elegí a alguien de la lista para ver su mensaje.</p>}
          <div className="d2-rec" data-plata-recuperada={recuperado}>
            <div className="d2-t2"><span>Plata recuperada hoy</span><span>de {formatearPesos(total + recuperado)} en juego</span></div>
            <div className="d2-v2">{formatearPesos(recuperado)}</div>
            <div className="d2-bar d2-bar-ancha"><i style={{ width: `${total + recuperado > 0 ? Math.min(100, Math.round((recuperado / (total + recuperado)) * 100)) : 0}%` }} /></div>
          </div>
          {extra && puedeAjustar && <NoMolestar dias={extra.no_molestar_dias} />}
        </aside>
      </div>
      {primerMes}
      {aviso && (
        <div role="status" className="hoja fixed inset-x-3 bottom-20 lg:bottom-6 lg:left-auto lg:right-6 lg:w-96 z-40 tarjeta p-3 flex items-center gap-3 shadow-lg" data-deshacer-hoy>
          <Icono nombre="ok" /><span className="flex-1 min-w-0 truncate">{aviso.texto}</span>
          {aviso.firme ? <button type="button" className="boton" onClick={() => setAviso(null)}>Listo</button> : <button type="button" className="boton" onClick={deshacer} data-deshacer-boton><Icono nombre="deshacer" /> Deshacer</button>}
        </div>
      )}
      <span hidden>{gimnasio}</span>
    </div>
  );
}

function NoMolestar({ dias }: { dias: number }) {
  const router = useRouter();
  const [v, setV] = useState(String(dias));
  const [ocupado, empezar] = useTransition();
  return (
    <div className="d2-nm" data-no-molestar>
      <span>No molestar: no volver a avisar antes de</span>
      <input type="number" min={0} max={60} value={v} onChange={(e) => setV(e.target.value)} aria-label="Días de no molestar" data-no-molestar-dias />
      <span>días</span>
      <button type="button" className="d2-pildora d2-g d2-toque" disabled={ocupado} onClick={() => empezar(async () => { await guardarNoMolestar(Number(v)); router.refresh(); })} data-no-molestar-guardar>Guardar</button>
    </div>
  );
}

/** «¿Qué te dijo?» con las cuatro respuestas siempre a la vista; las que piden un dato abren su campo debajo. */
function RespuestaD2({ socioId, dias, onListo }: { socioId: string; dias: number; onListo: () => void }) {
  const [eleccion, setEleccion] = useState<Respuesta["resultado"] | null>(null);
  const [fecha, setFecha] = useState(""), [d, setD] = useState(String(Math.max(1, dias))), [motivo, setMotivo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const guardar = (r: Respuesta["resultado"]) => {
    setError(null);
    empezar(async () => {
      const res = await anotarRespuesta(socioId, { resultado: r, fecha: fecha || undefined, dias: r === "no_contesto" ? Number(d) : undefined, motivo: motivo || undefined }).catch((e: Error) => ({ error: e.message }));
      if (res.error) { setError(res.error); return; }
      setEleccion(null); setFecha(""); setMotivo(""); onListo();
    });
  };
  return (
    <div className="d2-resp" data-panel-respuesta>
      <p className="d2-q">¿Qué te dijo?</p>
      <div className="d2-res2">
        {OPCIONES.map(([v, t, ic]) => (
          <button key={v} type="button" className="d2-toque" aria-pressed={eleccion === v} disabled={ocupado} data-respuesta={v}
            onClick={() => { if (v === "respondio") guardar(v); else setEleccion(v); }}><Icono nombre={ic} /> {t}</button>
        ))}
      </div>
      {eleccion === "va_a_pagar" && <label className="d2-campo"><span>¿Qué día?</span><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} data-respuesta-fecha /></label>}
      {eleccion === "no_contesto" && <label className="d2-campo"><span>Volver a avisarle en (días)</span><input type="number" min={1} max={60} value={d} onChange={(e) => setD(e.target.value)} /></label>}
      {eleccion === "se_da_de_baja" && <label className="d2-campo"><span>Motivo de la baja</span><input value={motivo} maxLength={200} onChange={(e) => setMotivo(e.target.value)} /></label>}
      {error && <p role="alert" className="mensaje mensaje-error">{error}</p>}
      {eleccion && eleccion !== "respondio" && <button type="button" className="d2-pildora d2-p d2-toque" disabled={ocupado || (eleccion === "va_a_pagar" && !fecha)} onClick={() => guardar(eleccion)} data-respuesta-guardar>{ocupado ? "Guardando…" : "Anotar"}</button>}
    </div>
  );
}
