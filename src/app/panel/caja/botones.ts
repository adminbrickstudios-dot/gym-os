// Orden y ocultos de los botones de Cobrar y vender (llave caja_2). Solo cambia lo que se ve.
export type Botones = { orden: string[]; ocultos: string[] };

/** Los ordenados primero, en su orden; los nuevos (sin lugar todavía) al final, como venían. */
export function ordenar<T>(lista: T[], id: (x: T) => string, { orden }: Botones): T[] {
  const lugar = (x: T) => { const i = orden.indexOf(id(x)); return i < 0 ? orden.length : i; };
  return [...lista].sort((a, b) => lugar(a) - lugar(b));
}

/** Lleva `que` al lugar de `donde` (dentro de la lista visible) y devuelve el orden completo de esa lista. */
export function mover(ids: string[], que: string, donde: string): string[] {
  const desde = ids.indexOf(que), hasta = ids.indexOf(donde);
  if (desde < 0 || hasta < 0 || desde === hasta) return ids;
  const r = [...ids];
  r.splice(desde, 1);
  r.splice(hasta, 0, que);
  return r;
}
