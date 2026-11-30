// Vuelta grande 29/11 · ítem 2: los grupos de Manejo (los de siempre más "Equipo"). Módulo chico aparte: lo usa el menú en el navegador
// sin llevarse BLOQUES (organizacion.ts) al JS de cada ruta.
import type { Grupo } from "./secciones";
export type GrupoManejo = Grupo | "Equipo";
export const GRUPOS_MANEJO: GrupoManejo[] = ["Hoy", "Socios", "Plata", "Gimnasio", "Equipo"];
