// Resultado con el diseño 2 (molde docs/base/diseno/resultado-referencia.html): cuatro números, en qué se fue, los últimos meses y el equipo con sus sueldos.
// Todo sale de resultado_mes, ganancia_mes, resultado_historia y liquidacion_profes. Pagar mueve plata: el botón lleva a Sueldos, donde está su confirmación y sus permisos.
import Link from "@/components/Enlace";
import type { ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";
import { formatearPesos } from "@/lib/formato";
import type { GananciaMes } from "@/lib/gastos";
import type { FilaProfe } from "../profes/Liquidacion";
import { Gastos } from "./Gastos";
import type { Historia } from "./Historia";

type Res = { mes: string; en_curso: boolean; dias: number; cobrado: number; anterior_mismo_periodo: number; por_concepto: { concepto: string; total: number; cantidad: number }[] };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const CORTO = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const CAT: Record<string, string> = { alquiler: "Alquiler", sueldos: "Sueldos", servicios: "Luz, agua, wifi", mantenimiento: "Mantenimiento", publicidad: "Anuncios", productos: "Productos a vender", impuestos: "Impuestos", otros: "Otros" };
const millones = (n: number) => (Math.abs(n) >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : Math.abs(n) >= 1000 ? `${Math.round(n / 1000)}k` : String(Math.round(n)));
const pct = (v: number, total: number) => (total > 0 ? Math.round((100 * v) / total) : 0);

export function ResultadoD2({ r, gastos, historia, profes, anterior, siguiente, meses, esDueno, mas }: {
  r: Res; gastos: GananciaMes | null; historia: Historia | null; profes: FilaProfe[] | null; anterior: string; siguiente: string | null; meses: number; esDueno: boolean; mas: ReactNode;
}) {
  const nombre = (d: string) => `${MESES[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
  const base = Number(r.anterior_mismo_periodo);
  const cambio = base ? Math.round(((Number(r.cobrado) - base) / base) * 100) : null;
  const totalConcepto = r.por_concepto.reduce((a, c) => a + Number(c.total), 0);
  const entro = Number(r.cobrado);
  const salio = gastos ? Number(gastos.total) : null;
  const quedo = gastos ? Number(gastos.ganancia) : null;
  const barras = historia ? historia.meses.slice(-meses) : [];
  const tope = Math.max(1, ...barras.map((m) => Math.abs(Number(m.quedo))));
  const mejor = barras.length > 1 && barras.every((m) => Number(m.quedo) <= Number(barras[barras.length - 1].quedo)) ? barras[barras.length - 1].mes : null;
  const topeCat = Math.max(1, ...(gastos?.por_categoria ?? []).map((c) => Number(c.gastado)));
  const falta = (profes ?? []).reduce((s, p) => s + Number(p.pendiente), 0);
  return (
    <div className="d2 d2-resultado" data-d2-pagina data-resultado-d2>
      <header className="d2-cab">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h1 className="d2-titulo">Resultado <Icono nombre="tendencia" /></h1>
          <span className="d2-dia" data-mes-d2>
            <Link href={`/panel/resultado?mes=${anterior.slice(0, 7)}`} aria-label="Mes anterior">‹</Link>
            <b>{nombre(r.mes).replace(/^./, (c) => c.toUpperCase())}</b>
            {siguiente ? <Link href={`/panel/resultado?mes=${siguiente.slice(0, 7)}`} aria-label="Mes siguiente">›</Link> : <span aria-hidden className="d2-dia-off">›</span>}
          </span>
          <nav className="d2-seg" aria-label="Período" data-periodo-resultado>
            <Link href={`/panel/resultado?mes=${r.mes.slice(0, 7)}`} aria-current={meses <= 6 ? "true" : undefined}>Mes</Link>
            {historia && <Link href={`/panel/resultado?mes=${r.mes.slice(0, 7)}&meses=12`} aria-current={meses > 6 ? "true" : undefined}>Año</Link>}
          </nav>
        </div>
        <div className="d2-der">
          {mas}
          <details className="d2-cl-profe" data-para-contador>
            <summary className="d2-pildora d2-g d2-toque"><Icono nombre="descargar" /> Para el contador</summary>
            <div>{[["ventas", "Ventas"], ["pagos", "Pagos"], ["caja", "Caja"]].map(([q, t]) => <a key={q} href={`/panel/resultado/exportar?que=${q}&mes=${r.mes.slice(0, 7)}`} download>{t}</a>)}</div>
          </details>
        </div>
      </header>

      <div className="d2-cn-nums d2-rs-nums" data-numeros-resultado>
        <section data-entro={entro}><h2><Icono nombre="plata" /> Entró</h2><b data-tn="verde">{formatearPesos(entro)}</b>
          <p>{totalConcepto > 0 ? r.por_concepto.slice(0, 3).map((c) => `${c.concepto} ${pct(Number(c.total), totalConcepto)}%`).join(" · ") : "Sin cobros todavía"}</p></section>
        <section data-salio={salio ?? ""}><h2><Icono nombre="menos" /> Salió</h2><b data-tn="rojo">{salio == null ? "—" : formatearPesos(salio)}</b>
          <p>{salio == null ? (esDueno ? "Gastos apagados en tu gimnasio" : "Lo ve el dueño") : gastos && gastos.por_categoria.length ? `${gastos.por_categoria.length} ${gastos.por_categoria.length === 1 ? "categoría" : "categorías"}` : "Sin gastos cargados"}</p></section>
        <section className={quedo != null && quedo >= 0 ? "bien" : ""} data-quedo={quedo ?? ""}><h2><Icono nombre="ok" /> Te quedó</h2><b data-tn={quedo != null && quedo < 0 ? "rojo" : "verde"}>{quedo == null ? "—" : formatearPesos(quedo)}</b>
          <p>{quedo != null && entro > 0 ? `${Math.round((100 * quedo) / entro)} de cada 100 que entraron` : "Entró menos de lo que salió o no hay datos"}</p></section>
        <section><h2><Icono nombre="tendencia" /> Contra {MESES[(Number(r.mes.slice(5, 7)) + 10) % 12]}</h2><b>{cambio == null ? "—" : `${cambio > 0 ? "+" : cambio < 0 ? "−" : ""}${Math.abs(cambio)}%`}</b>
          <p>{r.en_curso ? "a la misma altura del mes" : "mes completo"}</p></section>
      </div>

      <div className="d2-rs-pos">
        <section className="d2-rs-panel" data-en-que-se-fue>
          <div className="d2-cl-lado-cab"><h2 className="d2-h2">En qué se fue</h2>
            {gastos && <details className="d2-rs-masgasto" data-mas-gasto><summary className="d2-mu">+ Gasto</summary><div><Gastos g={gastos} /></div></details>}</div>
          {gastos && gastos.por_categoria.length > 0 ? (
            <ul className="d2-rs-cats">{gastos.por_categoria.map((c) => (
              <li key={c.categoria}><span>{CAT[c.categoria] ?? c.categoria.replace(/^./, (x) => x.toUpperCase())}</span>
                <i aria-hidden><i style={{ width: `${Math.max(3, (100 * Number(c.gastado)) / topeCat)}%` }} /></i><b>{formatearPesos(c.gastado)}</b></li>))}</ul>
          ) : <p className="d2-mu">{gastos ? "No hay gastos cargados este mes." : "Los gastos los ve el dueño."}</p>}
          <p className="d2-mu d2-rs-pie">Los gastos fijos se cargan solos cada mes · los de la caja entran solos</p>
        </section>
        <section className="d2-rs-panel" data-te-quedo-meses>
          <h2 className="d2-h2">Te quedó · {barras.length || meses} meses</h2>
          {barras.length === 0 ? <p className="d2-mu">{historia ? "Todavía no hay meses para comparar." : "El historial lo ve el dueño."}</p> : (
            <>
              <div className="d2-rs-barras" role="img" aria-label="Lo que quedó en cada mes">{barras.map((m) => (
                <div key={m.mes} className={m.mes === r.mes ? "es-este" : ""}><b>{millones(Number(m.quedo))}</b><i style={{ height: `${Math.max(3, (100 * Math.abs(Number(m.quedo))) / tope)}%` }} data-neg={Number(m.quedo) < 0 ? "" : undefined} /><span>{CORTO[Number(m.mes.slice(5, 7)) - 1]}</span></div>))}</div>
              {mejor && <p className="d2-rs-mejor">Tu mejor mes de estos {barras.length}</p>}
            </>
          )}
        </section>
        <section className="d2-rs-panel" data-equipo-sueldos>
          <div className="d2-cl-lado-cab"><h2 className="d2-h2">Equipo y sueldos</h2>{esDueno && <Link href="/panel/profes" className="d2-mu">Ver todo</Link>}</div>
          {profes == null ? <p className="d2-mu">{esDueno ? "No se pudieron leer los sueldos." : "Los sueldos los ve quien tenga el permiso."}</p> : profes.length === 0 ? <p className="d2-mu">Todavía no hay profes con clases este mes.</p> : (
            <>
              <ul className="d2-rs-equipo">{profes.slice(0, 6).map((p) => {
                const paga = Number(p.pendiente) > 0.5;
                return (
                  <li key={p.profe_id}><span className="d2-rs-ini" aria-hidden>{p.nombre.slice(0, 1)}</span>
                    <span><b>{p.nombre}</b><small>{p.rol === "profe" ? "Profe" : p.rol.replace(/^./, (x) => x.toUpperCase())} · {p.clases} clases</small></span>
                    <em>{formatearPesos(Number(p.total))}</em>
                    {paga ? <Link href="/panel/profes" className="d2-pildora d2-p d2-toque" data-pagar-sueldo>Pagar</Link> : <span className="d2-pildora d2-g">Pagado <Icono nombre="ok" /></span>}</li>);
              })}</ul>
              <p className="d2-ln d2-rs-falta"><span>Falta pagar</span><b data-tn="amarillo">{formatearPesos(falta)}</b></p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
