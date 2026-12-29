const DISCOS = [25, 20, 15, 10, 5, 2.5, 1.25];

/** Etapa 23 · 5: qué discos van de cada lado de una barra de 20 kg. Null si el peso no se arma justo con discos (o es menos que la barra). */
export function discosPorLado(peso: number, barra = 20): number[] | null {
  let falta = (peso - barra) / 2;
  if (!Number.isFinite(falta) || falta <= 0) return null;
  const van: number[] = [];
  for (const d of DISCOS) while (falta >= d - 1e-9) { van.push(d); falta -= d; }
  return falta < 1e-9 ? van : null;
}
