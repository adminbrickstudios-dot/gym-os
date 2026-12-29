"use client";
// Pase 2.0 · organización (26/11 · organizacion/para-hacer-hoy.png): la lista de Para hacer hoy. Filtros arriba con su número, cada fila con su
// acción (Cobrar en la hoja encima, WhatsApp con el mensaje listo, Aprobar, Escribir, Ver), y "Hecho hoy" al costado con quién y a qué hora.
// Lo que sale de un hecho (cobrado, aprobado, avisado, tarea hecha) se tilda solo cuando ese hecho existe: acá solo se tildan a mano los
// interesados ("ya les escribí"). "Avisar a los N" abre los wa.me de a uno, con el mensaje listo: nunca un envío automático.
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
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
import { deshacerUltimoHecho, guardarNoMolestar, tildarHecho } from "./acciones";
import { RespuestaAviso } from "./RespuestaAviso";

export type FilaHoy = {
  clave: string; tipo: "cobrar" | "vencen" | "transferencias" | "interesados" | "tareas"; titulo: string; linea: string; monto: number;
  socioId?: string; telefono?: string | null; mensaje?: string | null; avisoClave?: string; avisoReferencia?: string | null; cobrar?: boolean;
  pagoId?: string; coincide?: boolean; tareaId?: string; manual?: boolean; href?: string;
  /** Etapa 5 (hoy_2): etiquetas de la fila, de quién es la tarea y si lleva «¿Qué te dijo?». */
  nombre?: string; motivo?: string;
  etiquetas?: string[]; de?: { para_rol: string; para_nombre: string; mia: boolean }; conRespuesta?: boolean;
};
export type ExtraHoy = {
  no_molestar_dias: number; recuperado: number | string;
  avisados: { socio_id: string; hace_dias: number }[];
  respuestas: { socio_id: string; resultado: string; fecha_promesa: string | null; vuelve_en: string | null }[];
  tareas: { id: string; para_rol: string; para_nombre: string; mia: boolean }[];
};
export type HechoHoy = { referencia: string; texto: string; en: string; quien: string | null; manual: boolean; puedo_deshacer: boolean };

// Ítem 6 (2/12): dividido en lo que hay que HACER — Cobrar (deben), Avisar (vencen hoy), Aprobar (transferencias) y Contestar (interesados),
// cada uno con su número aunque esté en cero; Tareas aparte, solo si hay. El valor de cada filtro sigue siendo el tipo de la fila.
const FILTROS: [FilaHoy["tipo"] | "todo", string, string, boolean][] = [
  ["todo", "Todo", "lista", true], ["cobrar", "Cobrar", "plata", true], ["vencen", "Avisar", "mensaje", true], ["transferencias", "Aprobar", "banco", true],
  ["interesados", "Contestar", "hoja", true], ["tareas", "Tareas", "lista", false],
];
/** Cuánto queda el "Deshacer" antes de que la acción llegue a la base. */
const PLAZO_DESHACER = 5000;
type Pendiente = { clave: string; texto: string; fn: () => Promise<{ error?: string }>; timer: ReturnType<typeof setTimeout> };
const POR_GRUPO = 10;
const NOMBRE: Record<FilaHoy["tipo"], string> = { cobrar: "para cobrar", vencen: "que vencen hoy", transferencias: "transferencias", interesados: "interesados", tareas: "tareas" };
const ICONO: Record<FilaHoy["tipo"], string> = { cobrar: "plata", vencen: "reloj-arena", transferencias: "banco", interesados: "hoja", tareas: "lista" };

export function ListaHoy({ filas, total, hechos, zona, extra, puedeAjustar = false }: { filas: FilaHoy[]; total: number; hechos: HechoHoy[]; zona: string; extra?: ExtraHoy; puedeAjustar?: boolean }) {
  const router = useRouter();
  const [filtro, setFiltro] = useState<FilaHoy["tipo"] | "todo">("todo");
  const [de, setDe] = useState<"todos" | "yo" | "recepcion" | "dueno">("todos");   // etapa 5: filtro «De» (de quién es cada tarea)
  const [dias, setDias] = useState(String(extra?.no_molestar_dias ?? 3));
  const [msj, setMsj] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const [avisando, setAvisando] = useState<number | null>(null);
  // 29/11: en el celular, de a POR_GRUPO por tipo (Cobrar, Vencen hoy…) con "Ver más": la lista entera medía 13.000 px. En la compu, todo.
  const [abiertos, setAbiertos] = useState<Set<FilaHoy["tipo"]>>(new Set());
  const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
  // Ítem 6 (2/12): lo hecho se va al instante (animación corta) y queda PLAZO_DESHACER para deshacerlo; recién entonces va a la base.
  // Si la base dice que no, la fila vuelve con el error. Al salir de la pantalla, lo pendiente se manda en el momento (no se pierde).
  const [saliendo, setSaliendo] = useState<Set<string>>(new Set());
  const [idas, setIdas] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState<{ clave: string; texto: string; firme?: boolean } | null>(null);
  const pendientes = useRef(new Map<string, Pendiente>());
  const sacar = (set: Set<string>, clave: string) => { const n = new Set(set); n.delete(clave); return n; };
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
  // Aprobar mueve plata: nunca optimista. Se manda en el momento, la fila dice "Aprobando…" y se va recién con el sí de la base (sin deshacer:
  // una aprobación se anula desde Caja, como siempre).
  const [aprobando, setAprobando] = useState<string | null>(null);
  const aprobarYa = async (f: FilaHoy) => {
    setMsj(null); setAprobando(f.clave);
    const r = await aprobar(f.pagoId!).catch((e: Error) => ({ error: e.message }));
    setAprobando(null);
    if (r.error) { setMsj(r.error); return; }
    setSaliendo((s) => new Set(s).add(f.clave));
    setTimeout(() => setIdas((s) => new Set(s).add(f.clave)), 220);
    setAviso({ clave: f.clave, texto: `Aprobada: ${f.titulo.replace(/ mandó comprobante$/, "")}`, firme: true });
    navigator.vibrate?.(15);
    empezar(() => router.refresh());
  };
  useEffect(() => { if (!aviso?.firme) return; const t = setTimeout(() => setAviso(null), 4000); return () => clearTimeout(t); }, [aviso]);
  const resolver = (f: FilaHoy, texto: string, fn: () => Promise<{ error?: string }>) => {
    setMsj(null);
    setSaliendo((s) => new Set(s).add(f.clave));
    setTimeout(() => { if (pendientes.current.has(f.clave)) setIdas((s) => new Set(s).add(f.clave)); }, 220);
    const p: Pendiente = { clave: f.clave, texto, fn, timer: setTimeout(() => void mandar(p), PLAZO_DESHACER) };
    pendientes.current.set(f.clave, p);
    setAviso({ clave: f.clave, texto });
    navigator.vibrate?.(15);
  };
  const deshacer = () => {
    const p = aviso && pendientes.current.get(aviso.clave);
    if (!p) return;
    clearTimeout(p.timer);
    pendientes.current.delete(p.clave);
    setIdas((s) => sacar(s, p.clave)); setSaliendo((s) => sacar(s, p.clave));
    setAviso(null);
  };
  const deQuien = (f: FilaHoy) => de === "todos" || f.tipo !== "tareas" || !f.de || (de === "yo" ? f.de.mia : f.de.para_rol === de);
  const visibles = filas.filter((f) => !idas.has(f.clave) && deQuien(f));
  const cuenta = (t: FilaHoy["tipo"] | "todo") => (t === "todo" ? visibles.length : visibles.filter((f) => f.tipo === t).length);
  const vistas = filtro === "todo" ? visibles : visibles.filter((f) => f.tipo === filtro);
  const indice = new Map<string, number>();
  const enGrupo: Partial<Record<FilaHoy["tipo"], number>> = {};
  for (const f of vistas) { const n = enGrupo[f.tipo] ?? 0; indice.set(f.clave, n); enGrupo[f.tipo] = n + 1; }
  const escondidas = (Object.entries(enGrupo) as [FilaHoy["tipo"], number][]).filter(([t, n]) => n > POR_GRUPO && !abiertos.has(t));
  const resueltas = hechos.length + idas.size;
  const entraron = useMemo(() => hechos.filter((h) => h.referencia.startsWith("pago:")).length, [hechos]);
  // "Avisar a los N": los que vencen hoy con teléfono, de a uno.
  const aAvisar = filas.filter((f) => f.tipo === "vencen" && linkWhatsappSocio(f.telefono, f.mensaje));
  const hacer = (fn: () => Promise<{ error?: string }>) => empezar(async () => { setMsj(null); const r = await fn(); if (r.error) setMsj(r.error); else router.refresh(); });
  const avisar = (f: FilaHoy) => {
    const link = linkWhatsappSocio(f.telefono, f.mensaje);
    if (!link) return;
    window.open(link, "_blank", "noopener,noreferrer");
    // El aviso queda como hecho (y se tilda solo) recién cuando la persona lo abrió: lo registra la base.
    if (f.socioId && f.avisoReferencia) resolver(f, `Avisado: ${f.titulo.replace(/ vence hoy$/, "")}`, () => marcarAvisado(f.socioId!, f.avisoClave ?? "por_vencer", f.avisoReferencia!));
  };
  const deshacible = hechos.find((h) => h.puedo_deshacer);

  return (
    <div className="space-y-5" data-para-hacer-hoy>
      <section className="tarjeta p-5 flex flex-wrap items-center gap-5" aria-label="En juego hoy" data-en-juego={total}>
        <div>
          <p className="etiqueta">En juego hoy</p>
          <p className="numero text-5xl leading-none" style={{ color: "var(--atencion)" }}>{formatearPesos(total)}</p>
        </div>
        <div className="flex-1 min-w-40 h-3 rounded-full bg-[var(--tarjeta-alta)] overflow-hidden" aria-hidden>
          <div className="h-full" style={{ width: `${filas.length + resueltas ? Math.round((resueltas / (filas.length + resueltas)) * 100) : 0}%`, background: "var(--ok)" }} />
        </div>
        <p className="text-right"><span className="numero text-4xl" style={{ color: "var(--ok)" }} data-resueltas={resueltas}>{resueltas} de {filas.length + resueltas}</span>
          <span className="block texto-suave text-sm">resueltas{entraron ? ` · ${entraron} ${entraron === 1 ? "cobro" : "cobros"}` : ""}</span></p>
        {extra && Number(extra.recuperado) > 0 && (
          <p className="text-right" data-plata-recuperada={Number(extra.recuperado)}><span className="numero text-4xl" style={{ color: "var(--ok)" }}>{formatearPesos(Number(extra.recuperado))}</span>
            <span className="block texto-suave text-sm">plata recuperada hoy</span></p>
        )}
      </section>

      {/* 29/11: en el celular, una sola línea que se corre de costado (eran tres renglones antes de la lista). */}
      <nav className="pestanas" aria-label="Filtrar" data-filtros-hoy>
        {FILTROS.filter(([t, , , siempre]) => siempre || cuenta(t) > 0).map(([t, nombre, icono]) => (
          <button key={t} type="button" className="pestana" aria-pressed={filtro === t} aria-current={filtro === t ? "page" : undefined} onClick={() => setFiltro(t)} data-filtro-hoy={t}>
            <Icono nombre={icono} /> {nombre} <span className="numero" data-cuenta-hoy>{cuenta(t)}</span>
          </button>
        ))}
      </nav>
      {extra && filas.some((f) => f.tipo === "tareas") && (
        <nav className="pestanas" aria-label="Tareas de" data-filtro-de>
          <span className="texto-suave self-center px-2">Tareas de:</span>
          {([["todos", "Todos"], ["yo", "Yo"], ["recepcion", "Recepción"], ["dueno", "Dueño"]] as const).map(([v, t]) => (
            <button key={v} type="button" className="pestana min-h-11" aria-pressed={de === v} onClick={() => setDe(v)} data-de={v}>{t}</button>
          ))}
        </nav>
      )}
      {msj && <p role="alert" className="mensaje mensaje-error">{msj}</p>}

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Lo que falta" className="space-y-2">
          {aAvisar.length > 1 && (filtro === "todo" || filtro === "vencen") && (
            <div className="tarjeta p-4 flex flex-wrap items-center gap-3" data-avisar-varios={aAvisar.length}>
              <span className="flex-1 min-w-48"><strong>Vencen hoy: {aAvisar.length}</strong> <span className="texto-suave block text-sm">El mensaje ya está escrito, se abre uno por uno.</span></span>
              {avisando == null
                ? <button type="button" className="boton boton-principal" onClick={() => { setAvisando(0); avisar(aAvisar[0]); }}>Avisar a los {aAvisar.length}</button>
                : avisando + 1 < aAvisar.length
                  ? <button type="button" className="boton boton-principal" onClick={() => { const i = avisando + 1; setAvisando(i); avisar(aAvisar[i]); }} data-avisar-siguiente>Siguiente: {aAvisar[avisando + 1].titulo.replace(/ vence hoy$/, "")} ({avisando + 2} de {aAvisar.length})</button>
                  : <span className="pildora pildora-verde">Listo: los {aAvisar.length} avisados</span>}
            </div>
          )}
          {vistas.length === 0 ? <p className="vacio texto-suave text-lg" data-hoy-vacio>Nada por hacer acá. <Icono nombre="estrella" /></p> : (
            <ul className="space-y-2">
              {vistas.map((f) => {
                const wa = linkWhatsappSocio(f.telefono, f.mensaje);
                return (
                  <li key={f.clave} className={`tarjeta fila${saliendo.has(f.clave) ? " fila-se-va" : ""} flex flex-wrap items-center gap-3 px-4 py-3 min-h-[68px]${(indice.get(f.clave) ?? 0) >= POR_GRUPO && !abiertos.has(f.tipo) ? " max-lg:hidden" : ""}`} data-fila-hoy={f.tipo}>
                    {f.manual
                      ? (extra ? <label className="flex-none inline-flex size-11 items-center justify-center"><input type="checkbox" className="size-6" aria-label={`Hecho: ${f.titulo}`} onChange={() => { const t = `Escrito: ${f.titulo.replace(/ quiere probar$/, "")}`; resolver(f, t, () => tildarHecho(f.clave, t)); }} data-tildar /></label> : <input type="checkbox" className="size-6 flex-none" aria-label={`Hecho: ${f.titulo}`} onChange={() => { const t = `Escrito: ${f.titulo.replace(/ quiere probar$/, "")}`; resolver(f, t, () => tildarHecho(f.clave, t)); }} data-tildar />)
                      : <span className="size-6 flex-none" aria-hidden />}
                    <span className="text-2xl" aria-hidden><Icono nombre={ICONO[f.tipo]} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-lg">{f.socioId ? <NombreSocio id={f.socioId} className="font-semibold text-lg hover:underline">{f.titulo}</NombreSocio> : f.titulo}</span>
                      {f.linea && <span className={`block text-sm ${f.coincide === false ? "font-semibold" : "texto-suave"}`} style={f.coincide === false ? { color: "var(--atencion)" } : undefined} data-coincide={f.coincide === undefined ? undefined : f.coincide ? "si" : "no"}>{f.linea}</span>}
                      {f.etiquetas && f.etiquetas.length > 0 && <span className="flex flex-wrap gap-1.5 mt-1" data-etiquetas-hoy>{f.etiquetas.map((e) => <span key={e} className="pildora text-sm">{e}</span>)}</span>}
                    </span>
                    {f.monto > 0 && <span className="numero text-xl">{formatearPesos(f.monto)}</span>}
                    {(f.tipo === "cobrar" || f.tipo === "vencen") && f.socioId && f.cobrar && <BotonCobrar socioId={f.socioId} origen="otro" cuota className="boton boton-principal">Cobrar</BotonCobrar>}
                    {f.conRespuesta && f.socioId && (f.tipo === "cobrar" || f.tipo === "vencen") && extra && <RespuestaAviso socioId={f.socioId} nombre={f.titulo.replace(/ (vence hoy|debe)$/, "")} diasPorDefecto={extra.no_molestar_dias} />}
                    {(f.tipo === "cobrar" || f.tipo === "vencen") && wa && <button type="button" className="boton" onClick={() => avisar(f)} data-whatsapp-hoy>WhatsApp</button>}
                    {f.tipo === "transferencias" && f.pagoId && (f.coincide
                      ? <button type="button" className="boton boton-principal" disabled={aprobando === f.clave} onClick={() => void aprobarYa(f)} data-aprobar-hoy>{aprobando === f.clave ? "Aprobando…" : "Aprobar"}</button>
                      : <Link href="/panel/bloque/hoy?pestana=transferencias" className="boton" data-revisar-hoy>Revisar</Link>)}
                    {f.tipo === "interesados" && wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="boton boton-principal">Contestar</a>}
                    {f.tipo === "tareas" && f.tareaId && <button type="button" className="boton" onClick={() => resolver(f, `Hecha: ${f.titulo}`, () => marcarTarea(f.tareaId!, true))} data-tarea-hecha>Hecha</button>}
                  </li>
                );
              })}
            </ul>
          )}
          {escondidas.length > 0 && (
            <div className="flex flex-wrap gap-2 lg:hidden" data-ver-mas-hoy>
              {escondidas.map(([t, n]) => (
                <button key={t} type="button" className="boton" onClick={() => setAbiertos((a) => new Set(a).add(t))} data-ver-mas-grupo={t}>
                  <Icono nombre={ICONO[t]} /> Ver {n - POR_GRUPO} más {NOMBRE[t]}
                </button>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-3">
          <section className="tarjeta p-4 space-y-2" aria-labelledby="hecho-hoy" data-hecho-hoy={hechos.length}>
            <h2 id="hecho-hoy" className="titulo text-2xl"><Icono nombre="ok" /> Hecho hoy</h2>
            {hechos.length === 0 ? <p className="texto-suave">Todavía nada.</p> : (
              <ul className="space-y-1.5">
                {hechos.slice(0, 12).map((h) => (
                  <li key={`${h.referencia}-${h.en}`} className="rounded-[var(--radio)] bg-[var(--tarjeta-alta)] px-3 py-2 flex items-center gap-2 text-[15px]">
                    <span className="min-w-0 flex-1 truncate">{h.texto}</span>
                    <span className="texto-suave text-sm flex-none">{h.quien ?? "—"} · {hora(h.en)}</span>
                  </li>
                ))}
              </ul>
            )}
            {deshacible && <button type="button" className="boton w-full" disabled={ocupado} onClick={() => hacer(deshacerUltimoHecho)} data-deshacer-ultimo>Deshacer el último</button>}
          </section>
          {extra && puedeAjustar && (
            <section className="tarjeta p-4 space-y-2" aria-labelledby="no-molestar" data-no-molestar>
              <h2 id="no-molestar" className="titulo text-xl">No molestar</h2>
              <p className="texto-suave text-sm">Al que ya se le avisó no vuelve a aparecer en Avisar hasta pasados estos días.</p>
              <div className="flex gap-2 items-center">
                <input type="number" min={0} max={60} className="campo w-24" value={dias} onChange={(e) => setDias(e.target.value)} aria-label="Días de no molestar" data-no-molestar-dias />
                <button type="button" className="boton min-h-11" disabled={ocupado} onClick={() => hacer(() => guardarNoMolestar(Number(dias)))} data-no-molestar-guardar>Guardar</button>
              </div>
            </section>
          )}
          <section className="tarjeta p-4" aria-labelledby="como-se-arma">
            <h2 id="como-se-arma" className="titulo text-xl">Cómo se arma</h2>
            <p className="texto-suave">Cobrar es lo que se debe; Avisar, lo que vence hoy; Aprobar, las transferencias; Contestar, los interesados. Primero lo que deja plata. Lo que resolvés se va y tenés unos segundos para deshacerlo.</p>
          </section>
        </aside>
      </div>
      {aviso && (
        <div role="status" className="hoja fixed inset-x-3 bottom-20 lg:bottom-6 lg:left-auto lg:right-6 lg:w-96 z-40 tarjeta p-3 flex items-center gap-3 shadow-lg" data-deshacer-hoy>
          <Icono nombre="ok" /><span className="flex-1 min-w-0 truncate">{aviso.texto}</span>
          {aviso.firme ? <button type="button" className="boton" onClick={() => setAviso(null)}>Listo</button> : <button type="button" className="boton" onClick={deshacer} data-deshacer-boton><Icono nombre="deshacer" /> Deshacer</button>}
        </div>
      )}
    </div>
  );
}
