// VD-11 · El mapa central de rutas del menú. Cada sección del menú nuevo
// (doc 03 §1) apunta a la pantalla que existe HOY; cuando una pantalla nueva
// nazca (VD-13 Para hacer hoy, VD-15 Interesados en Socios, VD-18 Productos y
// stock), solo se cambia el destino acá. Nada más del menú se toca.
//
// Regla: toda ruta vieja sigue andando o redirige. Los accesos rápidos
// guardados se guardan por CLAVE (no por ruta), así que cambiar un destino no
// rompe ninguno. Si una pantalla nueva ocupa una ruta nueva, la vieja se
// agrega a REDIRECCIONES (y se redirige desde su page.tsx con redirect()).

/** Destino de cada sección del menú, por clave. Un solo lugar para cambiarlo. */
export const DESTINO = {
  entrada: "/panel/entrada",
  clases: "/panel/clases",
  avisos: "/panel/avisos",
  tareas: "/panel/tareas",              // VD-13: "Para hacer hoy"
  hoy: "/panel/hoy",                    // Pase 2.0 · organización: la lista única de Para hacer hoy (con la llave; sin ella lleva a tareas)
  vencen_hoy: "/panel/vencen-hoy",      // "Vencen y cobrar"
  socios: "/panel/socios",
  retencion: "/panel/retencion",        // "Retención y números"
  rutinas: "/panel/rutinas",
  eventos: "/panel/eventos",
  prospectos: "/panel/prospectos",      // VD-15: "Interesados" dentro de Socios
  mensajes: "/panel/mensajes",          // VD-38: lo que los socios le escriben al gimnasio
  incidentes: "/panel/incidentes",      // VD-46I: lo que pasó en la sala, sin diagnóstico
  maquinas: "/panel/maquinas",          // VD-54: máquinas fuera de servicio, quién las arregla y su historial
  lockers: "/panel/lockers",            // VD-55: lockers, quién los tiene y cuándo vencen
  pt: "/panel/pt",                      // VD-58: turnos con personal trainer
  vender: "/panel/vender",             // VD-18: "Productos y stock" (D21)
  caja: "/panel/caja",
  transferencias: "/panel/transferencias",
  resultado: "/panel/resultado",
  gastos: "/panel/gastos",
  profes: "/panel/profes",             // VD-52: liquidación de profes
  fichar: "/panel/fichar",             // VD-53: fichaje del equipo y mis horas
  horas: "/panel/horas",               // VD-53: horas del equipo
  control: "/panel/control",
  resumen: "/panel/resumen",
  planes: "/panel/planes",
  pagina: "/panel/pagina",
  equipo: "/panel/equipo",
  configuracion: "/panel/configuracion",
  nuevo_socio: "/panel/socios/nuevo",
} as const;

/**
 * Rutas que existieron antes del menú nuevo y tienen que seguir abriendo (o
 * redirigir). Las usan el barrido y el e2e de VD-11: ninguna se puede perder.
 */
export const RUTAS_VIEJAS: string[] = [
  "/panel/tareas", "/panel/avisos", "/panel/vencen-hoy", "/panel/retencion", "/panel/prospectos",
  "/panel/vender", "/panel/planes", "/panel/resumen", "/panel/resultado", "/panel/transferencias",
  "/panel/caja", "/panel/clases", "/panel/entrada", "/panel/socios", "/panel/rutinas", "/panel/eventos",
];

/** Ruta vieja → ruta nueva, cuando una pantalla se muda. Hoy ninguna se mudó. */
export const REDIRECCIONES: Record<string, string> = {};

/** A dónde lleva hoy una ruta (la nueva si se mudó, la misma si no). */
export const rutaActual = (ruta: string): string => REDIRECCIONES[ruta] ?? ruta;

/** Vuelta grande 29/11 · ítem 1: la primera pestaña de cada bloque (/panel/bloque/<x> sin ?pestana=). Igual a BLOQUES en organizacion.ts
 *  (lo controla organizacion.test.ts); acá para no llevar BLOQUES al navegador. */
export const PRIMERA_PESTANA: Record<string, keyof typeof DESTINO> = {
  hoy: "hoy", socios: "socios", extras: "pt", caja: "caja", resultado: "resultado", sueldos: "horas", sala: "rutinas", ajustes: "configuracion",
};

/** La dirección de siempre de una pantalla: dentro de un bloque, la de su pestaña (para las ayudas y lo que se guarda por pantalla). */
export function rutaDeSiempre(pathname: string, pestana: string | null): string {
  const b = /^\/panel\/bloque\/([a-z]+)$/.exec(pathname)?.[1];
  if (!b) return pathname;
  const s = (pestana && pestana in DESTINO ? pestana : PRIMERA_PESTANA[b]) as keyof typeof DESTINO | undefined;
  return s === "prospectos" ? DESTINO.socios : s ? DESTINO[s] : pathname;
}
