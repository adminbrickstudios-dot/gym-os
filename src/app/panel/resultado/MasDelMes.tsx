// Etapa 22 · «Más del mes»: lo que el diseño 2 no muestra en la pantalla y vuelve en una hoja. Las mismas lecturas y cuentas de siempre;
// se piden recién al abrirla (?mas=1), así Resultado no carga más pesado.
import { LinkPanel } from "@/components/panel/LinkPanel";
import { NumerosDeRetencion, type NumerosRetencion } from "@/components/panel/NumerosRetencion";
import { Icono } from "@/components/ui/Icono";
import { lectura, rpcLote } from "@/lib/panel/servidor";
import { DeudaSocios, type DeudaConSocios } from "./DeudaSocios";
import { MorosidadResultado, type Morosidad } from "./Etapa15";
import { PorSede, type ResultadoPorSede } from "./PorSede";
import { TasaCobro, type TasaDeCobro } from "./TasaCobro";

const MOTIVO_BAJA: Record<string, string> = { precio: "Precio", horario: "Horario", mudanza: "Se mudó", otro_gimnasio: "Otro gimnasio", sin_tiempo: "Sin tiempo", insatisfecho: "No le gustó", otro: "Otro" };

type Encuestas = { respuestas: number; nps: number | null; promotores: { socio_id: string; nombre: string; telefono: string | null; puntaje: number }[]; detractores: { socio_id: string; nombre: string; puntaje: number }[] };

export async function MasDelMes({ gimnasioId, mes, enCurso }: { gimnasioId: string; mes: string; enCurso: boolean }) {
  const g = { p_gimnasio_id: gimnasioId };
  const [tasa, moro, numeros, porSede, deuda, encuestas, cupones, motivos] = await rpcLote(
    lectura<TasaDeCobro>("tasa_de_cobro", { ...g, p_mes: mes }),
    lectura<Morosidad>("morosidad_resultado", g),
    lectura<NumerosRetencion>("retencion_numeros", g),
    lectura<ResultadoPorSede>("resultado_por_sede", { ...g, p_mes: mes }),
    lectura<DeudaConSocios>("deuda_con_socios", g),
    lectura<Encuestas>("encuestas_panel", g),
    lectura<{ codigo: string; usos: number; socios: number }[]>("cupones_panel", g),
    lectura<{ motivo: string; cantidad: number }[]>("motivos_baja_mes", { ...g, p_mes: mes }),
  );
  const r = { en_curso: enCurso };
  return (
    <div className="space-y-8" data-mas-del-mes>
      <TasaCobro t={tasa} />
      <MorosidadResultado m={moro} />
      {porSede.sedes.length > 1 && <PorSede d={porSede} />}
      {r.en_curso && <DeudaSocios d={deuda} />}
        {enCurso && (
          <section aria-labelledby="socios-numeros">
            <h2 id="socios-numeros" className="d2-h2">Socios</h2>
            <NumerosDeRetencion n={numeros} />
          </section>
        )}

        {encuestas.respuestas > 0 && (
          <section aria-labelledby="encuesta" data-encuesta-resultado>
            <h2 id="encuesta" className="d2-h2"><Icono nombre="estrella" /> ¿Nos recomiendan?</h2>
            <p className="texto-suave mb-3">{encuestas.respuestas} {encuestas.respuestas === 1 ? "respuesta" : "respuestas"} en 90 días · puntaje {encuestas.nps ?? "—"} (los que dan 9 o 10, menos los que dan 6 o menos).</p>
            {encuestas.promotores.length > 0 && (
              <details className="tarjeta p-4"><summary className="cursor-pointer"><Icono nombre="corazon" /> {encuestas.promotores.length} te recomiendan: invitalos a traer a un amigo</summary>
                <ul className="mt-2 space-y-1">{encuestas.promotores.map((p) => (
                  <li key={p.socio_id} className="text-sm"><LinkPanel href={`/panel/socios/${p.socio_id}`} siNoEsta="texto" className="underline">{p.nombre}</LinkPanel> · {p.puntaje}</li>
                ))}</ul>
              </details>
            )}
            {encuestas.detractores.length > 0 && (
              <details className="tarjeta p-4 mt-2"><summary className="cursor-pointer"><Icono nombre="punto-naranja" /> {encuestas.detractores.length} dieron 6 o menos</summary>
                <ul className="mt-2 space-y-1">{encuestas.detractores.map((p) => (
                  <li key={p.socio_id} className="text-sm"><LinkPanel href={`/panel/socios/${p.socio_id}`} siNoEsta="texto" className="underline">{p.nombre}</LinkPanel> · {p.puntaje}</li>
                ))}</ul>
              </details>
            )}
          </section>
        )}

        {cupones.some((c) => c.usos > 0) && (
          <section aria-labelledby="cupones" data-cupones-resultado>
            <h2 id="cupones" className="d2-h2"><Icono nombre="etiqueta" /> Cupones</h2>
            <ul className="tarjeta divide-y divide-[var(--borde)]">{cupones.filter((c) => c.usos > 0).map((c) => (
              <li key={c.codigo} className="flex justify-between gap-3 px-4 py-3"><span className="numero">{c.codigo}</span><span className="texto-suave">{c.usos} {c.usos === 1 ? "uso" : "usos"} · trajo {c.socios} {c.socios === 1 ? "socio" : "socios"}</span></li>
            ))}</ul>
          </section>
        )}

        {motivos.length > 0 && (
          <section aria-labelledby="motivos" data-motivos-baja>
            <h2 id="motivos" className="d2-h2">Por qué se fueron</h2>
            <ul className="tarjeta divide-y divide-[var(--borde)]">{motivos.map((m) => (
              <li key={m.motivo} className="flex justify-between gap-3 px-4 py-3"><span>{MOTIVO_BAJA[m.motivo] ?? m.motivo}</span><span className="numero">{m.cantidad}</span></li>
            ))}</ul>
          </section>
        )}

    </div>
  );
}
