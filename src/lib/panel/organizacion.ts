// Pase 2.0 · organización (Mateo, 26/11 · DISENO.md § "Pase 2.0 · Organización", docs/base/pista/organizacion/menu-en-bloques.png).
// El menú baja de 29 entradas a 12, en cuatro bloques de tres. Lo que se usa junto va en una pantalla con PESTAÑAS (?pestana=): cada pestaña es
// una sección de siempre (secciones.ts), con sus roles y su "apagable". Nada se borra: cada pantalla de hoy sigue existiendo como pestaña,
// su dirección vieja lleva a su pestaña (el proxy, con la llave prendida) y Ctrl K la encuentra por su nombre viejo.
// Solo con la llave pase_2_organizacion: apagada, el menú es el de siempre.
import { DESTINO } from "./rutas";
import { GRUPOS_MANEJO, type GrupoManejo } from "./grupos-manejo";
export { GRUPOS_MANEJO, type GrupoManejo };
import type { Grupo, Seccion } from "./secciones";

export type Pestana = { seccion: keyof typeof DESTINO; titulo: string };
export type Bloque = {
  clave: string;
  grupo: Grupo;
  emoji: string;
  titulo: string;
  /** Nombre corto para la grilla de "Más" del celular (si el título no entra). */
  corto?: string;
  /** La línea chica que explica qué es (DISENO.md: "Cada entrada del menú lleva su línea chica"). */
  linea: string;
  pestanas: Pestana[];
};

export const BLOQUES: Bloque[] = [
  // HOY
  { clave: "entrada", grupo: "Hoy", emoji: "puerta", titulo: "Entrada", linea: "Quién entra, y si no puede, por qué", pestanas: [{ seccion: "entrada", titulo: "Entrada" }] },
  { clave: "hoy", grupo: "Hoy", emoji: "ok", titulo: "Para hacer hoy", linea: "Cobrar, avisar, aprobar, contestar",
    pestanas: [{ seccion: "hoy", titulo: "Para hacer hoy" }, { seccion: "tareas", titulo: "Tareas" }, { seccion: "avisos", titulo: "Avisos de hoy" }, { seccion: "vencen_hoy", titulo: "Vencen y cobrar" },
      { seccion: "transferencias", titulo: "Transferencias" }, { seccion: "prospectos", titulo: "Interesados" }] },
  { clave: "clases", grupo: "Hoy", emoji: "calendario", titulo: "Clases", linea: "Cupos, reservas y presentes", pestanas: [{ seccion: "clases", titulo: "Clases" }] },
  // SOCIOS
  { clave: "socios", grupo: "Socios", emoji: "usuarios", titulo: "Socios", linea: "Todos, interesados, se están yendo",
    pestanas: [{ seccion: "socios", titulo: "Socios" }, { seccion: "retencion", titulo: "Dejaron de venir" }, { seccion: "prospectos", titulo: "Interesados" }] },
  { clave: "mensajes", grupo: "Socios", emoji: "mensaje", titulo: "Mensajes", linea: "Consultas y quejas, para contestar", pestanas: [{ seccion: "mensajes", titulo: "Mensajes" }] },
  { clave: "extras", grupo: "Socios", emoji: "objetivo", titulo: "Extras", linea: "PT, lockers, eventos",
    pestanas: [{ seccion: "pt", titulo: "Personal trainer" }, { seccion: "lockers", titulo: "Lockers" }, { seccion: "eventos", titulo: "Eventos" }] },
  // PLATA
  { clave: "caja", grupo: "Plata", emoji: "plata", titulo: "Caja y ventas", linea: "Caja, vender productos, stock",
    pestanas: [{ seccion: "caja", titulo: "Caja" }, { seccion: "vender", titulo: "Vender" }] },
  { clave: "resultado", grupo: "Plata", emoji: "tendencia", titulo: "Resultado del mes", corto: "Resultado", linea: "Ingresos, gastos, ganancia",
    pestanas: [{ seccion: "resultado", titulo: "Resultado" }, { seccion: "gastos", titulo: "Gastos" }, { seccion: "resumen", titulo: "Resumen del día" }] },
  { clave: "sueldos", grupo: "Plata", emoji: "recibo", titulo: "Equipo y sueldos", corto: "Sueldos", linea: "Horas y lo que se le debe",
    pestanas: [{ seccion: "horas", titulo: "Horas del equipo" }, { seccion: "profes", titulo: "Sueldos" }] },
  // GIMNASIO
  { clave: "planes", grupo: "Gimnasio", emoji: "etiqueta", titulo: "Planes y precios", corto: "Planes", linea: "Lo que vendés y cuánto cuesta", pestanas: [{ seccion: "planes", titulo: "Planes y precios" }] },
  { clave: "sala", grupo: "Gimnasio", emoji: "pesa", titulo: "Sala y rutinas", corto: "Sala", linea: "Rutinas, máquinas, incidentes",
    pestanas: [{ seccion: "rutinas", titulo: "Rutinas" }, { seccion: "maquinas", titulo: "Máquinas" }, { seccion: "incidentes", titulo: "Incidentes" }] },
  { clave: "ajustes", grupo: "Gimnasio", emoji: "ajustes", titulo: "Ajustes", linea: "Marca, página, equipo, control",
    pestanas: [{ seccion: "configuracion", titulo: "Marca y reglas" }, { seccion: "pagina", titulo: "Tu página" }, { seccion: "equipo", titulo: "Equipo y permisos" }, { seccion: "control", titulo: "Control" }] },
];

/** Dirección de un bloque: la pantalla de siempre si tiene una sola pestaña; si no, la pantalla con pestañas. */
export const rutaBloque = (b: Bloque, pestana?: string) =>
  b.pestanas.length === 1 ? DESTINO[b.pestanas[0].seccion] : `/panel/bloque/${b.clave}${pestana ? `?pestana=${pestana}` : ""}`;

/**
 * La dirección de un bloque para ESTA persona (29/11): abre en la primera pestaña que su rol ve. Sin ?pestana= el proxy abre la primera del
 * bloque, que puede no ser suya (la recepción en Sala abría Rutinas: "No tenés acceso"). Qué ve cada rol no cambia: lo decide la base.
 */
export const rutaBloquePara = (b: Bloque & { visibles: Pestana[] }) =>
  b.visibles[0] && b.visibles[0].seccion !== b.pestanas[0].seccion ? rutaBloque(b, b.visibles[0].seccion) : rutaBloque(b);

/**
 * La dirección vieja de cada pantalla que pasó a ser pestaña → su pestaña (la primera vez que aparece en el menú: Interesados queda en Socios,
 * donde estaba). Lo usa el proxy, solo con la llave prendida. Las de una sola pestaña no se mueven.
 */
export const REDIRECCION_BLOQUE: Record<string, string> = Object.fromEntries(
  BLOQUES.filter((b) => b.pestanas.length > 1).flatMap((b) => b.pestanas
    // "Interesados" está en Para hacer hoy y en Socios: su dirección vieja va a Socios (donde estaba en el menú de antes).
    .filter((p) => p.seccion !== "prospectos" || b.clave === "socios")
    .map((p) => [DESTINO[p.seccion], `/panel/bloque/${b.clave}?pestana=${p.seccion}`] as const)));

/** Las pestañas que esta persona ve (mismo criterio que el menú de siempre: su rol y lo que el gimnasio apagó). */
/** next.config las redirige antes de llegar al proxy. */
const MUDADAS: Record<string, string> = { "/panel/vender": "/panel/caja" };

/**
 * La dirección FINAL de un link interno (Etapa 23): la única cuenta, que usan los links (`Enlace`), los `router.push` y el proxy. Así ningún
 * link de la app pasa por un 307. Si la pantalla usaba ?pestana= para lo suyo, viaja como ?sub=.
 */
export function direccionFinal(href: string): string {
  const [, camino = "", consulta = "", ancla = ""] = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(href) ?? [];
  const ruta = MUDADAS[camino] ?? camino;
  const destino = REDIRECCION_BLOQUE[ruta];
  if (!destino) return ruta === camino ? href : ruta + consulta + ancla;
  const [nueva, propiaDelBloque] = destino.split("?");
  const viejos = new URLSearchParams(consulta);
  const nuevos = new URLSearchParams(propiaDelBloque);
  const propia = viejos.get("pestana");
  viejos.delete("pestana");
  if (propia) nuevos.set("sub", propia);
  viejos.forEach((v, k) => nuevos.append(k, v));
  return `${nueva}?${nuevos}${ancla}`;
}

export function pestanasPara(b: Bloque, secciones: Pick<Seccion, "clave">[]): Pestana[] {
  const visibles = new Set(secciones.map((s) => s.clave));
  // La lista única de Para hacer hoy: la base la da a dueño, encargado y recepción (privado.exigir_organizacion). Se muestra a quien ve
  // "tareas" y además el mostrador (Avisos de hoy, que no se apaga): al profe no (29/11: antes la veía y le decía "No tenés acceso").
  return b.pestanas.filter((p) => visibles.has(p.seccion) || (p.seccion === "hoy" && visibles.has("tareas") && visibles.has("avisos")));
}

/** Los bloques que esta persona ve: un bloque sin pestañas visibles no aparece (DISENO.md, regla 4). */
export function bloquesPara(secciones: Pick<Seccion, "clave">[]): (Bloque & { visibles: Pestana[] })[] {
  return BLOQUES.map((b) => ({ ...b, visibles: pestanasPara(b, secciones) })).filter((b) => b.visibles.length > 0);
}

/** La barra de abajo del celular con la llave: Inicio · Entrada · Hoy · Socios · Más (DISENO.md). Solo los que el rol ve. */
// ── Vuelta grande 29/11 · ítem 2 · Navegación: lateral con lo principal + "Manejo" ───────────────────────────────────────────
/** Lo principal por defecto (si el gimnasio no eligió para ese rol): Entrada, Para hacer hoy, Socios y Caja. Inicio va siempre. */
// Clases va también (solo aparece si el gimnasio tiene clases y el rol las ve): un box o un estudio de yoga la usa todo el día, y el profe la tiene a mano.
export const LATERAL_POR_DEFECTO = ["entrada", "hoy", "socios", "caja", "clases"];
/** Los grupos de Manejo (grupos-manejo.ts): los de siempre más "Equipo" (Equipo y sueldos sale de Plata). */
export const grupoManejo = (b: Pick<Bloque, "clave" | "grupo">): GrupoManejo => (b.clave === "sueldos" ? "Equipo" : b.grupo);
/** Los bloques principales de esta persona, en el orden elegido; solo los que su rol ve (lo que no ve no aparece en ningún lado). */
export function principalesDe<B extends Pick<Bloque, "clave">>(bloques: B[], lateral?: string[] | null): B[] {
  const elegidos = lateral && lateral.length ? lateral : LATERAL_POR_DEFECTO;
  return elegidos.map((c) => bloques.find((b) => b.clave === c)).filter((b): b is B => !!b);
}

export function barraCelular(secciones: Pick<Seccion, "clave">[], lateral?: string[] | null): { clave: string; ruta: string; emoji: string; titulo: string }[] {
  const bloques = bloquesPara(secciones);
  // Vuelta grande 29/11 · ítem 2: Inicio + las tres primeras principales del lateral (de datos, por gimnasio y rol) + Manejo (en la barra).
  const principales = principalesDe(bloques, lateral).slice(0, 3);
  return [{ clave: "inicio", ruta: "/panel", emoji: "inicio", titulo: "Inicio" },
    ...principales.map((b) => ({ clave: b.clave, ruta: rutaBloquePara(b), emoji: b.emoji, titulo: b.clave === "hoy" ? "Hoy" : b.corto ?? b.titulo }))];
}

/** Lo que el menú necesita de cada bloque (se arma en el servidor y viaja al menú): su dirección y las direcciones que lo marcan activo. */
export type BloqueMenu = { clave: string; grupo: Grupo; emoji: string; titulo: string; corto?: string; linea: string; ruta: string; secciones: string[]; rutas: string[];
  /** Vuelta grande · ítem 2: va en el lateral (lo principal); el resto se ve en Manejo. */ principal: boolean; grupoManejo: GrupoManejo };
export function menuBloques(secciones: Pick<Seccion, "clave">[], lateral?: string[] | null): BloqueMenu[] {
  const bloques = bloquesPara(secciones);
  // Lo principal va primero y en el orden elegido; el resto, en el orden de siempre.
  const elegidos = principalesDe(bloques, lateral);
  const principales = new Set(elegidos.map((b) => b.clave));
  return [...elegidos, ...bloques.filter((b) => !principales.has(b.clave))].map((b) => ({ principal: principales.has(b.clave), grupoManejo: grupoManejo(b),
    clave: b.clave, grupo: b.grupo, emoji: b.emoji, titulo: b.titulo, corto: b.corto, linea: b.linea, ruta: rutaBloquePara(b),
    secciones: b.visibles.map((p) => p.seccion), rutas: [`/panel/bloque/${b.clave}`, ...b.visibles.map((p) => DESTINO[p.seccion])],
  }));
}
