import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { FilaContacto } from "@/components/panel/FilaContacto";
import { OrdenLista } from "@/components/panel/OrdenLista";
import { Encabezado } from "@/components/panel/Marco";
import { Vacio } from "@/components/ui/Vacio";
import { Atenuable } from "@/components/panel/Atenuable";
import { rutaDisponible } from "@/lib/panel/secciones";
import { fechaConEl, formatearPesos } from "@/lib/formato";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, fijo, lectura, rpc, rpcLote } from "@/lib/panel/servidor";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { TandaContactos, type ParaAvisar } from "./TandaContactos";
import { ExSocios, MOTIVOS_EX, ANTIGUEDADES, type DatosExSocios } from "./ExSocios";
import { NumerosDeRetencion, type NumerosRetencion } from "@/components/panel/NumerosRetencion";
import { NumerosDelPeriodo, PERIODOS, type NumerosDelPeriodo as DatosPeriodo } from "@/components/panel/NumerosPeriodo";
import { Icono } from "@/components/ui/Icono";

export const metadata: Metadata = { title: "Retención y números" };

type Fila = { socio_id: string; nombre: string; telefono: string | null; lista: string; texto: string; debe: number | null; monto_mensual: number | null;
  visitas_por_semana: number | null; ultimo_contacto_en: string | null; ultimo_contacto_por: string | null; ultimo_contacto_resultado: string | null; mensaje: string | null };
type Riesgo = { socio_id: string; nombre: string; telefono: string | null; nivel: "alto" | "medio"; porque: string[]; mensaje: string | null; puntaje?: number; cobrar?: boolean };
type Resumen = { plata_en_riesgo: number | null; listas: Record<string, number> };
type Tablero = { semanas: { dia: string; al_dia: number }[]; altas_mes: number; bajas_mes: number; altas_mes_anterior: number; bajas_mes_anterior: number };

const LISTAS = [
  // COM-1: los que todavía pagan pero muestran señales de irse (lo calcula la base al abrir).
  { clave: "riesgo", emoji: "objetivo", titulo: "En riesgo", ayuda: "Todavía pagan, pero algo cambió: escribiles antes de que se vayan" },
  { clave: "vencido", emoji: "punto-rojo", titulo: "Vencidos", ayuda: "Les venció y no pagaron" },
  { clave: "por_vencer", emoji: "reloj", titulo: "Por vencer", ayuda: "Vencen en los próximos días" },
  { clave: "nuevo", emoji: "hoja", titulo: "Nuevos que no vienen", ayuda: "Se anotaron hace poco y aflojaron" },
  { clave: "no_viene", emoji: "reloj", titulo: "No vienen", ayuda: "Pagan pero dejaron de venir" },
  { clave: "se_fue", emoji: "salir", titulo: "Se fueron", ayuda: "Hace rato que no pagan" },
];

const POR_PAGINA = 50;

// La deuda ya está en el texto (sale de la misma función que la puerta): no se repite.
function venia(porSemana: number | null) {
  if (!porSemana) return null;
  const n = Math.round(porSemana);
  return n < 1 ? "Venía menos de una vez por semana" : `Venía ${n} ${n === 1 ? "vez" : "veces"} por semana`;
}

export default async function Retencion({ searchParams }: { searchParams: Promise<{ lista?: string; etiqueta?: string; periodo?: string; n?: string; motivo?: string; antig?: string }> }) {
  const sp = await searchParams;
  // VD-30: cada lista se muestra de a 50; "Ver 50 más" suma otras 50.
  const mostrar = Math.min(1000, Math.max(POR_PAGINA, Math.round(Number(sp.n) / POR_PAGINA) * POR_PAGINA || POR_PAGINA));
  const pedida = sp.lista;
  const etiqueta = /^[0-9a-f-]{36}$/.test(sp.etiqueta ?? "") ? sp.etiqueta! : null;
  // VD-46O: filtros de “Se fueron” (la base valida los valores; uno inventado se ignora acá).
  const motivoEx = sp.motivo && sp.motivo in MOTIVOS_EX ? sp.motivo : null;
  const antigEx = ANTIGUEDADES.find((a) => a.clave === sp.antig)?.clave ?? null;
  const periodo = PERIODOS.find((p) => p.clave === sp.periodo)?.clave ?? "mes";
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "retencion");
    // D2 (RET-2): la recepción también, sin la plata.
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);
    const gestion = panel.yo.rol !== "recepcion";
    // E8: todo en UN viaje a la base (lote_lecturas).
    const [resumen, todas, etiquetas, conEtiqueta, tablero, riesgoTodos, numeros, delPeriodo, orden] = await rpcLote(
      lectura<Resumen>("retencion_resumen", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<Fila[]>("retencion", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<{ id: string; nombre: string; socios: number }[]>("etiquetas_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      etiqueta ? lectura<string[] | null>("socios_con_etiqueta", { p_gimnasio_id: panel.gimnasio.id, p_etiqueta_id: etiqueta }) : fijo<string[] | null>(null),
      // RET-1: socios al día (12 semanas), altas y bajas del mes.
      gestion ? lectura<Tablero | null>("tablero_retencion", { p_gimnasio_id: panel.gimnasio.id }) : fijo<Tablero | null>(null),
      lectura<Riesgo[]>("riesgo_baja", { p_gimnasio_id: panel.gimnasio.id }),
      // COM-5: los números con sus nombres (dueño y encargado).
      gestion ? lectura<NumerosRetencion | null>("retencion_numeros", { p_gimnasio_id: panel.gimnasio.id }) : fijo<NumerosRetencion | null>(null),
      // VD-16: los números del período elegido (cada uno lo calcula la base).
      gestion ? lectura<DatosPeriodo | null>("retencion_periodo", { p_gimnasio_id: panel.gimnasio.id, p_periodo: periodo }) : fijo<DatosPeriodo | null>(null),
      lectura<Record<string, string> | null>("mi_orden_listas", { p_gimnasio_id: panel.gimnasio.id }, true),
    );
    // Q2: Al día, Altas y Bajas llevan a su lista de Socios (Altas: "Nuevos", los de los últimos 30 días; Bajas: "Dados de baja").
    const enSocios = (estado: string) => rutaDisponible("/panel/socios", panel.yo.rol, panel.secciones_apagadas) ? `/panel/socios?estado=${estado}` : "/panel/retencion";
    const hoyAlDia = tablero?.semanas.at(-1)?.al_dia ?? 0;
    const hace4 = tablero?.semanas.at(-5)?.al_dia ?? hoyAlDia;
    const maxSemana = Math.max(1, ...(tablero?.semanas ?? []).map((x) => x.al_dia));
    // Filtrar por etiqueta solo elige filas: quién está en cada lista lo sigue diciendo la base.
    const ids = conEtiqueta ? new Set(conEtiqueta) : null;
    // Vuelta 3: el orden elegido; "urgencia" es como llega de la base.
    const porNombre = <T extends { nombre: string }>(x: T[]) => (orden?.retencion === "nombre" ? [...x].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")) : x);
    const filas = porNombre(ids ? todas.filter((f) => ids.has(f.socio_id)) : todas);
    const riesgo = porNombre(ids ? riesgoTodos.filter((r) => ids.has(r.socio_id)) : riesgoTodos);
    const cuantos = (clave: string) => clave === "riesgo" ? riesgo.length : ids ? filas.filter((f) => f.lista === clave).length : resumen.listas[clave] ?? 0;
    const url = (l: string, e: string | null) => `/panel/retencion?lista=${l}${e ? `&etiqueta=${e}` : ""}${periodo !== "mes" ? `&periodo=${periodo}` : ""}`;
    const lista = LISTAS.find((l) => l.clave === pedida) ?? LISTAS.find((l) => cuantos(l.clave) > 0) ?? LISTAS[0];
    const zona = panel.gimnasio.zona_horaria;
    const visibles = filas.filter((f) => f.lista === lista.clave);
    // VD-46O: “Se fueron” sale de ex_socios (motivo de baja, antigüedad y cuántos volvieron a pagar).
    const ex = lista.clave === "se_fue" ? await rpc<DatosExSocios>("ex_socios", { p_gimnasio_id: panel.gimnasio.id, p_motivo: motivoEx, p_antiguedad: antigEx }) : null;
    if (ex && ids) ex.filas = ex.filas.filter((f) => ids.has(f.socio_id));
    const cantidadLista = lista.clave === "riesgo" ? riesgo.length : ex ? ex.filas.length : visibles.length;
    const urlEx = (m: string | null, a: string | null) => `${url("se_fue", etiqueta)}${m ? `&motivo=${m}` : ""}${a ? `&antig=${a}` : ""}`;
    // AUD-10: a los que deben, cobrarles desde la fila (si Vender está y el gimnasio cobra membresía).
    const puedeCobrar = rutaDisponible("/panel/vender", panel.yo.rol, panel.secciones_apagadas) && panel.cobra.membresia && ["vencido", "por_vencer"].includes(lista.clave);
    // Q2: la tanda "Avisar a todos" (solo quien puede anotar el contacto: dueño y encargado). "En riesgo" no trae contacto previo.
    const paraAvisar: ParaAvisar[] = !gestion || ex ? [] : lista.clave === "riesgo"
      ? riesgo.map((r) => ({ socio_id: r.socio_id, nombre: r.nombre, telefono: r.telefono, mensaje: r.mensaje, lista: "no_viene", contactado: false }))
      : visibles.map((f) => ({ socio_id: f.socio_id, nombre: f.nombre, telefono: f.telefono, mensaje: f.mensaje, lista: f.lista, contactado: !!f.ultimo_contacto_en }));
    const exportarLista = `/panel/retencion/exportar?lista=${lista.clave}${etiqueta ? `&etiqueta=${etiqueta}` : ""}`;
    const otra = LISTAS.find((l) => l.clave !== lista.clave && cuantos(l.clave) > 0);
    return (
      <>
        <Encabezado icono="tendencia-baja" titulo="Retención y números" bajada="Los que se están yendo, ordenados por urgencia, con el mensaje listo." />
        {tablero && resumen.plata_en_riesgo != null && <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 mb-10" data-tablero-retencion>
          <div className="flex flex-col-reverse">
            <dt className="texto-suave mt-2 text-[15px]"><Icono nombre="usuarios" /> al día <span className="text-sm texto-tenue" data-al-dia-comparado>{/* 29/11: se leía "Al día ↓ 45 contra hace 4 semanas 199". Debajo del número: "al día (45 menos que hace 4 semanas)". */}{hoyAlDia === hace4 ? "(igual que hace 4 semanas)" : `(${Math.abs(hoyAlDia - hace4)} ${hoyAlDia > hace4 ? "más" : "menos"} que hace 4 semanas)`}</span></dt>
            <dd>
              <Link href={enSocios("al_dia")} className="numero text-5xl hover:underline" data-tablero-link="al_dia">{hoyAlDia}</Link>
              <span className="flex items-end gap-[2px] h-8 mt-2" role="img" aria-label="Socios al día, últimas 12 semanas">
                {tablero.semanas.map((x) => <span key={x.dia} className="flex-1 rounded-t-sm" style={{ height: `${Math.max(8, (x.al_dia / maxSemana) * 100)}%`, background: "var(--acento)", opacity: 0.35 + 0.65 * (x.al_dia / maxSemana) }} title={`${x.dia.slice(8, 10)}/${x.dia.slice(5, 7)}: ${x.al_dia}`} />)}
              </span>
            </dd>
          </div>
          <div className="flex flex-col-reverse"><dt className="texto-suave mt-2 text-[15px]"><Icono nombre="hoja" /> Altas del mes <span className="block text-sm texto-tenue">{tablero.altas_mes_anterior} el mes pasado</span></dt><dd><Link href={enSocios("nuevos")} className="numero text-5xl hover:underline" data-tablero-link="altas">{tablero.altas_mes}</Link></dd></div>
          <div className="flex flex-col-reverse"><dt className="texto-suave mt-2 text-[15px]"><Icono nombre="salir" /> Bajas del mes <span className="block text-sm texto-tenue">{tablero.bajas_mes_anterior} el mes pasado</span></dt><dd><Link href={enSocios("bajas")} className="numero text-5xl hover:underline" data-tablero-link="bajas">{tablero.bajas_mes}</Link></dd></div>
          {/* En el celu la plata va a lo ancho: con millones ("$2.858.500,50") no entra en media columna de 390 px. */}
          <div className="flex flex-col-reverse col-span-2 lg:col-span-1 min-w-0"><dt className="texto-suave mt-2 text-[15px]"><Icono nombre="plata" /> Por mes en riesgo</dt><dd><Link href={url("riesgo", etiqueta)} className="numero text-4xl sm:text-5xl hover:underline" data-tablero-link="riesgo">{formatearPesos(resumen.plata_en_riesgo)}</Link></dd></div>
        </dl>}
        {numeros && <NumerosDeRetencion n={numeros} />}
        {delPeriodo && <NumerosDelPeriodo n={delPeriodo}
          ruta={(p) => `/panel/retencion?${[pedida ? `lista=${pedida}` : "", etiqueta ? `etiqueta=${etiqueta}` : "", p !== "mes" ? `periodo=${p}` : ""].filter(Boolean).join("&")}`.replace(/\?$/, "")}
          hayClases={rutaDisponible("/panel/clases", panel.yo.rol, panel.secciones_apagadas)}
          puedeVerResultado={rutaDisponible("/panel/resultado", panel.yo.rol, panel.secciones_apagadas)} />}
        <Atenuable>
        <nav aria-label="Listas" className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4">
          {LISTAS.map((l) => (
            <Link key={l.clave} href={url(l.clave, etiqueta)} data-transicion aria-current={l.clave === lista.clave ? "page" : undefined}
              className={`boton !min-h-12 whitespace-nowrap ${l.clave === lista.clave ? "!border-[var(--acento)]" : ""}`}>
              <Icono nombre={l.emoji} /> {l.titulo} <span className="numero text-lg texto-suave">{cuantos(l.clave)}</span>
            </Link>
          ))}
        </nav>
        {etiquetas.length > 0 && (
          <nav className="flex flex-wrap gap-2 mb-4" aria-label="Filtrar por etiqueta" data-filtro-etiquetas>
            <Link href={url(lista.clave, null)} data-transicion className="pestana" aria-current={!etiqueta ? "page" : undefined}>Todos</Link>
            {etiquetas.map((e) => <Link key={e.id} href={url(lista.clave, e.id)} data-transicion className="pestana" aria-current={etiqueta === e.id ? "page" : undefined}><Icono nombre="etiqueta" /> {e.nombre}</Link>)}
          </nav>
        )}
        <div data-lista>
        <p className="texto-suave mb-4">{lista.ayuda}.</p>
        {orden && !ex && <OrdenLista lista="retencion" actual={orden.retencion ?? "urgencia"} opciones={[["urgencia", "Urgencia"], ["nombre", "Nombre"]]} />}
        {gestion && !ex && cantidadLista > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <TandaContactos items={paraAvisar} />
            <a href={exportarLista} download className="boton !min-h-11 mb-4" data-exportar-lista><Icono nombre="descargar" /> Exportar esta lista</a>
          </div>
        )}
        {ex ? <ExSocios datos={ex} motivo={motivoEx} antiguedad={antigEx} url={urlEx} zona={zona} mostrar={mostrar} />
        : lista.clave === "riesgo" ? (riesgo.length === 0 ? (
          <Vacio icono="estrella" titulo="Nadie en riesgo">
            {otra ? <>Mirá <Link href={url(otra.clave, etiqueta)} className="underline"><Icono nombre={otra.emoji} /> {otra.titulo}</Link>.</> : "Los que pagan vienen como siempre. Se vuelve a calcular cada vez que abrís."}
          </Vacio>
        ) : (
          <ul className="space-y-2" data-riesgo={riesgo.length} data-lista-retencion>
            {riesgo.slice(0, mostrar).map((r) => (
              <FilaContacto key={r.socio_id} socioId={r.socio_id} nombre={r.nombre} lista="no_viene"
                texto={`${r.nivel === "alto" ? "Riesgo alto" : "Riesgo medio"}${r.puntaje ? ` (puntaje ${r.puntaje})` : ""} · ${r.porque[0]}`}
                detalle={r.porque.slice(1).join(" · ") || null}
                whatsapp={linkWhatsappSocio(r.telefono, r.mensaje)} puedeAnotar tarea
                cobrar={!!r.cobrar && panel.cobra.membresia && rutaDisponible("/panel/vender", panel.yo.rol, panel.secciones_apagadas)} />
            ))}
          </ul>
        )) : visibles.length === 0 ? (
          <Vacio icono="estrella" titulo="Nadie en esta lista">
            {otra ? <>Mirá <Link href={url(otra.clave, etiqueta)} className="underline"><Icono nombre={otra.emoji} /> {otra.titulo}</Link>: ahí sí hay a quién escribirle.</> : "Nadie se está yendo. Volvé mañana: se calcula sola."}
          </Vacio>
        ) : (
          <ul className="space-y-2" data-lista-retencion>
            {visibles.slice(0, mostrar).map((f) => (
              <FilaContacto key={f.socio_id} socioId={f.socio_id} nombre={f.nombre} texto={f.texto} lista={f.lista}
                detalle={venia(f.visitas_por_semana)}
                whatsapp={linkWhatsappSocio(f.telefono, f.mensaje)}
                ultimo={f.ultimo_contacto_en ? `${f.ultimo_contacto_resultado === "vuelve" ? "Dijo que vuelve" : "Le escribió " + (f.ultimo_contacto_por ?? "alguien")} ${fechaConEl(f.ultimo_contacto_en, zona)}` : null}
                puedeAnotar cobrar={puedeCobrar} tarea />
            ))}
          </ul>
        )}
        </div>
        {cantidadLista > mostrar && (
          <div className="mt-4 flex flex-wrap items-center gap-3" data-mas-retencion>
            <p className="texto-tenue">Se muestran {mostrar} de {cantidadLista}.</p>
            <Link href={`${ex ? urlEx(motivoEx, antigEx) : url(lista.clave, etiqueta)}&n=${mostrar + POR_PAGINA}`} data-transicion className="boton">Ver {POR_PAGINA} más</Link>
          </div>
        )}
        </Atenuable>
      </>
    );
  });
}
