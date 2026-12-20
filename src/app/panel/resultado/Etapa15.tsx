import { formatearNumero, formatearPesos } from "@/lib/formato";

export type Morosidad = { socios_que_deben: number; monto_adeudado: number | string; socios_activos: number; pct_socios: number | string | null; pct_sobre_lo_facturable: number | string | null };
export type TodoResultado = { desde: string; meses: { mes: string }[]; anios: { anio: number; entro: number | string; salio: number | string; quedo: number | string; meses: number }[] };

/** Etapa 15 · C13 (llave resultado_2): lo que se debe hoy, como número propio. */
export function MorosidadResultado({ m }: { m: Morosidad }) {
  return (
    <section className="tarjeta p-5" aria-labelledby="morosidad" data-morosidad>
      <h2 id="morosidad" className="titulo text-2xl mb-3">Morosidad</h2>
      {m.socios_que_deben === 0
        ? <p className="texto-suave" data-morosidad-cero>Hoy nadie debe una cuota vencida.</p>
        : <dl className="grid grid-cols-3 gap-3">
            <div><dt className="texto-suave text-sm">Deben</dt><dd className="numero text-2xl" data-moro="socios">{formatearNumero(m.socios_que_deben)}</dd></div>
            <div><dt className="texto-suave text-sm">Suman</dt><dd className="numero text-2xl" data-moro="monto">{formatearPesos(Number(m.monto_adeudado))}</dd></div>
            <div><dt className="texto-suave text-sm">De tus socios</dt><dd className="numero text-2xl" data-moro="pct">{m.pct_socios == null ? "—" : `${String(m.pct_socios).replace(".", ",")} %`}</dd></div>
          </dl>}
    </section>
  );
}

/** Todos los años juntos (llave resultado_2, solo la dueña) + el .xlsx para el contador. */
export function TodosLosAnios({ t }: { t: TodoResultado }) {
  return (
    <section className="tarjeta p-5 space-y-3" aria-labelledby="todos-anios" data-todos-anios>
      <h2 id="todos-anios" className="titulo text-2xl">Todos los años</h2>
      <table className="w-full text-left">
        <thead><tr className="texto-suave"><th className="py-1 pr-3">Año</th><th className="py-1 pr-3">Entró</th><th className="py-1 pr-3">Salió</th><th className="py-1">Te quedó</th></tr></thead>
        <tbody>{t.anios.map((a) => (
          <tr key={a.anio} className="border-t border-[var(--borde)]" data-anio={a.anio}>
            <td className="py-2 pr-3">{a.anio}</td><td className="py-2 pr-3 whitespace-nowrap">{formatearPesos(Number(a.entro))}</td><td className="py-2 pr-3 whitespace-nowrap">{formatearPesos(Number(a.salio))}</td>
            <td className={`py-2 whitespace-nowrap font-semibold ${Number(a.quedo) < 0 ? "text-[var(--peligro)]" : ""}`}>{formatearPesos(Number(a.quedo))}</td>
          </tr>))}</tbody>
      </table>
      <a href="/panel/resultado/exportar-xlsx" className="boton" download data-exportar-xlsx>Bajar todo para el contador (.xlsx, una hoja por mes)</a>
    </section>
  );
}
