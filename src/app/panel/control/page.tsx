import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { Encabezado } from "@/components/panel/Marco";
import { Vacio } from "@/components/ui/Vacio";
import { detalleControl, enlaceControl, META_TIPO, TIPOS_CONTROL, tituloControl, type ItemControl, type PaginaControl } from "@/lib/control";
import { formatearPesos } from "@/lib/formato";
import { intentar } from "@/lib/panel/intentar";
import { ErrorDatos, contextoPanel, exigirRol, exigirSeccion, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import { AlertasPatron, type AlertasPatronDatos } from "./AlertasPatron";
import { Beneficios, type BeneficiosMes } from "./Beneficios";
import { FiltrosControl, type PersonaControl } from "./FiltrosControl";
import { Icono } from "@/components/ui/Icono";

export const metadata: Metadata = { title: "Control" };

type Pedido = { tipos?: string | string[]; desde?: string; hasta?: string; quien?: string; cursor?: string };
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const POR_PAGINA = 40;
const sumar = (d: string, n: number) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** VD-10: todo queda escrito. La línea de tiempo del dueño, de los hechos que ya se guardan (nada se guarda aparte). */
export default async function Control({ searchParams }: { searchParams: Promise<Pedido> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado"]);
    if (panel.yo.rol === "encargado" && !panel.permisos.encargado_ve_resultado) {
      throw new ErrorDatos("El dueño no le dio acceso al Control al encargado: lo prende en Equipo → Permisos.", "42501", 403);
    }
    exigirSeccion(panel, "control");
    const zona = panel.gimnasio.zona_horaria;
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date());
    const tipos = (Array.isArray(sp.tipos) ? sp.tipos : [sp.tipos ?? ""]).flatMap((t) => t.split(",")).filter((t) => (TIPOS_CONTROL as readonly string[]).includes(t));
    let hasta = FECHA.test(sp.hasta ?? "") && sp.hasta! <= hoy ? sp.hasta! : hoy;
    let desde = FECHA.test(sp.desde ?? "") ? sp.desde! : sumar(hasta, -6);
    if (desde > hasta) [desde, hasta] = [hasta, desde];
    if (Date.parse(hasta) - Date.parse(desde) > 365 * 864e5) desde = sumar(hasta, -365);
    const quien = UUID.test(sp.quien ?? "") ? sp.quien! : "";
    const cursor = sp.cursor && sp.cursor.includes("|") && sp.cursor.length < 200 ? sp.cursor : null;

    // E8: todas las lecturas de la pantalla en UN viaje a la base (lote_lecturas, que ahora acepta la lista de tipos).
    // VD-40: cuándo entró BRIK a ayudar y por qué (solo el dueño; la base lo exige igual). FA-22: avisos por patrón (solo en la primera página).
    const [pagina, equipo, soportes, moderacion, beneficios, devolucionModo, patrones] = await rpcLote(
      lectura<PaginaControl>("linea_de_control", { p_gimnasio_id: panel.gimnasio.id, p_desde: desde, p_hasta: hasta, p_tipos: tipos.length ? tipos : null, p_quien: quien || null, p_limite: POR_PAGINA, p_cursor: cursor }),
      lectura<(PersonaControl & { activo: boolean })[]>("equipo_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      panel.yo.rol === "dueno" ? lectura<SoporteEntrada[]>("soportes_del_gimnasio", { p_gimnasio_id: panel.gimnasio.id, p_limite: 10 }) : fijo<SoporteEntrada[]>([]),
      // VD-46: suspensiones, cortesías, bajas y devoluciones del mismo período (solo en la primera página).
      cursor ? fijo<{ items: ItemModeracion[] }>({ items: [] }) : lectura<{ items: ItemModeracion[] }>("moderacion_control", { p_gimnasio_id: panel.gimnasio.id, p_desde: desde, p_hasta: hasta, p_limite: 30 }),
      // VD-46C: descuentos y cortesías del mes, con los topes y la lista de motivos.
      lectura<BeneficiosMes>("beneficios_mes", { p_gimnasio_id: panel.gimnasio.id }),
      // VD-46J: la regla de devolución al dar de baja.
      lectura<string>("devolucion_baja_config", { p_gimnasio_id: panel.gimnasio.id }),
      cursor ? fijo<AlertasPatronDatos | null>(null) : lectura<AlertasPatronDatos | null>("alertas_patron_entradas", { p_gimnasio_id: panel.gimnasio.id }, true),
    );
    const filtros = new URLSearchParams();
    tipos.forEach((t) => filtros.append("tipos", t));
    filtros.set("desde", desde); filtros.set("hasta", hasta);
    if (quien) filtros.set("quien", quien);
    const base = filtros.toString();
    const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
    const dia = (m: string) => new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date(m));
    const titulo = (d: string) => (d === hoy ? "Hoy" : d === sumar(hoy, -1) ? "Ayer" : new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`)));

    const porDia = new Map<string, ItemControl[]>();
    for (const i of pagina.items) porDia.set(dia(i.en), [...(porDia.get(dia(i.en)) ?? []), i]);

    return (
      <>
        <Encabezado icono="escudo" titulo="Control" bajada="Todo queda escrito: quién hizo qué y cuándo. Nada se borra; anular es un hecho nuevo."
          accion={<a href={`/panel/control/exportar?${base}`} className="boton" data-exportar-control><Icono nombre="descargar" /> Exportar a Excel</a>} />
        <div className="space-y-6">
          <FiltrosControl key={base} personas={equipo.map((p) => ({ equipo_id: p.equipo_id, nombre: p.nombre }))} tipos={tipos} quien={quien} desde={desde} hasta={hasta} hoy={hoy} />
          <p className="texto-suave flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
            <Link href="/panel/entrada/control" className="underline"><Icono nombre="buscar" /> Control de la puerta</Link>
            <Link href="/panel/equipo/actividad" className="underline"><Icono nombre="lista" /> Qué hizo cada uno</Link>
          </p>
          {patrones && <AlertasPatron datos={patrones} zona={zona} />}
          {pagina.items.length === 0 ? (
            <Vacio icono={cursor ? "ok" : "hoja"} titulo={cursor ? "No hay más movimientos" : "Nada para mostrar con estos filtros"}
              acciones={<Link href={cursor ? `/panel/control?${base}` : "/panel/control"} className="boton">{cursor ? "Volver al principio" : "Ver los últimos 7 días"}</Link>}>
              {cursor ? "Ya viste todo lo que hay en estas fechas." : "Cuando alguien cobre, anule, dé un descuento o cierre la caja, queda escrito acá."}
            </Vacio>
          ) : (
            <div className="space-y-8" data-linea-control>
              {[...porDia.entries()].map(([d, items]) => (
                <section key={d} aria-label={titulo(d)}>
                  <h2 className="titulo-grupo first-letter:uppercase mb-2">{titulo(d)}</h2>
                  <ul className="space-y-2">
                    {items.map((i) => {
                      const enlace = enlaceControl(i);
                      const cuerpo = (
                        <>
                          <span className="icono" aria-hidden><Icono nombre={META_TIPO[i.tipo].emoji} /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold leading-tight break-words">{tituloControl(i, zona)}</span>
                            {detalleControl(i) && <span className="block texto-suave text-[15px] break-words">{detalleControl(i)}</span>}
                          </span>
                          <span className="numero texto-tenue text-sm flex-none">{hora(i.en)}</span>
                        </>
                      );
                      return (
                        <li key={i.clave} data-control-item={i.tipo}>
                          {enlace
                            ? <Link href={enlace} className="tarjeta fila flex items-center gap-3 px-4 py-3 min-h-[60px] hover:bg-[var(--tarjeta-alta)] transition-colors">{cuerpo}</Link>
                            : <div className="tarjeta flex items-center gap-3 px-4 py-3 min-h-[60px]">{cuerpo}</div>}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
              <nav className="flex flex-wrap gap-2" aria-label="Páginas">
                {cursor && <Link href={`/panel/control?${base}`} className="boton">← Al principio</Link>}
                {pagina.siguiente && <Link href={`/panel/control?${base}&cursor=${encodeURIComponent(pagina.siguiente)}`} className="boton" data-mas-control>Más viejos →</Link>}
              </nav>
            </div>
          )}
          {moderacion.items.length > 0 && (
            <section className="space-y-2" data-moderacion-control aria-label="Suspensiones, cortesías, bajas y devoluciones">
              <h2 className="titulo-grupo"><Icono nombre="prohibido" /> Suspensiones, cortesías, bajas y devoluciones</h2>
              <p className="texto-tenue text-[13px]" data-moderacion-alcance>{moderacion.items.length >= 30 ? "Las 30 más recientes del período (no sigue los filtros de arriba)." : "Todo el período (no sigue los filtros de arriba)."}</p>
              <ul className="space-y-2">
                {moderacion.items.map((i) => (
                  <li key={i.clave} data-moderacion-item={i.tipo}>
                    <Link href={i.socio_id ? `/panel/socios/${i.socio_id}` : "/panel/control"} className="tarjeta fila flex items-center gap-3 px-4 py-3 min-h-[60px] hover:bg-[var(--tarjeta-alta)] transition-colors">
                      <span className="icono" aria-hidden><Icono nombre={META_MODERACION[i.tipo]?.emoji ?? "alerta"} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-tight break-words">{META_MODERACION[i.tipo]?.titulo ?? i.tipo}{i.socio ? `: ${i.socio}` : ""}{i.monto != null ? ` · ${formatearPesos(Number(i.monto))}` : ""}</span>
                        <span className="block texto-suave text-[15px] break-words">{[i.quien, i.detalle].filter(Boolean).join(" · ")}</span>
                      </span>
                      <span className="numero texto-tenue text-sm flex-none">{new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(i.en))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!cursor && <Beneficios gimnasioId={panel.gimnasio.id} datos={beneficios} devolucionModo={devolucionModo} />}
          {panel.yo.rol === "dueno" && (
            <section className="space-y-2" data-soporte-brik aria-label="Entradas de soporte de BRIK">
              <h2 className="titulo-grupo"><Icono nombre="caja" /> Cuando BRIK entró a ayudarte</h2>
              {soportes.length === 0
                ? <p className="texto-suave">BRIK no entró a tu gimnasio. Si alguna vez entra a ayudarte, queda escrito acá: quién, por qué y cuándo.</p>
                : (
                  <ul className="space-y-2">
                    {soportes.map((s) => (
                      <li key={s.id} className="tarjeta flex items-center gap-3 px-4 py-3" data-soporte-entrada={s.en_curso ? "en-curso" : "cerrada"}>
                        <span className="icono" aria-hidden><Icono nombre="caja" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold leading-tight break-words">BRIK entró a ayudarte: {s.motivo}</span>
                          <span className="block texto-suave text-[15px]">{s.en_curso ? "Está adentro ahora" : "Salió"} · {new Intl.DateTimeFormat("es-AR", { timeZone: zona, dateStyle: "short", timeStyle: "short" }).format(new Date(s.entro_en))}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
            </section>
          )}
        </div>
      </>
    );
  });
}

type ItemModeracion = { tipo: string; clave: string; en: string; quien: string | null; socio_id: string | null; socio: string | null; monto: number | null; detalle: string | null };
const META_MODERACION: Record<string, { emoji: string; titulo: string }> = {
  suspension: { emoji: "prohibido", titulo: "Suspensión" }, expulsion: { emoji: "prohibido", titulo: "Expulsión" }, levantamiento: { emoji: "ok", titulo: "Se levantó" },
  cortesia: { emoji: "regalo", titulo: "Cortesía" }, baja: { emoji: "salir", titulo: "Baja" }, devolucion: { emoji: "deshacer", titulo: "Devolución" },
};

type SoporteEntrada = { id: string; motivo: string; entro_en: string; vence_en: string; salio_en: string | null; en_curso: boolean };
