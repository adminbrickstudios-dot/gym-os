// Ítem 16 · El kiosco sin internet. Guarda la ÚLTIMA respuesta que dio la base para cada DNI o QR (con la clave hasheada: el DNI no
// queda escrito en la tablet), válida hasta la medianoche del gimnasio. Sin conexión se muestra esa respuesta con su hora; vencida o
// desconocida, "verificá a mano". Nada se decide acá: es lo que la base contestó. Las entradas sin conexión se encolan y se mandan
// solas al volver internet: la base vuelve a decidir (kiosco_entrar), así que nadie entra gratis.
import type { Resultado } from "@/app/kiosco/acciones";

const K_COPIA = "gymos.kiosco.respuestas";
const K_COLA = "gymos.kiosco.cola";
const MAX = 2000;

export type Guardada = Resultado & { en: string; hasta: string };
type Copia = Record<string, Guardada>;

const leer = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const escribir = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

export async function clave(codigo: string): Promise<string> {
  const datos = new TextEncoder().encode(`gymos-kiosco:${codigo.trim()}`);
  const h = await crypto.subtle.digest("SHA-256", datos);
  return Array.from(new Uint8Array(h)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** La medianoche siguiente en la zona del gimnasio (la respuesta de la base vale por el día). */
export function finDelDia(zona: string, ahora = new Date()): Date {
  const partes = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zona, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(ahora).map((p) => [p.type, p.value]));
  const transcurrido = ((Number(partes.hour) * 60 + Number(partes.minute)) * 60 + Number(partes.second)) * 1000;
  return new Date(ahora.getTime() - transcurrido - (ahora.getMilliseconds()) + 24 * 3600e3);
}

export async function guardarRespuesta(codigo: string, r: Resultado, zona: string, ahora = new Date()) {
  if (r.error || !r.resultado) return;
  const copia = leer<Copia>(K_COPIA, {});
  copia[await clave(codigo)] = { nombre: r.nombre, resultado: r.resultado, color: r.color, texto: r.texto, en: ahora.toISOString(), hasta: finDelDia(zona, ahora).toISOString() };
  const claves = Object.keys(copia);
  if (claves.length > MAX) for (const k of claves.sort((a, b) => copia[a].en.localeCompare(copia[b].en)).slice(0, claves.length - MAX)) delete copia[k];
  escribir(K_COPIA, copia);
}

/** La última respuesta de la base para ese código, si todavía vale; si no, null ("verificá a mano"). */
export async function ultimaRespuesta(codigo: string, ahora = new Date()): Promise<Guardada | null> {
  const g = leer<Copia>(K_COPIA, {})[await clave(codigo)];
  return g && new Date(g.hasta) > ahora ? g : null;
}

export const cola = () => leer<{ codigo: string; en: string }[]>(K_COLA, []);
export const encolar = (codigo: string) => escribir(K_COLA, [...cola().filter((x) => x.codigo !== codigo), { codigo, en: new Date().toISOString() }]);
export const sacarDeCola = (codigo: string) => escribir(K_COLA, cola().filter((x) => x.codigo !== codigo));
