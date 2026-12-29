import Link from "@/components/Enlace";
import { formatearPesos } from "@/lib/formato";

export type MesHistoria = { mes: string; entro: number | string; salio: number | string; quedo: number | string; pagos: number | string; ticket: number | string | null; bajas: number | string; activos_al_inicio: number | string; pct_bajas: number | string | null };
export type Historia = {
  meses: MesHistoria[];
  proyeccion: { mes: string; dias_pasados: number; dias_mes: number; entro_hasta_hoy: number | string; entro_proyectado: number | string | null; salio: number | string };
  mismo_mes_anio_pasado: { mes: string; entro: number | string; hay_datos: boolean };
};
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const etiqueta = (d: string) => `${MESES[Number(d.slice(5, 7)) - 1]} ${d.slice(2, 4)}`;

/** Etapa 11 (llave resultado_2) · lo que te quedó mes a mes, la proyección del cierre, el mismo mes del año pasado e indicadores. Solo la dueña. */
export function HistoriaResultado({ h, meses }: { h: Historia; meses: 6 | 12 }) {
  const maxi = Math.max(1, ...h.meses.map((m) => Math.max(Number(m.entro), Number(m.salio))));
  const actual = h.meses[h.meses.length - 1];
  const pasado = h.mismo_mes_anio_pasado;
  const cambioAnio = pasado.hay_datos && Number(pasado.entro) > 0 ? Math.round(((Number(actual.entro) - Number(pasado.entro)) / Number(pasado.entro)) * 100) : null;
  const conBajas = h.meses.filter((m) => m.pct_bajas != null);
  return (
    <section className="space-y-4" data-historia-resultado>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="titulo text-3xl">Mes a mes</h2>
        <nav className="flex gap-2" aria-label="Cuántos meses ver">
          {([6, 12] as const).map((n) => (
            <Link key={n} href={`?meses=${n}`} className={`pildora min-h-11 inline-flex items-center ${meses === n ? "ring-2 ring-[var(--acento)]" : ""}`} data-meses={n}>{n} meses</Link>
          ))}
        </nav>
      </div>
      <div className="tarjeta p-4 overflow-x-auto">
        <table className="w-full text-left" data-tabla-historia>
          <thead><tr className="texto-suave"><th className="py-2 pr-3">Mes</th><th className="py-2 pr-3">Entró</th><th className="py-2 pr-3">Salió</th><th className="py-2 pr-3">Te quedó</th><th className="py-2">Pagos</th></tr></thead>
          <tbody>
            {h.meses.map((m) => (
              <tr key={m.mes} className="border-t border-[var(--borde)]" data-mes={m.mes.slice(0, 7)}>
                <td className="py-2 pr-3 whitespace-nowrap">{etiqueta(m.mes)}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{formatearPesos(Number(m.entro))}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{formatearPesos(Number(m.salio))}</td>
                <td className={`py-2 pr-3 whitespace-nowrap font-semibold ${Number(m.quedo) < 0 ? "text-[var(--peligro)]" : ""}`}>{formatearPesos(Number(m.quedo))}</td>
                <td className="py-2">{Number(m.pagos)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 space-y-1" aria-hidden>
          {h.meses.map((m) => (
            <div key={m.mes} className="flex items-center gap-2"><span className="w-14 texto-suave text-sm">{etiqueta(m.mes)}</span>
              <div className="flex-1 space-y-0.5"><div className="h-2 rounded-full bg-[var(--acento)]" style={{ width: `${(Number(m.entro) / maxi) * 100}%` }} /><div className="h-2 rounded-full bg-[var(--borde)]" style={{ width: `${(Number(m.salio) / maxi) * 100}%` }} /></div></div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {h.proyeccion.entro_proyectado != null && (
          <div className="tarjeta p-4" data-proyeccion>
            <p className="texto-suave">Si seguís a este ritmo, el mes cierra en</p>
            <p className="titulo text-3xl">{formatearPesos(Number(h.proyeccion.entro_proyectado))}</p>
            <p className="texto-suave text-sm">Llevás {formatearPesos(Number(h.proyeccion.entro_hasta_hoy))} en {h.proyeccion.dias_pasados} de {h.proyeccion.dias_mes} días. Gastos cargados: {formatearPesos(Number(h.proyeccion.salio))}.</p>
          </div>
        )}
        {pasado.hay_datos && (
          <div className="tarjeta p-4" data-anio-pasado>
            <p className="texto-suave">El mismo mes del año pasado ({etiqueta(pasado.mes)})</p>
            <p className="titulo text-3xl">{formatearPesos(Number(pasado.entro))}</p>
            {cambioAnio != null && <p className="texto-suave text-sm">Este mes vas {cambioAnio >= 0 ? `${cambioAnio}% arriba` : `${Math.abs(cambioAnio)}% abajo`}.</p>}
          </div>
        )}
        {actual.ticket != null && (
          <div className="tarjeta p-4" data-ticket>
            <p className="texto-suave">Ticket promedio de este mes</p>
            <p className="titulo text-3xl">{formatearPesos(Number(actual.ticket))}</p>
            <p className="texto-suave text-sm">{Number(actual.pagos)} pagos.</p>
          </div>
        )}
        {conBajas.length > 0 && (
          <div className="tarjeta p-4" data-bajas>
            <p className="texto-suave">Socios que se fueron, por mes</p>
            <ul className="text-sm space-y-0.5 pt-1">{conBajas.slice(-6).map((m) => <li key={m.mes}>{etiqueta(m.mes)}: {Number(m.bajas)} ({Number(m.pct_bajas)}% de {Number(m.activos_al_inicio)})</li>)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}
