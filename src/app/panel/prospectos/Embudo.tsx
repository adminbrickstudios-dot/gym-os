// Vuelta 2 (8/12) · arriba de Interesados: cuántos llegaron, con cuántos hablamos, cuántos vinieron y cuántos se hicieron socios.
// Los números los cuenta la base (prospectos_embudo); acá solo se escriben en palabras.
import Link from "@/components/Enlace";
import { Mensaje } from "@/components/ui/Mensaje";
import { MOTIVOS, ORIGEN, type DatosEmbudo, type Periodo } from "./periodos";

const pct = (parte: number, todo: number) => (todo > 0 ? `${Math.round((parte * 100) / todo)}%` : "—");

function tardanza(horas: number) {
  if (horas < 1) return "menos de una hora";
  if (horas < 48) return `${Math.round(horas)} ${Math.round(horas) === 1 ? "hora" : "horas"}`;
  return `${Math.round(horas / 24)} días`;
}

const motivoEnPalabras = (m: string, n: number) =>
  m === "sin_contestar" ? `${n} ${n === 1 ? "todavía no tuvo respuesta" : "todavía no tuvieron respuesta"}.`
    : m === "pendiente" ? `${n} ${n === 1 ? "habló y todavía no vino" : "hablaron y todavía no vinieron"}.`
      : `${n} no ${n === 1 ? "vino" : "vinieron"}: ${(MOTIVOS.find(([k]) => k === m)?.[1] ?? "sin motivo anotado").toLowerCase()}.`;

export function Embudo({ datos, periodo, base }: { datos: DatosEmbudo | null; periodo: Periodo; base: string }) {
  const ir = (p: string) => `${base}${base.includes("?") ? "&" : "?"}periodo=${p}`;
  const q = new URL(base, "http://x").searchParams;
  const pasos = datos ? [
    ["Llegaron", datos.llegaron, null],
    ["Hablamos", datos.hablamos, `${pct(datos.hablamos, datos.llegaron)} de los que llegaron`],
    ["Vinieron", datos.vinieron, `${pct(datos.vinieron, datos.hablamos)} de los que hablamos`],
    ["Se hicieron socios", datos.socios, `${pct(datos.socios, datos.vinieron)} de los que vinieron`],
  ] as const : [];
  return (
    <section className="space-y-4 mb-8" aria-label="Cómo vienen los interesados" data-embudo={periodo.clave}>
      <nav className="pestanas" aria-label="Período">
        <Link href={ir("semana")} className="pestana" aria-current={periodo.clave === "semana" ? "page" : undefined}>Esta semana</Link>
        <Link href={ir("mes")} className="pestana" aria-current={periodo.clave === "mes" ? "page" : undefined}>Este mes</Link>
      </nav>
      <details open={periodo.clave === "elegido"}>
        <summary className="underline texto-suave">Elegir fechas</summary>
        <form action={base.split("?")[0]} className="flex flex-wrap items-end gap-3 mt-3">
          {[...q].map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <input type="hidden" name="periodo" value="elegido" />
          <label className="block space-y-1"><span className="etiqueta">Desde</span><input type="date" name="desde" required defaultValue={periodo.desde} className="campo" /></label>
          <label className="block space-y-1"><span className="etiqueta">Hasta</span><input type="date" name="hasta" required defaultValue={periodo.hasta} className="campo" /></label>
          <button type="submit" className="boton">Ver</button>
        </form>
      </details>

      {!datos ? <Mensaje tipo="error">No se pudieron traer los números. Recargá la página.</Mensaje> : (
        <>
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {pasos.map(([titulo, n, de]) => (
              <li key={titulo} className="tarjeta p-4" data-paso-embudo={titulo}>
                <p className="titulo numero text-5xl">{n}</p>
                <p className="font-semibold">{titulo}</p>
                {de && <p className="text-sm texto-tenue">{de}</p>}
              </li>
            ))}
          </ul>
          {datos.llegaron === 0 ? <p className="texto-suave text-lg">No llegó ningún interesado en estas fechas.</p> : (
            <div className="grid gap-3 lg:grid-cols-3">
              <div className="tarjeta p-4 space-y-1" data-por-origen>
                <h2 className="titulo text-xl">De dónde llegan</h2>
                {datos.por_origen.map((o) => (
                  <p key={`${o.origen}:${o.campana}`}>
                    De {o.llegaron} que {o.llegaron === 1 ? "llegó" : "llegaron"} por <strong>{ORIGEN[o.origen] ?? o.origen}{o.campana ? ` “${o.campana}”` : ""}</strong>,{" "}
                    {o.socios === 0 ? "ninguno se hizo socio todavía" : `${o.socios} se ${o.socios === 1 ? "hizo socio" : "hicieron socios"}`}.
                  </p>
                ))}
              </div>
              <div className="tarjeta p-4 space-y-1" data-no-vinieron>
                <h2 className="titulo text-xl">Los que no vinieron</h2>
                {datos.no_vinieron.length === 0 ? <p>Vinieron todos.</p> : datos.no_vinieron.map((m) => <p key={m.motivo}>{motivoEnPalabras(m.motivo, m.cantidad)}</p>)}
              </div>
              <div className="tarjeta p-4 space-y-1" data-respuesta>
                <h2 className="titulo text-xl">Cuánto tardan en contestarles</h2>
                <p>{datos.respuesta.horas_mediana == null ? "Todavía no hay respuestas para medir." : Number(datos.respuesta.horas_mediana) < 1 ? "La mitad recibe respuesta en menos de una hora." : `La mitad recibe respuesta en ${tardanza(Number(datos.respuesta.horas_mediana))} o menos.`}</p>
                {datos.respuesta.sin_contestar > 0 && <p>{datos.respuesta.sin_contestar} {datos.respuesta.sin_contestar === 1 ? "sigue" : "siguen"} sin respuesta.</p>}
                <p className="text-sm texto-tenue">No cuenta a los que preguntaron en el mostrador.</p>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
