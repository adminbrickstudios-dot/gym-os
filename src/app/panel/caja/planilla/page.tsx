import type { Metadata } from "next";
import Link from "next/link";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { intentar } from "@/lib/panel/intentar";
import { disenoDos } from "@/lib/panel/diseno2";
import { formatearPesos, fechaHoraHumana } from "@/lib/formato";
import { Pendiente } from "../../transferencias/Pendiente";
import type { Resumen } from "../acciones";
import { sedeActiva } from "@/lib/panel/sede";
import { contextoPanel, exigirRol, exigirSeccion, lectura, rpcLectura, rpcLote } from "@/lib/panel/servidor";
import type { PreciosVenta } from "../../vender/tipos";
import { Icono } from "@/components/ui/Icono";
import { PestanasCaja } from "../PestanasCaja";
import type { MiTurno } from "../tipos";
import { CargaMasiva } from "./CargaMasiva";
import { CargaRapida } from "./CargaRapida";
import { Tabla } from "./Tabla";
import type { Planilla } from "./tipos";
import "@/components/d2/d2.css";

export const metadata: Metadata = { title: "Planilla de caja" };

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Etapa 3 · B: la planilla (llave caja_2). Todos cargan rápido; la tabla con totales, solo dueño y encargado (arqueo ciego). */
export default async function PaginaPlanilla({ searchParams }: { searchParams: Promise<{ sede?: string; desde?: string; hasta?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "caja");
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);

    const { sede, puedeCambiar } = sedeActiva(panel, sp.sede);
    const ve = panel.yo.rol !== "recepcion";
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria }).format(new Date());
    const hasta = sp.hasta && FECHA.test(sp.hasta) ? sp.hasta : hoy;
    const desde = sp.desde && FECHA.test(sp.desde) && sp.desde <= hasta ? sp.desde : hasta;
    const antes = (dias: number) => new Date(Date.parse(`${hoy}T12:00:00Z`) - dias * 86_400_000).toISOString().slice(0, 10);
    const [mi, precios] = await rpcLote(
      lectura<MiTurno>("mi_turno_caja", { p_sede_id: sede.id }),
      lectura<PreciosVenta>("precios_venta", { p_sede_id: sede.id, p_socio_id: null }),
    );
    const [planilla] = ve ? await rpcLote(lectura<Planilla>("planilla_caja", { p_sede_id: sede.id, p_desde: desde, p_hasta: hasta })) : [null];
    const vaA = (d: string) => `/panel/caja/planilla?desde=${d}&hasta=${hoy}${sp.sede ? `&sede=${sp.sede}` : ""}`;
    const d2 = await disenoDos();
    if (d2) {
      const filas = planilla?.filas ?? [];
      const cuentan = filas.filter((f) => f.cuenta && !f.anulada);
      const entra = (f: { monto: number }) => (f.monto > 0 ? Number(f.monto) : 0);
      const suma = (medios: string[]) => cuentan.filter((f) => medios.includes(f.medio ?? "")).reduce((n, f) => n + entra(f), 0);
      const entro = cuentan.reduce((n, f) => n + entra(f), 0);
      const salio = cuentan.reduce((n, f) => n + (f.monto < 0 ? -Number(f.monto) : 0), 0);
      const porHora = Array.from({ length: 24 }, () => 0);
      const horaDe = new Intl.DateTimeFormat("es-AR", { timeZone: panel.gimnasio.zona_horaria, hour: "2-digit", hourCycle: "h23" });
      for (const f of cuentan) if (f.monto > 0) porHora[Number(horaDe.format(new Date(f.en)))]++;
      const tope = Math.max(...porHora);
      const h0 = Math.min(8, porHora.findIndex((n) => n > 0) < 0 ? 8 : porHora.findIndex((n) => n > 0)), h1 = Math.max(22, porHora.length - 1 - [...porHora].reverse().findIndex((n) => n > 0));
      const [porAprobar, resumen] = ve ? await Promise.all([
        rpcLote(lectura<{ pago_id: string; socio_id: string; socio: string; monto: number; descripcion: string | null; informado_en: string }[] | null>("pagos_por_aprobar", { p_gimnasio_id: panel.gimnasio.id }, true)).then((r) => r[0]),
        mi.turno ? rpcLectura<Resumen>("resumen_caja", { p_turno_id: mi.turno.turno_id }).catch(() => null) : Promise.resolve(null),
      ]) : [null, null];
      const dm = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7);
      return (
        <div className="d2 cja d2-plan-caja" data-d2-pagina data-planilla-d2>
          <header className="d2-cab">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <h1 className="d2-titulo">Caja <Icono nombre="plata" /></h1>
              <PestanasCaja activa="planilla" sede={sp.sede} ve={ve} nueva d2 />
            </div>
            {ve && (
              <div className="d2-der">
                {([["Hoy", hoy], ["7 días", antes(6)], ["30 días", antes(29)]] as const).map(([t, d]) => <Link key={t} href={vaA(d)} className="d2-pill d2-toque" aria-current={desde === d && hasta === hoy ? "true" : undefined}>{t}</Link>)}
                {[0, 1, 2, 3].map((k) => { const y = Number(hoy.slice(0, 4)) - k; const d = `${y}-01-01`; const h = k === 0 ? hoy : `${y}-12-31`; return <Link key={y} href={`/panel/caja/planilla?desde=${d}&hasta=${h}${sp.sede ? `&sede=${sp.sede}` : ""}`} className="d2-pill d2-toque" data-anio={y} aria-current={desde === d && hasta === h ? "true" : undefined}>{y}</Link>; })}
                {(() => { const d = `${Number(hoy.slice(0, 4)) - 9}-01-01`; return <Link href={`/panel/caja/planilla?desde=${d}&hasta=${hoy}${sp.sede ? `&sede=${sp.sede}` : ""}`} className="d2-pill d2-toque" data-anio="todos" aria-current={desde === d && hasta === hoy ? "true" : undefined}>Todos los años</Link>; })()}
                <a className="d2-pill d2-toque" data-exportar href={`/panel/caja/planilla/exportar?desde=${desde}&hasta=${hasta}${sp.sede ? `&sede=${sp.sede}` : ""}`} download>Exportar</a>
                <details className="d2-fechas"><summary className="d2-pill d2-toque">{desde === hasta ? (desde === hoy ? "Hoy, " : "") + dm(desde) : `${dm(desde)} a ${dm(hasta)}`}</summary>
                  <form action="/panel/caja/planilla">
                    {sp.sede && <input type="hidden" name="sede" value={sp.sede} />}
                    <label>Desde <input type="date" name="desde" defaultValue={desde} max={hoy} className="campo" /></label>
                    <label>Hasta <input type="date" name="hasta" defaultValue={hasta} max={hoy} className="campo" /></label>
                    <button type="submit" className="d2-pildora d2-p d2-toque">Ver</button>
                    <a className="d2-pildora d2-g d2-toque" data-exportar-csv href={`/panel/caja/planilla/exportar?formato=csv&desde=${desde}&hasta=${hasta}${sp.sede ? `&sede=${sp.sede}` : ""}`} download>CSV</a>
                  </form>
                </details>
              </div>
            )}
          </header>
          {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/caja/planilla" />}
          {ve && planilla && (
            <div className="d2-totales6" data-totales-planilla>
              <div><span>Entró</span><b data-t="entro">{formatearPesos(entro)}</b></div>
              <div data-tn="rojo"><span>Salió</span><b data-t="salio">{formatearPesos(salio)}</b></div>
              <div><span><Icono nombre="plata" /> Efectivo</span><b>{formatearPesos(suma(["efectivo"]))}</b></div>
              <div><span><Icono nombre="banco" /> Transf.</span><b>{formatearPesos(suma(["transferencia"]))}</b></div>
              <div><span><Icono nombre="tarjeta" /> MP + tarjeta</span><b>{formatearPesos(suma(["mercadopago", "debito", "credito"]))}</b></div>
              <div data-tn="verde" data-en-el-cajon={resumen ? resumen.esperado : ""}><span><Icono nombre="plata" /> En el cajón</span><b>{resumen ? formatearPesos(Number(resumen.esperado)) : "Cerrada"}</b></div>
            </div>
          )}
          <div className="d2-planilla-g">
            <div className="d2-planilla-izq">
              <CargaRapida sedeId={sede.id} turnoId={mi.turno?.turno_id ?? null} productos={precios.productos} puedeAnular={ve} />
              {planilla && <Tabla d2 filas={planilla.filas} zona={panel.gimnasio.zona_horaria} variosDias={desde !== hasta} />}
            </div>
            {ve && (
              <aside className="d2-planilla-der">
                <section className="d2-caja-bloque" data-por-hora>
                  <h2>Por hora</h2>
                  {tope > 0 ? (
                    <>
                      <div className="d2-vez-barras d2-hora">{porHora.slice(h0, h1 + 1).map((n, i) => <i key={i} title={`${h0 + i} h: ${n}`} style={{ height: `${Math.max(5, (n / tope) * 100)}%` }} data-tope={n === tope ? "si" : undefined} />)}</div>
                      <p className="d2-mu"><span>{h0}</span><span>{h1}</span></p>
                      <p className="d2-mu">Pico de cobros: {porHora.indexOf(tope)} a {porHora.indexOf(tope) + 1}</p>
                    </>
                  ) : <p className="d2-mu">Todavía no hay cobros en este período.</p>}
                </section>
                {porAprobar && porAprobar.length > 0 && (
                  <section className="d2-caja-bloque" data-caja-para-aprobar={porAprobar.length}>
                    <h2>Para aprobar · {porAprobar.length}</h2>
                    <ul className="space-y-2">{porAprobar.slice(0, 4).map((p) => <Pendiente key={p.pago_id} p={p} cuando={fechaHoraHumana(p.informado_en, panel.gimnasio.zona_horaria)} />)}</ul>
                    {porAprobar.length > 4 && <Link href="/panel/transferencias" className="d2-mu underline">Ver las {porAprobar.length}</Link>}
                  </section>
                )}
                <section className="d2-caja-bloque" data-carga-masiva><h2>Carga masiva</h2><CargaMasiva sedeId={sede.id} turnoId={mi.turno?.turno_id ?? null} productos={precios.productos} /></section>
              </aside>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="d2 cja" data-d2-pagina>
        <header className="d2-cab">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h1 className="d2-titulo">Caja</h1>
            <PestanasCaja activa="planilla" sede={sp.sede} ve={ve} nueva />
          </div>
        </header>
        {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/caja/planilla" />}
        <CargaRapida sedeId={sede.id} turnoId={mi.turno?.turno_id ?? null} productos={precios.productos} puedeAnular={ve} />
        {ve && <CargaMasiva sedeId={sede.id} turnoId={mi.turno?.turno_id ?? null} productos={precios.productos} />}
        {planilla && (
          <>
            <form className="flex flex-wrap items-end gap-2" action="/panel/caja/planilla">
              {([["Hoy", hoy], ["7 días", antes(6)], ["30 días", antes(29)]] as const).map(([t, d]) => (
                <Link key={t} href={vaA(d)} className="pestana" aria-current={desde === d && hasta === hoy ? "page" : undefined}>{t}</Link>
              ))}
              {sp.sede && <input type="hidden" name="sede" value={sp.sede} />}
              <label className="text-sm">Desde <input type="date" name="desde" defaultValue={desde} max={hoy} className="campo !min-h-11 !w-auto" /></label>
              <label className="text-sm">Hasta <input type="date" name="hasta" defaultValue={hasta} max={hoy} className="campo !min-h-11 !w-auto" /></label>
              <button type="submit" className="boton !min-h-11">Ver</button>
              <a className="boton !min-h-11" data-exportar href={`/panel/caja/planilla/exportar?desde=${desde}&hasta=${hasta}${sp.sede ? `&sede=${sp.sede}` : ""}`} download>Excel</a>
              <a className="boton !min-h-11" data-exportar-csv href={`/panel/caja/planilla/exportar?formato=csv&desde=${desde}&hasta=${hasta}${sp.sede ? `&sede=${sp.sede}` : ""}`} download>CSV</a>
            </form>
            <Tabla filas={planilla.filas} zona={panel.gimnasio.zona_horaria} variosDias={desde !== hasta} />
          </>
        )}
      </div>
    );
  });
}
