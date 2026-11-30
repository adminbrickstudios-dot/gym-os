import type { LandingPublicada } from "@/lib/landing";

/** El "Planes desde" de la página del gimnasio. */
export function precioDesde(landing: LandingPublicada): number | null {
  if (!landing.mostrar_precios) return null;
  // 29/11: "Planes desde" cuenta solo los planes por mes (membresía de 1 mes): el pase diario o un pack lo hacían parecer más barato.
  const precios = landing.planes.filter((p) => p.tipo === "membresia" && (p.duracion_meses ?? 1) === 1)
    .map((p) => (p.precio == null ? NaN : Number(p.precio))).filter((n) => Number.isFinite(n) && n > 0);
  return precios.length ? Math.min(...precios) : null;
}
