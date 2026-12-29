import { cookies, headers } from "next/headers";
import { COOKIE_GIMNASIO, OPCIONES_COOKIE_GIMNASIO } from "@/lib/cookie-gimnasio";
import type { crearClienteServidor } from "@/lib/supabase/servidor";
import type { MiSesion } from "@/lib/panel/servidor";
import { NOMBRE_PRODUCTO } from "@/lib/producto";
import { COOKIE_DOBLE, COOKIE_ULTIMO } from "@/lib/app/destino-cuenta";

// Lo que comparten el ingreso con contraseña y "olvidé mi contraseña": a dónde
// va la persona una vez que tiene sesión. No es una acción del servidor (no se
// puede llamar desde el navegador): la usan las acciones de este directorio.

/** Solo rutas internas: un "siguiente" que apunta afuera se ignora (y se dice en el código, no en silencio). */
export function destinoSeguro(siguiente: string | null, porDefecto: string) {
  if (siguiente && /^\/(?!\/)[\w\-/?=&%.]*$/.test(siguiente)) return siguiente;
  return porDefecto;
}

/** El link de WhatsApp a BRIK con el mail de quien no puede entrar. Del número se sacan las letras y símbolos (`\D`, no la letra D). */
export function armarLinkAyuda(whatsapp: unknown, email: string): string | undefined {
  const w = String(whatsapp ?? "").replace(/\D/g, "");
  return w.length >= 8 ? `https://wa.me/${w}?text=${encodeURIComponent(`Hola, no puedo entrar a ${NOMBRE_PRODUCTO} con ${email}`)}` : undefined;
}

/** Recuerda en qué gimnasio trabaja la persona cuando entra desde la dirección de la plataforma. */
export async function elegirGimnasio(slug: string) {
  (await cookies()).set(COOKIE_GIMNASIO, slug, OPCIONES_COOKIE_GIMNASIO);
}

/** true cuando el servicio de cuentas no respondió (no es un error de la cuenta: no revela nada de nadie). */
export function sinConexion(e: { message?: string; status?: number; name?: string } | null | undefined) {
  return !!e && (e.status === 0 || e.status === undefined || /fetch|network|ECONN|timeout/i.test(`${e.name ?? ""} ${e.message ?? ""}`));
}
export const TEXTO_SIN_CONEXION = "No pudimos conectarnos. Revisá tu internet y probá de nuevo.";

/** VD-61: true cuando el servicio de cuentas frenó por demasiados intentos seguidos (el límite es de ellos; el nuestro es SEG-1). */
export function demasiadosIntentos(e: { message?: string; status?: number; code?: string } | null | undefined) {
  return !!e && (e.status === 429 || /rate.?limit|over_.*_(limit|rate)|too many|security purposes/i.test(`${e.code ?? ""} ${e.message ?? ""}`));
}
export const TEXTO_DEMASIADOS_INTENTOS = "Hiciste muchos intentos seguidos. Probá de nuevo en 1 minuto.";
/** PLAT-08: lo que dice la pantalla según qué pasó de verdad (el código real queda en el registro del servidor). */
export const TEXTO_SIN_CONFIRMAR = "Tu cuenta todavía no está confirmada. Escribinos y te la activamos.";
export const TEXTO_DESACTIVADA = "Tu cuenta está desactivada. Escribinos o pedile al dueño que te la active.";
export const TEXTO_SIN_GIMNASIO = "Tu usuario no tiene un gimnasio asignado. Escribinos y lo resolvemos.";
export const TEXTO_CREDENCIALES_MALAS = "El mail o la contraseña no son correctos. Si te dieron la cuenta hace poco, pedí que te pongan una contraseña nueva.";
/** Qué dijo el servicio de cuentas, en una sola palabra clave. */
export function motivoDeEntrada(e: { message?: string; code?: string; status?: number } | null | undefined): "sin_confirmar" | "desactivada" | "credenciales" {
  const t = `${e?.code ?? ""} ${e?.message ?? ""}`;
  if (/email_not_confirmed|not confirmed/i.test(t)) return "sin_confirmar";
  if (/user_banned|banned|disabled/i.test(t)) return "desactivada";
  return "credenciales";
}
export const TEXTO_CODIGO_MALO = "El código no es correcto o venció. Pedí uno nuevo.";

type Cliente = Awaited<ReturnType<typeof crearClienteServidor>>;
export type Destino = { destino?: string; error?: string };

/** Con la sesión ya iniciada: a dónde va según quién es y desde qué dirección entró. Si no corresponde, cierra la sesión. */
export async function destinoTrasEntrar(supabase: Cliente, siguiente: string | null): Promise<Destino> {
  const { data: sesion, error: errSesion } = await supabase.rpc("mi_sesion");
  if (errSesion) return { error: `Entraste, pero no pudimos leer tu cuenta: ${errSesion.message}` };
  const yo = sesion as MiSesion;

  const h = await headers();
  const gimnasioId = h.get("x-gimnasio-id");
  if (h.get("x-gymos-contexto") === "plataforma") {
    // Desde la dirección de Gym OS: el admin va al super admin; el equipo de
    // un gimnasio, a su panel (el gimnasio queda en una cookie; los permisos
    // los valida la base en cada pantalla).
    if (yo.es_admin && !siguiente?.startsWith("/panel")) return { destino: destinoSeguro(siguiente, "/admin") };
    if (yo.equipo.length === 1) {
      await elegirGimnasio(yo.equipo[0].slug);
      return { destino: "/panel" };
    }
    if (yo.equipo.length > 1) return { destino: "/elegir" };
    if (yo.es_admin) return { destino: "/admin" };
    await supabase.auth.signOut();
    return {
      error: yo.socios.length
        ? "Sos socio: entrá desde la app de tu gimnasio."
        : TEXTO_SIN_GIMNASIO,
    };
  }
  const socio = yo.socios.some((s) => s.gimnasio_id === gimnasioId);
  if (yo.equipo.some((e) => e.gimnasio_id === gimnasioId)) {
    // Las dos cosas: se anota para el botón de cambiar, y va a lo último que usó.
    const galletas = await cookies();
    if (socio) galletas.set(COOKIE_DOBLE, gimnasioId!, { ...OPCIONES_COOKIE_GIMNASIO, httpOnly: false });
    if (socio && !siguiente && galletas.get(COOKIE_ULTIMO)?.value === "app") return { destino: "/app" };
    const destino = destinoSeguro(siguiente, "/panel");
    return { destino: !socio && destino.startsWith("/app") ? "/panel" : destino };
  }
  if (socio) return { destino: "/app" };
  // Etapa 23 · 2: cuenta de otro gimnasio de Pase con su contraseña bien: se suma a este, sin crear otra (la sesión queda abierta).
  return { destino: "/hacete-socio?sumarme=1" };
}

/**
 * Entrar a /ingresar o a /socio con la sesión ya abierta no muestra el login otra vez: lleva a donde iba la persona.
 * Nunca cierra la sesión ni adivina: si no corresponde a este gimnasio, devuelve null y se muestra el ingreso de siempre.
 */
export async function destinoSiYaHaySesion(supabase: Cliente, siguiente: string | null, comoSocio: boolean): Promise<string | null> {
  if (!(await cookies()).getAll().some((c) => c.name.startsWith("sb-"))) return null;
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const h = await headers();
  const gimnasioId = h.get("x-gimnasio-id");
  if (!gimnasioId || h.get("x-gymos-contexto") === "plataforma") return null;
  const { data: sesion, error } = await supabase.rpc("mi_sesion");
  if (error || !sesion) return null;
  const yo = sesion as MiSesion;
  const esSocio = yo.socios.some((s) => s.gimnasio_id === gimnasioId);
  const esEquipo = yo.equipo.some((e) => e.gimnasio_id === gimnasioId);
  if (comoSocio && esSocio) return "/app";
  if (esEquipo) return destinoSeguro(siguiente, "/panel");
  if (esSocio) return "/app";
  return null;
}
