// Menú del diseño 2 (moldes de docs/base/diseno): Inicio · HOY: Entrada, Para hacer hoy, Clases · SOCIOS: Socios, Interesados, Rutinas ·
// PLATA: Caja, Planes y precios, Resultado, Cantina. Lo demás (Mensajes, Extras, Sueldos, Sala, Ajustes) queda en Manejo, como siempre.
// No cambia qué ve cada rol: parte de los bloques que el rol ya ve y suma Interesados, Rutinas y Cantina solo si su sección es visible.
import type { BloqueMenu } from "./organizacion";

const ORDEN = ["entrada", "hoy", "clases", "socios", "interesados", "rutinas", "caja", "planes", "resultado", "cantina"];

export function menuDiseno2(bloques: BloqueMenu[], visibles: Set<string>, conCantina: boolean): BloqueMenu[] {
  const extra: BloqueMenu[] = [];
  const nuevo = (clave: string, grupo: BloqueMenu["grupo"], emoji: string, titulo: string, linea: string, ruta: string): BloqueMenu =>
    ({ clave, grupo, emoji, titulo, linea, ruta, secciones: [], rutas: [ruta], principal: true, grupoManejo: grupo });
  if (visibles.has("prospectos")) extra.push(nuevo("interesados", "Socios", "estrella", "Interesados", "Los que quieren probar", "/panel/prospectos"));
  if (visibles.has("rutinas")) extra.push(nuevo("rutinas", "Socios", "pesa", "Rutinas", "Ejercicios y rutinas para los socios", "/panel/rutinas"));
  if (conCantina) extra.push(nuevo("cantina", "Plata", "carrito", "Cantina", "Productos, stock y pedidos", "/panel/cantina"));
  const todos = [...bloques.map((b) => (b.clave === "planes" ? { ...b, grupo: "Plata" as const, grupoManejo: "Plata" as const } : b)), ...extra];
  // Las rutinas ya no cuelgan de «Sala»: ahí queda lo demás (máquinas, incidentes).
  const sinDuplicar = todos.map((b) => (b.clave === "sala" ? { ...b, titulo: "Sala", rutas: b.rutas.filter((r) => r !== "/panel/rutinas") } : b));
  const rank = (b: BloqueMenu) => { const i = ORDEN.indexOf(b.clave); return i < 0 ? 99 : i; };
  return sinDuplicar.map((b) => ({ ...b, principal: ORDEN.includes(b.clave) })).sort((a, b) => rank(a) - rank(b));
}
