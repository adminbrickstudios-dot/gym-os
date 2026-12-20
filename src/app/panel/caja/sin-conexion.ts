// Etapa 3 · prueba obligatoria: ventas sin conexión que suben al volver SIN duplicar. La venta se guarda en el aparato con su clave de
// operación (la misma que usa la base para no cobrar dos veces) y se manda sola cuando vuelve internet. Nada se decide acá: la base valida
// precio, stock y caja igual que siempre; si la rechaza, queda a la vista con su motivo.
export type VentaGuardada = { clave: string; en: string; resumen: string; datos: Record<string, unknown>; error?: string };
type Almacen = Pick<Storage, "getItem" | "setItem">;
export const LLAVE_COLA = "gymos.caja.cola";
const MAX = 200;

export function leerCola(a: Almacen): VentaGuardada[] {
  try { const v = JSON.parse(a.getItem(LLAVE_COLA) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
const escribir = (a: Almacen, v: VentaGuardada[]) => { try { a.setItem(LLAVE_COLA, JSON.stringify(v.slice(-MAX))); } catch { /* sin almacenamiento */ } };

/** Guarda la venta; la misma clave no se guarda dos veces. */
export function guardarVenta(a: Almacen, v: Omit<VentaGuardada, "error">): VentaGuardada[] {
  const cola = leerCola(a);
  if (!cola.some((x) => x.clave === v.clave)) cola.push(v);
  escribir(a, cola);
  return cola;
}
export function sacarVenta(a: Almacen, clave: string): VentaGuardada[] {
  const cola = leerCola(a).filter((x) => x.clave !== clave);
  escribir(a, cola);
  return cola;
}
export function marcarError(a: Almacen, clave: string, error: string): VentaGuardada[] {
  const cola = leerCola(a).map((x) => (x.clave === clave ? { ...x, error } : x));
  escribir(a, cola);
  return cola;
}

/** ¿El fallo es de red (no una respuesta de la base)? */
export function esFalloDeRed(e: unknown, enLinea: boolean): boolean {
  if (!enLinea) return true;
  const m = e instanceof Error ? e.message : String(e);
  return /failed to fetch|network|load failed|fetch failed|sin conexi/i.test(m);
}

/** Manda las pendientes de a una, en orden. Con `cobrar` que repite la clave, una venta ya cobrada vuelve igual y no se duplica. */
export async function mandarPendientes(
  a: Almacen,
  cobrar: (datos: Record<string, unknown>) => Promise<{ error?: string; codigo?: string; venta?: unknown }>,
): Promise<{ mandadas: number; conError: number; sigueSinRed: boolean }> {
  let mandadas = 0, conError = 0;
  for (const v of leerCola(a)) {
    if (v.error) { conError++; continue; }
    try {
      const r = await cobrar(v.datos);
      if (r.error) { marcarError(a, v.clave, r.error); conError++; } else { sacarVenta(a, v.clave); mandadas++; }
    } catch (e) {
      if (esFalloDeRed(e, typeof navigator === "undefined" ? true : navigator.onLine)) return { mandadas, conError, sigueSinRed: true };
      marcarError(a, v.clave, e instanceof Error ? e.message : "No se pudo mandar"); conError++;
    }
  }
  return { mandadas, conError, sigueSinRed: false };
}
