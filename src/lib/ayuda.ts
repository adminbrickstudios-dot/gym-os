// VD-31 · Los textos de ayuda de cada pantalla, todos en este archivo (castellano rioplatense, una o dos
// líneas, que digan qué hacer). El globo sale la primera vez que una persona abre la pantalla; qué ya vio
// se guarda en la base, por usuario (ayudas_vistas / marcar_ayuda). Para sumar una pantalla: una entrada
// acá (la clave es lo que se guarda) y la ruta en RUTAS_PANEL o RUTAS_APP.
import type { Rol } from "@/lib/panel/secciones";

export type AccionAyuda = { texto: string; href: string };
export type TextoAyuda = { emoji: string; titulo: string; texto: string; acciones?: AccionAyuda[] };
type Ayuda = TextoAyuda & { porRol?: Partial<Record<Rol, string>> };

/** Pantalla del panel (ruta sin barra final) → clave de ayuda. */
export const RUTAS_PANEL: Record<string, string> = {
  "/panel": "inicio",
  "/panel/entrada": "entrada",
  "/panel/socios": "socios",
  "/panel/vencen-hoy": "vencen_hoy",
  "/panel/caja": "caja",
  "/panel/vender": "cobrar",
  "/panel/tareas": "tareas",
  "/panel/planes": "planes",
  "/panel/configuracion": "configuracion",
  "/panel/control": "control",
  "/panel/clases": "clases",
  "/panel/cantina": "cantina",
  "/panel/resultado": "resultado",
  "/panel/prospectos": "interesados",
  "/panel/rutinas": "rutinas",
  "/panel/hoy": "tareas",
  "/panel/manejo": "manejo",
  "/panel/asistente": "asistente",
  "/panel/avisos": "avisos",
  "/panel/equipo": "equipo",
  "/panel/pin": "pin",
  "/panel/retencion": "retencion",
  "/panel/caja/planilla": "caja",
  "/panel/caja/registro": "caja",
  "/panel/caja/reporte": "resultado",
  "/panel/caja/historial": "caja",
  "/panel/caja/numeros": "caja",
};

/** Pantalla de la app del socio → clave. */
export const RUTAS_APP: Record<string, string> = {
  "/app": "app_inicio",
  "/app/clases": "app_clases",
  "/app/rutina": "app_rutina",
  "/app/yo": "app_yo",
};

/** Etapa 18 · E: lo que más se hace en cada pantalla, hasta 3 atajos en el «?» (si la pantalla no está disponible para el rol, el enlace lo lleva a su mensaje de siempre). */
export const ACCIONES_AYUDA: Record<string, AccionAyuda[]> = {
  inicio: [{ texto: "Cobrar", href: "/panel/entrada" }, { texto: "Ver quién vence hoy", href: "/panel/vencen-hoy" }, { texto: "Para hacer hoy", href: "/panel/hoy" }],
  entrada: [{ texto: "Cobrar un pase", href: "/panel/entrada" }, { texto: "Nuevo socio", href: "/panel/socios/nuevo" }, { texto: "Caja", href: "/panel/caja" }],
  socios: [{ texto: "Nuevo socio", href: "/panel/socios/nuevo" }, { texto: "Interesados", href: "/panel/socios?vista=interesados" }, { texto: "Quién vence hoy", href: "/panel/vencen-hoy" }],
  caja: [{ texto: "Abrir o cerrar la caja", href: "/panel/caja" }, { texto: "Planilla del día", href: "/panel/caja/planilla" }, { texto: "Números", href: "/panel/caja/numeros" }],
  clases: [{ texto: "Grilla de la semana", href: "/panel/clases/grilla" }, { texto: "Mis clases", href: "/panel/clases/mis-clases" }, { texto: "Pantalla TV", href: "/panel/clases/tv" }],
  tareas: [{ texto: "Quién vence hoy", href: "/panel/vencen-hoy" }, { texto: "Interesados", href: "/panel/socios?vista=interesados" }, { texto: "Avisos", href: "/panel/avisos" }],
  resultado: [{ texto: "Caja de hoy", href: "/panel/caja" }, { texto: "Planes", href: "/panel/planes" }, { texto: "Retención", href: "/panel/retencion" }],
};

export const AYUDAS: Record<string, Ayuda> = {
  // VD-63: una línea que dice qué es y qué hacer. Sin repetir el título ni llenar.
  inicio: {
    emoji: "inicio", titulo: "Tu inicio",
    texto: "Así viene el día y lo que falta hacer. Tocá un número o un acceso para ir directo.",
    porRol: {
      recepcion: "Quién vence hoy y lo pendiente del mostrador. Tocá un acceso para ir directo.",
      profe: "Tus clases de hoy y tus socios. Tocá un acceso para ir directo.",
    },
  },
  entrada: {
    emoji: "puerta", titulo: "Entrada",
    texto: "Tipeá el DNI o escaneá el QR: verde pasa, rojo se frena y dice por qué.",
    porRol: { recepcion: "Tipeá el DNI de quien llega: te dice si pasa y por qué; si no pasa, cobrale desde acá." },
  },
  socios: {
    emoji: "usuarios", titulo: "Socios",
    texto: "Buscá por nombre, DNI o teléfono y tocá al socio: desde su ficha cobrás, anotás y escribís.",
    porRol: { recepcion: "Buscá al socio y tocalo: desde su ficha cobrás y anotás. Para uno nuevo, “Nuevo socio”." },
  },
  vencen_hoy: {
    emoji: "reloj", titulo: "Vencen y cobrar",
    texto: "A quién avisarle y cobrarle antes de que se vaya: tocá “Cobrar” o mandale el mensaje listo.",
    porRol: { recepcion: "Los que vencen hoy o ya vencieron: cobrales en el mostrador o mandales el aviso." },
  },
  caja: {
    emoji: "plata", titulo: "Caja",
    texto: "Abrí la caja al empezar el turno y cerrala contando la plata: todo lo que cobrás queda anotado.",
    porRol: { recepcion: "Abrí tu turno al llegar y cerralo al irte contando lo que hay: lo que cobrás queda a tu nombre." },
  },
  cobrar: {
    emoji: "carrito", titulo: "Productos y cobros",
    texto: "Vendé productos, pases y packs. Para cobrar una cuota, buscá al socio y tocá “Cobrar”.",
  },
  tareas: {
    emoji: "ok", titulo: "Para hacer hoy",
    texto: "Lo que hay que hacer hoy, con quién y para cuándo: tildá lo terminado y lo que sobra pasa a mañana.",
  },
  planes: {
    emoji: "etiqueta", titulo: "Planes y servicios",
    texto: "Lo que vendés y cuánto cuesta: tocá un plan para cambiar precio o reglas (los socios que ya lo tienen no se tocan).",
  },
  clases: {
    emoji: "calendario", titulo: "Clases",
    texto: "La semana de un vistazo: tocá una clase para ver quién se anotó, tomar presente o avisar. «+ Clase» arma una nueva.",
  },
  cantina: {
    emoji: "carrito", titulo: "Cantina",
    texto: "Lo que vendés y cuánto stock queda. «Vender» cobra al toque, «± ajustar» corrige el conteo y «Pedido» arma lo que falta pedir.",
  },
  resultado: {
    emoji: "tendencia", titulo: "Resultado",
    texto: "Lo que entró, lo que salió y lo que te quedó del mes. Cambiá de mes con las flechas; «Para el contador» baja las planillas.",
  },
  interesados: {
    emoji: "estrella", titulo: "Interesados",
    texto: "Los que preguntaron y todavía no son socios, por etapa. «Contestar», «Invitar» y «Ofrecer plan» abren WhatsApp con el mensaje listo.",
  },
  rutinas: {
    emoji: "pesa", titulo: "Rutinas",
    texto: "Elegí una rutina a la izquierda, mirala por días y mandala a los socios. «Editar» cambia ejercicios, series y % del máximo.",
  },
  configuracion: {
    emoji: "ajustes", titulo: "Configuración",
    texto: "Tu marca, horarios, reglas de cobro y secciones. Escribí arriba lo que buscás.",
  },
  control: {
    emoji: "escudo", titulo: "Control",
    texto: "Todo lo que pasó con la plata y la puerta, y quién lo hizo. Filtrá por día o por persona.",
  },
  manejo: {
    emoji: "ajustes", titulo: "Manejo",
    texto: "Lo que se configura: marca, cobros, equipo y secciones. Elegí un grupo y cambialo; queda anotado quién lo cambió.",
  },
  asistente: {
    emoji: "mensaje", titulo: "Asistente",
    texto: "Preguntale lo que necesites del gimnasio con tus propias palabras. Te contesta con tus datos y te lleva a la pantalla.",
  },
  avisos: {
    emoji: "campana", titulo: "Avisos y novedades",
    texto: "Lo que pasó y lo que cambió en tu gimnasio. Tocá un aviso para ir directo a resolverlo.",
  },
  equipo: {
    emoji: "usuarios", titulo: "Equipo",
    texto: "Quién trabaja en el gimnasio y qué puede hacer cada uno. Cambiar un rol se aplica al instante.",
  },
  pin: {
    emoji: "candado", titulo: "PIN de recepción",
    texto: "Un código corto para que la recepción confirme acciones delicadas. La pantalla se bloquea sola si nadie la toca.",
  },
  retencion: {
    emoji: "usuarios", titulo: "Retención",
    texto: "Socios que dejaron de venir o están por irse. Escribiles con un toque y anotá qué te dijeron.",
  },
  app_inicio: {
    emoji: "salir", titulo: "Tu inicio",
    texto: "Si estás al día y qué te toca hoy. Tu QR para entrar está más abajo.",
  },
  app_clases: {
    emoji: "calendario", titulo: "Clases",
    texto: "Elegí una clase y tocá “Reservar”. Si no podés ir, cancelá a tiempo para no perder el cupo.",
  },
  app_rutina: {
    emoji: "pesa", titulo: "Tu rutina",
    texto: "Tu rutina del día: anotá el peso de cada ejercicio y marcá cuando terminás.",
  },
  app_yo: {
    emoji: "persona", titulo: "Yo",
    texto: "Tu plan, tus pagos y tus datos. Desde acá también pagás, cambiás de plan o le escribís al gimnasio.",
  },
};

/** La ruta del panel o de la app → su clave de ayuda (o null si esa pantalla no lleva globo). */
export function claveDeRuta(ruta: string, ambito: "panel" | "app"): string | null {
  const limpia = ruta.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const tabla = ambito === "panel" ? RUTAS_PANEL : RUTAS_APP;
  if (tabla[limpia]) return tabla[limpia];
  // Una subpantalla hereda la ayuda de su pantalla madre (la ruta más larga que la contiene), salvo la raíz.
  const partes = limpia.split("/");
  for (let i = partes.length - 1; i >= 3; i--) { const madre = tabla[partes.slice(0, i).join("/")]; if (madre) return madre; }
  if (limpia.startsWith("/panel/bloque/")) return "manejo";
  return null;
}

/** El texto de una ayuda para este rol (la recepción ve el suyo). */
export function textoAyuda(clave: string, rol?: Rol): TextoAyuda | null {
  const a = AYUDAS[clave];
  if (!a) return null;
  return { emoji: a.emoji, titulo: a.titulo, texto: (rol && a.porRol?.[rol]) || a.texto, acciones: ACCIONES_AYUDA[clave] };
}
