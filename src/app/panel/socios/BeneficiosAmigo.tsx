// Lo que ganó este socio por traer amigos (días o cupón para usar al cobrar). Solo si hay algo.
import { rpc } from "@/lib/panel/servidor";
import { llavePrendida } from "@/lib/panel/llaves";

type Ben = { amigo: string; tipo: string; valor: number; cupon: string | null; cupon_usado: boolean; cuando: string };

export async function BeneficiosAmigo({ socioId, rol }: { socioId: string; rol: string }) {
  if (rol === "profe" || !(await llavePrendida("trae_amigo"))) return null;
  const lista = await rpc<Ben[]>("beneficios_referido_socio", { p_socio_id: socioId }).catch(() => [] as Ben[]);
  if (lista.length === 0) return null;
  return (
    <section className="tarjeta p-4 mt-4" data-beneficios-amigo>
      <h3 className="titular text-lg">Por traer amigos</h3>
      <ul className="texto-suave text-sm">{lista.map((b, i) => (
        <li key={i}>{b.amigo}: {b.tipo === "dias" ? `${b.valor} días gratis ya sumados` : b.cupon_usado ? `cupón ${b.cupon} ya usado` : `cupón ${b.cupon} (${b.valor}% de descuento, un solo uso)`}</li>))}</ul>
    </section>
  );
}
