// Etapa 23 · velocidad: lo precargado que se invalida se vuelve a traer solo si la persona tocó algo desde que se pidió (guardó, navegó).
// Una pantalla quieta (recepción, la app abierta) no vuelve a pedir nada sola.
let accion = 0;
if (typeof window !== "undefined") {
  for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, () => { accion = performance.now(); }, true);
}
export const actuoDesde = (momento: number) => accion > momento;
