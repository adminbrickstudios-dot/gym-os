// Vuelta grande 29/11 · ítem 1: la dirección de siempre de una pantalla dentro de un bloque (/panel/bloque/<x>?pestana=<sección>). Módulo
// chico aparte, sin DESTINO: va al navegador (ayudas, origen de las listas, ayuda a BRIK) y no tiene que sumar JS a cada ruta. La dirección
// de una sección es /panel/<clave con guiones> (rutas.test.ts lo controla contra DESTINO).

/** La primera pestaña de cada bloque (/panel/bloque/<x> sin ?pestana=). Igual a BLOQUES (organizacion.test.ts lo controla). */
export const PRIMERA_PESTANA: Record<string, string> = {
  hoy: "hoy", socios: "socios", extras: "pt", caja: "caja", resultado: "resultado", sueldos: "horas", sala: "rutinas", ajustes: "configuracion",
};

export function rutaDeSiempre(pathname: string, pestana: string | null): string {
  const b = /^\/panel\/bloque\/([a-z]+)$/.exec(pathname)?.[1];
  if (!b) return pathname;
  const s = pestana && /^[a-z_]+$/.test(pestana) ? pestana : PRIMERA_PESTANA[b];
  if (!s) return pathname;
  return s === "prospectos" ? "/panel/socios" : `/panel/${s.replace(/_/g, "-")}`;
}
