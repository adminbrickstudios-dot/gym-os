// Diseño 2 · Socios (docs/base/diseno/socios-ficha.png + socios-referencia.html). Solo con la llave diseno_2.
// La misma lista y los mismos filtros de siempre (buscar_socios, filtros_socios) con el armado del molde: título con "N activos", buscador, Alta de socio,
// Excel, filtros con su número, tabla Socio · Estado · Plan · Vino y, al costado, la ficha del que está elegido (?socio=). Todo lo calcula la base.
import Link from "@/components/Enlace";
import type { ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";
import { fechaCorta, ultimaVez } from "@/lib/formato";
import { venceDe } from "@/lib/puerta";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { BarraSeleccion, BotonElegirVarios, CasillaSocio, SeleccionSocios, type FilaSocio } from "./ListaSocios";
import { OrdenLista } from "@/components/panel/OrdenLista";

export type FiltrosSocios = Record<"todos" | "al_dia" | "vence_hoy" | "por_vencer" | "deben" | "vencidos" | "en_pausa" | "sin_plan" | "nuevos" | "bajas", number> & { planes: { plan_id: string; nombre: string; socios: number }[] };

const iniciales = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("");

/** La palabra corta del estado y su tono (socios-referencia.html): AL DÍA, VENCE HOY, DEBE, NO PASA, SE PUEDE IR, CONGELADO. */
export function estadoD2(s: FilaSocio): { texto: string; tono: "verde" | "amarillo" | "rojo" | "gris" } {
  // Una palabra corta por fila; el detalle largo ("Venció el 19/12 · dentro de tolerancia…") va en la ficha (el texto completo queda en title).
  if (s.dado_de_baja) return { texto: "DE BAJA", tono: "gris" };
  if (s.fuera_de_horario || /fuera de horario|es de \d{2}:\d{2}/i.test(s.texto)) return { texto: "FUERA DE HORARIO", tono: "gris" };
  if (/congel/i.test(s.texto)) return { texto: "CONGELADO", tono: "gris" };
  if (s.color === "verde") return s.dejo_de_venir ? { texto: "SE PUEDE IR", tono: "rojo" } : { texto: "AL DÍA", tono: "verde" };
  if (s.color === "amarillo") {
    const v = venceDe(s.color, s.texto);
    return { texto: v === "Vence hoy" ? "VENCE HOY" : v === "Vence mañana" ? "VENCE MAÑANA" : "POR VENCER", tono: "amarillo" };
  }
  if (s.color === "rojo") return { texto: /^Venci[óo]|deb/i.test(s.texto) ? "DEBE" : "NO PASA", tono: "rojo" };
  return { texto: s.texto.length > 16 ? "NO PASA" : s.texto.toUpperCase(), tono: "gris" };
}

/** "hoy", "ayer", "hace 23 d" (como el molde). */
function vino(m: string | null | undefined, zona: string): string {
  if (!m) return "nunca";
  const t = ultimaVez(m, zona);
  if (t.startsWith("Hoy")) return "hoy";
  if (t === "Ayer") return "ayer";
  return t.replace(/^Hace (\d+) días$/, "hace $1 d");
}

export function SociosD2({ filas, filtros, total, q, estado, plan, elegido, zona, con, exportar, puedeImportar, ficha, hayMas, masHref, etiquetas, etiqueta, orden, puedeEtiquetar, puedeArchivar }: {
  etiquetas: { id: string; nombre: string; socios: number }[]; etiqueta: string | null; orden: string | null; puedeEtiquetar: boolean; puedeArchivar: boolean;
  filas: FilaSocio[]; filtros: FiltrosSocios; total: number; q: string; estado: string | null; plan: string | null; elegido: string | null; zona: string;
  con: (c: { estado?: string | null; plan?: string | null; etiqueta?: string | null; socio?: string | null }) => string; exportar: string | null; puedeImportar: boolean; ficha: ReactNode; hayMas: boolean; masHref: string;
}) {
  const chips: [string | null, string, string, number, string?][] = [
    [null, "Todos", "", filtros.todos], ["al_dia", "Al día", "punto:verde", filtros.al_dia], ["por_vencer", "Vencen esta semana", "punto:amarillo", filtros.por_vencer + filtros.vence_hoy],
    ["deben", "Deben", "punto:rojo", filtros.deben], ["en_pausa", "Congelados", "pausa", filtros.en_pausa], ["bajas", "Se fueron", "salir", filtros.bajas],
  ];
  const planActivo = plan ? filtros.planes.find((p) => p.plan_id === plan) : null;
  const etiquetaActiva = etiqueta ? etiquetas.find((e) => e.id === etiqueta) : null;
  return (
    <SeleccionSocios>
    <div className="d2-socios" data-d2-pagina data-socios-d2>
      <header className="d2-cab d2-cab-centro">
        <div className="d2-socios-titulo"><h1 className="d2-titulo">Socios <Icono nombre="usuarios" /></h1><span className="d2-activos" data-total-socios>{total} activos</span></div>
        <div className="d2-der">
          <form role="search" className="d2-buscar" data-transicion>
            <Icono nombre="buscar" />
            <input name="q" defaultValue={q} placeholder="Nombre, DNI o teléfono" aria-label="Buscar socio" autoComplete="off" data-buscador-socios />
            {estado && <input type="hidden" name="estado" value={estado} />}
            {plan && <input type="hidden" name="plan" value={plan} />}
            {etiqueta && <input type="hidden" name="etiqueta" value={etiqueta} />}
          </form>
          <Link href="/panel/socios/nuevo" className="d2-pildora d2-p d2-toque" data-nuevo-socio><Icono nombre="mas" /> Alta de socio</Link>
          {exportar && <a href={exportar} className="d2-pildora d2-toque" download data-exportar="d2"><Icono nombre="descargar" /> Excel</a>}
          {puedeImportar && <Link href="/panel/socios/importar" className="d2-pildora d2-toque"><Icono nombre="subir" /> Importar</Link>}
          {puedeImportar && <Link href="/panel/socios/duplicados" className="d2-pildora d2-toque" data-ir-duplicados><Icono nombre="usuarios" /> Duplicados</Link>}
          <span className="d2-hueco-campana" aria-hidden />
          <Link href="/panel/ayuda" className="d2-red d2-o d2-toque" aria-label="Ayuda" data-ayuda-redonda>?</Link>
        </div>
      </header>

      <nav className="d2-chips" aria-label="Filtrar por estado" data-filtro-estados>
        {chips.map(([k, t, ic, n]) => (
          <a key={t} href={con({ estado: estado === k ? null : k, socio: null })} className="d2-chip d2-toque" aria-pressed={estado === k} data-estado={k ?? "todos"} data-transicion>
            {ic.startsWith("punto:") ? <span className="d2-punto" data-tn={ic.slice(6)} aria-hidden /> : ic ? <Icono nombre={ic} /> : null} {t} <em>{n}</em>
          </a>
        ))}
        {filtros.planes.length > 1 && (
          <details className="d2-plan" open={!!planActivo}>
            <summary className="d2-chip d2-toque" aria-pressed={!!planActivo}>{planActivo ? planActivo.nombre : "Plan"} <span aria-hidden>▾</span></summary>
            <div className="d2-plan-lista">
              {filtros.planes.map((p) => <a key={p.plan_id} href={con({ plan: plan === p.plan_id ? null : p.plan_id, socio: null })} aria-current={plan === p.plan_id ? "true" : undefined} data-plan={p.plan_id}>{p.nombre} <em>{p.socios}</em></a>)}
            </div>
          </details>
        )}
        {etiquetas.length > 0 && (
          <details className="d2-plan" data-filtro-etiqueta>
            <summary className="d2-chip d2-toque" aria-pressed={!!etiquetaActiva}>{etiquetaActiva ? etiquetaActiva.nombre : "Etiqueta"} <span aria-hidden>▾</span></summary>
            <div className="d2-plan-lista">
              {etiquetas.map((e) => <a key={e.id} href={con({ etiqueta: etiqueta === e.id ? null : e.id, socio: null })} aria-current={etiqueta === e.id ? "true" : undefined} data-etiqueta={e.id}>{e.nombre} <em>{e.socios}</em></a>)}
            </div>
          </details>
        )}
        <BotonElegirVarios />
        {orden && <OrdenLista lista="socios" actual={orden} opciones={[["nombre", "Nombre"], ["vence", "Lo que vence antes"], ["nuevos", "Los más nuevos"]]} />}
      </nav>
      <BarraSeleccion filas={filas} etiquetas={etiquetas} puedeEtiquetar={puedeEtiquetar} puedeArchivar={puedeArchivar} />

      <div className={`d2-g2 d2-socios-g2${elegido ? " d2-con-ficha" : ""}`}>
        <section className="d2-tabla" aria-label="Socios" data-lista>
          <div className="d2-th" aria-hidden><span>Socio</span><span>Estado</span><span>Plan</span><span>Vino</span><span /></div>
          {filas.length === 0 ? <p className="d2-vacio">{q ? `Nadie con “${q}”.` : "Nadie con ese filtro."} <Link href="/panel/socios">Ver todos</Link></p> : filas.map((s) => {
            const e = estadoD2(s);
            const wa = linkWhatsappSocio(s.telefono);
            return (
              <div key={s.socio_id} className={`d2-tr${elegido === s.socio_id ? " d2-sel" : ""}`} data-fila-socio={s.socio_id}>
                <CasillaSocio id={s.socio_id} nombre={s.nombre} />
                <Link href={con({ socio: s.socio_id })} className="d2-tr-link" data-transicion scroll={false} aria-current={elegido === s.socio_id ? "true" : undefined}>
                  <span className="d2-n"><i aria-hidden>{iniciales(s.nombre)}</i><b>{s.nombre}</b></span>
                  <span><span className="d2-etq d2-etq-estado" data-tn={e.tono} title={s.texto}>{e.texto}</span>{s.autoalta && s.puede === false && <span className="d2-etq" data-tn="amarillo" data-autoalta data-a-cobrar title="Se registró solo desde la página">A COBRAR</span>}</span>
                  <span className="d2-c">{s.plan ?? "—"}</span>
                  <span className="d2-u">{vino(s.ultima_vez, zona)}</span>
                </Link>
                {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="d2-wa2 d2-toque" aria-label={`WhatsApp a ${s.nombre}`}><Icono nombre="mensaje" /></a> : <span className="d2-wa2 d2-sin" aria-hidden />}
              </div>
            );
          })}
          {hayMas && <a href={masHref} className="d2-pildora d2-g d2-toque d2-mas-socios" data-transicion data-mas-socios>Ver más</a>}
        </section>
        {elegido ? ficha : <aside className="d2-ficha d2-ficha-vacia" data-ficha-lateral="vacia"><p>Elegí a alguien de la lista para ver su ficha.</p></aside>}
      </div>
      <span hidden data-vence-hoy={fechaCorta(new Date(), zona)} />
    </div>
    </SeleccionSocios>
  );
}
