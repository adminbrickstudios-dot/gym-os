"use client";
// BASE-3 · Panel lateral con la ficha rápida del socio: se abre al tocar un aviso de la puerta.
// Nombre, estado (lo dice la base), plan y vigencia, último pago, historial, últimos ingresos y COBRAR AHORA si no está vigente.
// Esc y la ✕ lo cierran. Nunca queda trabado: si la ficha no carga, lo dice y se cierra igual.
import { direccionFinal } from "@/lib/panel/organizacion";
import Link from "@/components/Enlace";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAtrasCierra } from "@/components/ui/useAtrasCierra";
import { contactoEmergencia } from "@/app/panel/socios/acciones-2";
import { fichaRapida, type NumerosSocio } from "@/app/panel/entrada/ventana-acciones";
import { fechaHumanaCorta } from "./organizacion/fechas";
import type { Ficha } from "@/app/panel/socios/[id]/tipos";
import { fechaHoraHumana, formatearPesos } from "@/lib/formato";
import { colorVar } from "./Estado";
import { abrirCobrar, hayHojaCobrar } from "./cobrar/evento";
import { EVENTO_ABRIR_SOCIO } from "./AvisosEntrada";
import { Icono } from "@/components/ui/Icono";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { entradaRapida } from "@/app/panel/entrada/acciones";

/** Quien quiera abrir el panel lateral de un socio manda este evento (detail: { socioId }). */
export const EVENTO_ABRIR_PANEL_SOCIO = "gymos:abrir-panel-socio";

const dia = (iso: string) => new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "numeric", year: "2-digit" });

const ETIQUETA_INGRESO: Record<string, string> = { entro: "Entró", entro_modo_aviso: "Entró con aviso", forzado: "Lo dejaron pasar", rechazado: "No pudo entrar" };
const MEDIO_ETIQUETA: Record<string, string> = { efectivo: "Efectivo", transferencia: "Transferencia", debito: "Débito", credito: "Crédito", mercadopago: "MercadoPago", cuenta_corriente: "A cuenta" };
const nombreMedio = (m: string) => MEDIO_ETIQUETA[m] ?? m;

function FotoLateral({ socioId, nombre }: { socioId: string; nombre: string }) {
  const [sin, setSin] = useState(false);
  const caja = "size-16 rounded-full flex-none";
  if (sin) return <span className={`${caja} grid place-items-center bg-[var(--tarjeta)] font-semibold text-2xl`} aria-hidden data-panel-socio-foto="inicial">{nombre.trim().charAt(0).toUpperCase()}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/panel/socios/${socioId}/foto`} alt="" className={`${caja} object-cover`} data-panel-socio-foto="foto" onError={() => setSin(true)} />;
}

export function PanelSocioLateral({ sedeId, zona }: { sedeId: string; zona?: string }) {
  const [socioId, setSocioId] = useState<string | null>(null);
  const [ficha, setFicha] = useState<Ficha | null>(null);
  const [puedeCobrar, setPuedeCobrar] = useState(false);
  const [datosDePago, setDatosDePago] = useState(false);
  const [notas, setNotas] = useState<string[]>([]);
  const [etiquetas, setEtiquetas] = useState<string[]>([]);
  const [numeros, setNumeros] = useState<NumerosSocio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emergencia, setEmergencia] = useState<{ nombre: string | null; telefono: string | null } | null>(null);
  const cerrarBtn = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const [intento, setIntento] = useState(0);
  const soltar = useAtrasCierra(!!socioId, () => setSocioId(null));
  const cerrarPanel = () => { setSocioId(null); setTimeout(soltar, 80); };   // X, Esc o tocar afuera: saca la entrada del historial que dejó al abrirse

  useEffect(() => {
    const abrir = (e: Event) => { const id = (e as CustomEvent<{ socioId: string }>).detail?.socioId; if (id) { setSocioId(id); setFicha(null); setError(null); } };
    window.addEventListener(EVENTO_ABRIR_PANEL_SOCIO, abrir);
    document.documentElement.dataset.panelSocioMontado = "si";   // las listas (Últimas entradas) saben que pueden abrirlo en vez de navegar
    return () => { window.removeEventListener(EVENTO_ABRIR_PANEL_SOCIO, abrir); delete document.documentElement.dataset.panelSocioMontado; };
  }, []);

  useEffect(() => {
    if (!socioId) return;
    let vivo = true;
    fichaRapida(socioId).then((r) => { if (!vivo) return; if (r.error || !r.ficha) setError(r.error ?? "No se pudo traer la ficha."); else { setFicha(r.ficha); setPuedeCobrar(!!r.puedeCobrar); setDatosDePago(!!r.datosDePago); setNotas(r.notas ?? []); setEtiquetas(r.etiquetas ?? []); setNumeros(r.numeros ?? null); } });
    setEmergencia(null); contactoEmergencia(socioId).then((c) => { if (vivo) setEmergencia(c); });
    cerrarBtn.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { setSocioId(null); setTimeout(soltar, 80); } };
    window.addEventListener("keydown", tecla);
    return () => { vivo = false; window.removeEventListener("keydown", tecla); };
  }, [socioId, intento, soltar]);

  if (!socioId) return null;
  const a = ficha?.acceso;
  const debe = a?.para_regularizar ?? null;
  const vigente = !!a?.puede && !debe;
  const quedan = a?.vence_en ? Math.ceil((new Date(a.vence_en).getTime() - Date.now()) / 86400000) : null;
  const ultimo = ficha?.pagos?.[0];
  const cobrar = () => {
    if (!socioId) return;
    setSocioId(null);
    if (hayHojaCobrar()) abrirCobrar({ socioId, origen: "otro", sedeId });
    else router.push(direccionFinal(`/panel/vender?socio=${socioId}&cuota=1`));
  };

  return (
    <div className="fixed inset-0 z-[60]" data-panel-socio-lateral>
      <button type="button" aria-label="Cerrar el panel" className="absolute inset-0 bg-black/30" onClick={cerrarPanel} tabIndex={-1} />
      <aside role="dialog" aria-modal="true" aria-label="Ficha rápida del socio"
        className="absolute right-0 top-0 h-full w-full sm:w-[26rem] overflow-y-auto vidrio aparecer p-5 space-y-4 border-l-4" style={{ borderLeftColor: a ? colorVar(a.color) : "transparent" }}>
        <div className="flex items-start gap-3">
          {/* La foto es el motivo de confirmar a quien está en la puerta cara a cara (pedido 4.3e); sin foto, la inicial. */}
          {ficha && socioId && <FotoLateral socioId={socioId} nombre={ficha.socio.nombre} />}
          <h2 className="titular text-2xl flex-1 min-w-0 break-words">{ficha ? `${ficha.socio.nombre} ${ficha.socio.apellido}` : "Cargando…"}</h2>
          <button ref={cerrarBtn} type="button" onClick={cerrarPanel} aria-label="Cerrar" className="size-11 rounded-lg texto-suave active:opacity-60 grid place-items-center"><Icono nombre="cerrar" /></button>
        </div>
        {error && <div role="alert" className="space-y-2"><p className="pildora pildora-rojo whitespace-normal"><Icono nombre="alerta" /> {error}</p><button type="button" className="boton" onClick={() => { setError(null); setFicha(null); setIntento((n) => n + 1); }}><Icono nombre="repetir" /> Reintentar</button></div>}
        {!ficha && !error && <p className="texto-suave" role="status" aria-busy="true">Cargando la ficha…</p>}
        {ficha && a && (
          <>
            <AccionesRapidas socioId={ficha.socio.id} nombre={ficha.socio.nombre} telefono={ficha.socio.telefono} dni={ficha.socio.dni} debe={!vigente ? debe : null}
              sedeId={sedeId} puedeCobrar={puedeCobrar} onCobrar={cobrar} onFicha={() => setSocioId(null)} />
            <p className="texto-suave" data-panel-socio-dato>#{ficha.socio.numero}{ficha.socio.dni ? ` · DNI ${ficha.socio.dni}` : ""}</p>
            <div className="tarjeta p-4" data-panel-socio-estado={a.color}>
              <p className="font-bold text-lg">{a.texto}</p>
              <p className="texto-suave mt-1">
                {ficha.membresia ? `${ficha.membresia.plan}` : "Sin plan"}
                {a.vence_en ? ` · vigente hasta el ${dia(new Date(new Date(a.vence_en).getTime() - 1).toISOString())}` : ""}
                {quedan != null && quedan >= 0 ? ` · quedan ${quedan} día${quedan === 1 ? "" : "s"}` : ""}
              </p>
              {ficha.membresia && <p className="texto-tenue text-sm mt-1">Desde el {dia(ficha.membresia.inicio)}</p>}
            </div>
            {datosDePago && (
              <div className="tarjeta p-4 space-y-1" data-panel-socio-pago>
                {a.vence_en && new Date(a.vence_en).getTime() > Date.now() && <p data-panel-pago-toca>Le toca pagar el {dia(a.vence_en)}{ficha.membresia?.precio != null ? ` · ${formatearPesos(ficha.membresia.precio)}` : ""}</p>}
                {a.vence_en && new Date(a.vence_en).getTime() <= Date.now() && <p data-panel-pago-desde>Debe desde el {dia(a.vence_en)}{debe ? ` · ${formatearPesos(debe)}` : ""}</p>}
                {ficha.membresia
                  ? <p className="texto-suave" data-panel-pago-plan>Pagaría {ficha.membresia.plan}{ficha.membresia.precio != null ? `: ${formatearPesos(ficha.membresia.precio)}` : ""}</p>
                  : <p className="texto-suave" data-panel-pago-plan>Sin plan: se elige al cobrar.</p>}
              </div>
            )}
            {datosDePago && (notas.length > 0 || etiquetas.length > 0) && (
              <section aria-label="Notas" className="space-y-1" data-panel-socio-notas>
                {etiquetas.length > 0 && <p className="flex flex-wrap gap-1">{etiquetas.map((e) => <span key={e} className="pildora">{e}</span>)}</p>}
                {notas.map((n, i) => <p key={i} className="text-sm texto-suave whitespace-pre-line">{n}</p>)}
              </section>
            )}
            {!vigente && debe != null && debe > 0 && (
              <p className="font-semibold" data-panel-socio-debe>Debe {formatearPesos(debe)}</p>
            )}
            {puedeCobrar && !vigente && (
              <button type="button" onClick={cobrar} data-panel-socio-cobrar className="boton boton-principal w-full !min-h-14 text-xl">
                <Icono nombre="plata" /> COBRAR AHORA{debe ? ` ${formatearPesos(debe)}` : ""}
              </button>
            )}
            {puedeCobrar && !vigente && (
              <button type="button" data-panel-socio-dejar-pasar className="boton w-full" onClick={() => { const id = socioId; setSocioId(null); window.dispatchEvent(new CustomEvent(EVENTO_ABRIR_SOCIO, { detail: { socio_id: id, numero: ficha.socio.numero, nombre: `${ficha.socio.nombre} ${ficha.socio.apellido}`, color: a.color, texto: a.texto, puede: a.puede, dado_de_baja: false } })); }}>Dejar pasar igual…</button>
            )}
            {numeros && (
              // Pase 2.0 · organización (ver-sin-entrar.png): este mes, última vez y semanas seguidas.
              <dl className="grid grid-cols-3 gap-2" data-panel-socio-numeros>
                <div className="tarjeta p-3"><dd className="numero text-3xl">{numeros.veces_mes}</dd><dt className="texto-suave text-sm">este mes</dt></div>
                <div className="tarjeta p-3"><dd className="numero text-3xl">{fechaHumanaCorta(numeros.ultima_vez, zona)}</dd><dt className="texto-suave text-sm">última vez</dt></div>
                <div className="tarjeta p-3"><dd className="numero text-3xl">{numeros.semanas_seguidas}</dd><dt className="texto-suave text-sm">semanas seguidas</dt></div>
              </dl>
            )}
            {emergencia && <section aria-label="Contacto de emergencia" data-panel-socio-emergencia><h3 className="titulo text-lg">Contacto de emergencia</h3><p>{emergencia.nombre ?? "Sin nombre"} · <a className="subrayado" href={`tel:${emergencia.telefono}`}>{emergencia.telefono}</a></p></section>}
            <section aria-label="Último pago">
              <h3 className="titulo text-lg">Último pago</h3>
              {ultimo ? <p data-panel-socio-ultimo-pago>{dia(ultimo.fecha)} · {formatearPesos(ultimo.monto)} · {nombreMedio(ultimo.medio)}</p> : <p className="texto-tenue">{ficha.pagos == null ? "No tenés permiso para ver los pagos." : "Todavía no pagó."}</p>}
              {ficha.pagos && ficha.pagos.length > 1 && (
                <ul className="mt-2 space-y-1 text-sm texto-suave" data-panel-socio-historial>
                  {ficha.pagos.slice(1, 6).map((p) => <li key={p.id}>{dia(p.fecha)} · {formatearPesos(p.monto)} · {nombreMedio(p.medio)}</li>)}
                </ul>
              )}
            </section>
            <section aria-label="Últimos ingresos">
              <h3 className="titulo text-lg">Últimos ingresos</h3>
              {ficha.ingresos.length === 0 ? <p className="texto-tenue">Sin ingresos todavía.</p> : (
                <ul className="space-y-1 text-sm texto-suave">
                  {ficha.ingresos.slice(0, 5).map((i) => <li key={i.id}>{fechaHoraHumana(i.momento, zona)} · {ETIQUETA_INGRESO[i.resultado] ?? i.resultado}</li>)}
                </ul>
              )}
            </section>
            <Link className="boton w-full" href={`/panel/socios/${ficha.socio.id}`} onClick={() => setSocioId(null)} data-ficha-completa>Ver la ficha completa</Link>
          </>
        )}
      </aside>
    </div>
  );
}

/**
 * Ítem 7 (2/12): las acciones rápidas de un socio, en un solo lugar. Las abre tocar su nombre en cualquier lista (AbrirEnLateral).
 * WhatsApp (wa.me con el mensaje armado; nunca un envío automático), Cobrar (la hoja encima), Anotar entrada (la base decide: si no está en
 * verde, dice por qué y no anota), Ficha y Copiar DNI. El monto del mensaje es el que dio la base (para_regularizar), solo con formato.
 */
function AccionesRapidas({ socioId, nombre, telefono, dni, debe, sedeId, puedeCobrar, onCobrar, onFicha }: {
  socioId: string; nombre: string; telefono: string | null; dni: string | null; debe: number | null; sedeId: string; puedeCobrar: boolean; onCobrar: () => void; onFicha: () => void;
}) {
  const [entrada, setEntrada] = useState<{ ok: boolean; texto: string } | null>(null);
  const [anotando, setAnotando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const mensaje = `Hola ${nombre}, ¿cómo estás?${debe ? ` Te escribo por la cuota: quedó pendiente ${formatearPesos(debe)}.` : ""}`;
  const wa = linkWhatsappSocio(telefono, mensaje);
  const anotar = async () => {
    setAnotando(true); setEntrada(null);
    const r = await entradaRapida(socioId, sedeId, true).catch((e: Error) => ({ error: e.message }) as Awaited<ReturnType<typeof entradaRapida>>);
    setAnotando(false);
    if (r.error) setEntrada({ ok: false, texto: r.error });
    else if (r.r) { setEntrada({ ok: true, texto: "Entrada anotada" }); navigator.vibrate?.(15); }
    else setEntrada({ ok: false, texto: r.firmar ?? r.apto ?? r.v?.texto ?? "No se anotó: abrilo en la Entrada." });
  };
  const copiar = async () => { if (!dni) return; await navigator.clipboard?.writeText(dni).catch(() => undefined); setCopiado(true); setTimeout(() => setCopiado(false), 1500); };
  const b = "boton flex-col !min-h-16 text-sm";
  return (
    <div className="space-y-2" data-acciones-rapidas>
      <div className="grid grid-cols-3 gap-2">
        {wa ? <a className={b} href={wa} target="_blank" rel="noopener noreferrer" data-rapida="whatsapp"><Icono nombre="mensaje" /> WhatsApp</a>
          : <span className={`${b} opacity-50`} aria-disabled="true"><Icono nombre="mensaje" /> Sin teléfono</span>}
        {puedeCobrar && <button type="button" className={b} onClick={onCobrar} data-rapida="cobrar"><Icono nombre="plata" /> Cobrar</button>}
        <button type="button" className={b} disabled={anotando} onClick={() => void anotar()} data-rapida="entrada"><Icono nombre="puerta" /> {anotando ? "Anotando…" : "Anotar entrada"}</button>
        <Link className={b} href={`/panel/socios/${socioId}`} onClick={onFicha} data-ficha-completa data-rapida="ficha"><Icono nombre="hoja" /> Ficha</Link>
        {dni && <button type="button" className={b} onClick={() => void copiar()} data-rapida="dni"><Icono nombre="ok" /> {copiado ? "Copiado" : "Copiar DNI"}</button>}
      </div>
      {entrada && <p role="status" className={`pildora whitespace-normal ${entrada.ok ? "pildora-verde" : "pildora-amarillo"}`} data-rapida-entrada={entrada.ok ? "si" : "no"}>{entrada.texto}</p>}
    </div>
  );
}
