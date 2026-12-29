import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { headers } from "next/headers";
import { fechaCorta, formatearPesos } from "@/lib/formato";
import { miSocio } from "@/lib/app/socio";
import { intentar } from "@/lib/panel/intentar";
import { rpc } from "@/lib/panel/servidor";
import { ComprarPlan, type OpcionesCompra } from "./ComprarPlan";

export const metadata: Metadata = { title: "Mi plan" };

/** VD-39 (D28): cambiar de plan o comprar un pase / pack desde la app, con lo que queda a favor calculado por la base. */
export default async function PlanSocio({ searchParams }: { searchParams: Promise<{ socio?: string }> }) {
  const pedido = (await searchParams).socio;
  return intentar(async () => {
    const { g, yo } = await miSocio(pedido);
    if (yo.elegir || !yo.socio) return <p className="texto-suave">Elegí primero <Link href="/app" className="underline">qué socio sos</Link>.</p>;
    const s = yo.socio;
    const q = yo.socios.length > 1 ? `?socio=${s.socio_id}` : "";
    const opciones = await rpc<OpcionesCompra>("opciones_compra_app", { p_socio_id: s.socio_id }, { lectura: true });
    // 29/11 (con la llave): su precio y cuándo le toca pagar. Todo sale de la base: el precio del plan (privado.precio_para, en miSocio) y
    // el fin de lo que tiene cubierto (privado.calcular_acceso, el veredicto de siempre). Acá no se hace ninguna cuenta de plata.
    const conLlave = (await headers()).get("x-gimnasio-organizacion") === "si";
    const v = yo.acceso; const zona = yo.zona ?? "America/Argentina/Buenos_Aires";
    const precio = yo.plan?.precio_transferencia ?? null;
    // vence_en es la medianoche que cierra la cobertura: el día de pagar es el anterior ("vence el 07/12" en el Inicio).
    const pagaEl = v?.vence_en ? fechaCorta(new Date(new Date(v.vence_en).getTime() - 1), zona) : null;
    return (
      <div className="space-y-6" data-plan-socio>
        <Link href={`/app/yo${q}`} className="texto-suave inline-flex min-h-11 items-center">← Volver</Link>
        <div>
          <h1 className="titular text-[28px]">Mi plan</h1>
          <p className="texto-suave text-lg mt-1">{opciones.plan_actual ? <>Ahora estás en <b>{opciones.plan_actual.nombre}</b>.</> : "Todavía no tenés un plan mensual."} {opciones.plan_actual ? "Elegí otro plan o un pase." : "Elegí un plan o un pase."}</p>
        </div>
        {conLlave && opciones.plan_actual && (
          <section className="tarjeta p-5 space-y-1" aria-label="Tu plan ahora" data-mi-plan-ahora>
            <p className="etiqueta">Tu plan</p>
            <p className="text-xl"><b>{yo.plan?.nombre ?? opciones.plan_actual.nombre}</b>{precio != null && <> · <span className="numero" data-mi-plan-precio>{formatearPesos(precio)}</span> pagando por transferencia</>}</p>
            {v?.puede && pagaEl && <p className="texto-suave" data-mi-plan-paga>Te toca pagar el <b>{pagaEl}</b>.</p>}
            {v && !v.puede && <p className="texto-suave" data-mi-plan-paga>{v.texto}</p>}
          </section>
        )}
        <ComprarPlan socioId={s.socio_id} gimnasioId={g.id} opciones={opciones} />
      </div>
    );
  });
}
