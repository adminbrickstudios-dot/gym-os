import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { intentar } from "@/lib/panel/intentar";
import { llavePrendida } from "@/lib/panel/llaves";
import { sedeActiva } from "@/lib/panel/sede";
import { contextoPanel, exigirRol, exigirSeccion, lectura, rpcLote } from "@/lib/panel/servidor";
import type { PreciosVenta } from "../../vender/tipos";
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
    if (!(await llavePrendida("caja_2"))) redirect("/panel/caja");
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
