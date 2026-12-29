/** Etapa 23 · 5: si la última vez llegó a las repeticiones de la rutina, hoy se le propone el escalón siguiente (2,5 kg). Sin dato, no se propone nada. */
export function pesoSugerido(ultimo: { peso: number | null; repeticiones: number | null } | null | undefined, objetivo: number | string | null): number | null {
  const meta = Number.parseInt(String(objetivo ?? ""), 10);
  if (!ultimo || ultimo.peso == null || ultimo.repeticiones == null || !Number.isFinite(meta) || Number(ultimo.peso) <= 0) return null;
  return ultimo.repeticiones >= meta ? Number(ultimo.peso) + 2.5 : null;
}

export const kilos = (n: number) => String(n).replace(".", ",");
