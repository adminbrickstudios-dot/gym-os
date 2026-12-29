"use server";
import { headers } from "next/headers";
import { sinDetalle, textoDeBase } from "@/lib/errores-humanos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { MiSesion } from "@/lib/panel/servidor";
import { armarLinkAyuda, TEXTO_CODIGO_MALO, TEXTO_DEMASIADOS_INTENTOS, TEXTO_DESACTIVADA, TEXTO_CREDENCIALES_MALAS, TEXTO_SIN_CONEXION, TEXTO_SIN_CONFIRMAR, TEXTO_SIN_GIMNASIO, demasiadosIntentos, destinoTrasEntrar, motivoDeEntrada, sinConexion } from "./destino";
import { exigirDesafio } from "./desafio";

// La acción devuelve a dónde ir y el navegador navega. Redirigiendo dentro de
// la acción, Next renderiza el destino en el mismo POST, sin los encabezados
// del gimnasio que pone el middleware para esa ruta.
export type EstadoIngreso = { error?: string; email?: string; destino?: string; ayuda?: string; sinCuenta?: { gimnasio: string; mail: string }; reclamar?: boolean };

/** PLAT-02/08: cuando la persona no puede hacer nada sola (sin gimnasio, sin confirmar, desactivada), un link directo al WhatsApp de BRIK (si está cargado). */
async function linkAyudaBrik(email: string): Promise<string | undefined> {
  try {
    const { clienteServicio } = await import("@/lib/supabase/servicio");
    const { data } = await clienteServicio().rpc("contacto_plataforma_publico");
    return armarLinkAyuda((data as { whatsapp?: string | null } | null)?.whatsapp, email);
  } catch { return undefined; }
}

export async function ingresar(_: EstadoIngreso, form: FormData): Promise<EstadoIngreso> {
  // Etapa 23 · 2: el campo es "Mail, DNI o celular" (se sigue llamando email para el navegador y las pruebas).
  const escrito = String(form.get("email") ?? "").trim().toLowerCase();
  const contrasena = String(form.get("contrasena") ?? "");
  if (!escrito || !contrasena) return { error: "Escribí tu mail, DNI o celular y tu contraseña", email: escrito };
  const conMail = escrito.includes("@");
  const email = escrito;

  // BASE-8: pasado el tope de intentos fallidos (8 por mail, 20 por conexión cada 15 min) ni se prueba la contraseña.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const { clienteServicio } = await import("@/lib/supabase/servicio");
  const permitido = await clienteServicio().rpc("ingreso_permitido", { p_destino: email, p_ip: ip });
  if (!permitido.error && permitido.data === false) return { error: "Hiciste muchos intentos seguidos. Probá de nuevo en 15 minutos.", email };
  const supabase = await crearClienteServidor();
  // Con DNI o celular, la base dice (solo al servidor) qué mail tiene esa persona en ESTE gimnasio.
  let mail = email;
  if (!conMail) {
    const e = await estadoDe(email);
    if (e?.estado === "cuenta" && e.email) mail = e.email;
    else {
      await clienteServicio().rpc("registrar_ingreso_fallido", { p_destino: email, p_ip: ip });
      if (!e) return { error: "Entrá con tu mail desde esta dirección.", email };
      return sinEntrar(e.estado, e.gimnasio, email);
    }
  }
  const { error } = await supabase.auth.signInWithPassword({ email: mail, password: contrasena });
  if (error) {
    if (!sinConexion(error) && !demasiadosIntentos(error)) await clienteServicio().rpc("registrar_ingreso_fallido", { p_destino: email, p_ip: ip });
    if (sinConexion(error)) return { error: TEXTO_SIN_CONEXION, email };
    if (demasiadosIntentos(error)) return { error: TEXTO_DEMASIADOS_INTENTOS, email };
    if ((error.status ?? 400) >= 500) return { error: "No pudimos iniciar sesión ahora. Probá de nuevo en un rato.", email };
    // PLAT-08: el motivo real queda en el registro del servidor; a la persona se le dice algo humano según el caso.
    console.error(`[ingreso] fallo ${error.code ?? "?"} status=${error.status ?? "?"}`);
    const motivo = motivoDeEntrada(error);
    if (motivo === "sin_confirmar") return { error: TEXTO_SIN_CONFIRMAR, email, ayuda: await linkAyudaBrik(email) };
    if (motivo === "desactivada") return { error: TEXTO_DESACTIVADA, email, ayuda: await linkAyudaBrik(email) };
    const e = await estadoDe(mail);
    return e ? sinEntrar(e.estado, e.gimnasio, email) : { error: TEXTO_CREDENCIALES_MALAS, email };
  }
  const r = await destinoTrasEntrar(supabase, String(form.get("siguiente") ?? "") || null);
  return r.error ? { error: r.error, email, ayuda: r.error === TEXTO_SIN_GIMNASIO ? await linkAyudaBrik(email) : undefined } : r;
}

/** Lo que hay en este gimnasio para lo que se escribió (null fuera de la dirección de un gimnasio o si la base no responde). */
async function estadoDe(texto: string): Promise<{ gimnasio: string; estado: string; email: string | null } | null> {
  const gimnasioId = (await headers()).get("x-gimnasio-id");
  if (!gimnasioId) return null;
  const { clienteServicio } = await import("@/lib/supabase/servicio");
  const { data, error } = await clienteServicio().rpc("estado_para_ingresar", { p_gimnasio_id: gimnasioId, p_texto: texto });
  const r = data as { gimnasio: string | null; estado: string | null; email: string | null } | null;
  if (error || !r?.gimnasio || !r.estado) return null;
  return { gimnasio: r.gimnasio, estado: r.estado, email: r.email };
}

/** Qué se le dice a quien no pudo entrar: siempre con un botón para seguir. */
function sinEntrar(estado: string, gimnasio: string, escrito: string): EstadoIngreso {
  if (estado === "nada") return { email: escrito, sinCuenta: { gimnasio, mail: escrito.includes("@") ? escrito : "" } };
  if (estado === "ficha_sin_cuenta") return { email: escrito, reclamar: true, error: `Tu ficha ya está cargada en ${gimnasio}, pero todavía no tiene contraseña. Creala ahora.` };
  if (estado === "varios") return { email: escrito, error: "Ese celular es de más de una persona: entrá con tu mail." };
  return { email: escrito, error: "Contraseña incorrecta" };
}

// ── Socios: entrar con el celular y un código ───────────────────────
/**
 * "387 15 555-1234" → "+5493875551234", con la misma regla que la ficha del
 * socio (privado.telefono_normalizado): si no, un socio cargado o importado
 * con otro formato no coincide y no puede entrar. null si no es un celular.
 */
async function normalizarCelular(t: string): Promise<string | null> {
  const { clienteServicio } = await import("@/lib/supabase/servicio");
  const { data, error } = await clienteServicio().rpc("telefono_para_ingresar", { p_texto: t });
  if (error) {
    if (error.code === "22023") return null;
    throw new Error(sinDetalle("No pudimos leer el celular. Probá de nuevo en un minuto.", error));
  }
  return data as string | null;
}


/** SEG-1: antes de mandar un código, la base cuenta los pedidos (5 por destino y 20 por IP en una hora). */
async function limiteCodigos(destino: string): Promise<string | null> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const { clienteServicio } = await import("@/lib/supabase/servicio");
  const { error } = await clienteServicio().rpc("registrar_pedido_codigo", { p_destino: destino, p_ip: ip });
  return error ? textoDeBase(error, "Pediste muchos códigos. Esperá un rato y probá de nuevo.") : null;
}

export type EstadoCodigo = { error?: string; telefono?: string; enviado?: boolean; destino?: string };

export async function pedirCodigo(_: EstadoCodigo, form: FormData): Promise<EstadoCodigo> {
  const telefono = await normalizarCelular(String(form.get("telefono") ?? ""));
  if (!telefono) return { error: "Escribí tu celular con código de área (ej: 387 555-1234)" };
  // VD-33c: con Turnstile prendido, sin el desafío resuelto no sale el SMS.
  const desafio = await exigirDesafio(form, telefono);
  if (desafio) return { error: desafio, telefono };
  const limite = await limiteCodigos(telefono);
  if (limite) return { error: limite, telefono };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithOtp({ phone: telefono });
  if (error) return { error: sinConexion(error) ? TEXTO_SIN_CONEXION : demasiadosIntentos(error) ? TEXTO_DEMASIADOS_INTENTOS : sinDetalle("No pudimos mandarte el código. Probá de nuevo en un minuto.", error), telefono };
  return { enviado: true, telefono };
}

/**
 * Verifica el código y vincula la cuenta a los socios de ESTE gimnasio con
 * ese celular (lo hace el servidor: un usuario no se vincula solo).
 */
export async function verificarCodigo(_: EstadoCodigo, form: FormData): Promise<EstadoCodigo> {
  const telefono = String(form.get("telefono") ?? "");
  const codigo = String(form.get("codigo") ?? "").replace(/\D/g, "");
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.verifyOtp({ phone: telefono, token: codigo, type: "sms" });
  if (error && sinConexion(error)) return { error: TEXTO_SIN_CONEXION, telefono, enviado: true };
  if (error || !data.user) return { error: demasiadosIntentos(error) ? TEXTO_DEMASIADOS_INTENTOS : TEXTO_CODIGO_MALO, telefono, enviado: true };

  const gimnasioId = (await headers()).get("x-gimnasio-id");
  if (!gimnasioId) return { error: "Entrá desde la dirección de tu gimnasio", telefono };
  const { clienteServicio } = await import("@/lib/supabase/servicio");
  const { error: errVincula } = await clienteServicio().rpc("vincular_socios_por_telefono", { p_gimnasio_id: gimnasioId, p_usuario_id: data.user.id });
  if (errVincula) return { error: sinDetalle("No pudimos vincular tu cuenta. Probá de nuevo y, si sigue, pasá por la recepción.", errVincula), telefono };

  const { data: sesion } = await supabase.rpc("mi_sesion");
  if ((sesion as MiSesion | null)?.socios.some((s) => s.gimnasio_id === gimnasioId)) return { destino: "/app" };
  await supabase.auth.signOut();
  return { error: "Tu celular no está cargado en este gimnasio. Pedile a recepción que lo agregue a tu ficha.", telefono };
}

// ── Socios: entrar con el mail y un código (APP-9) ─────────────────
export type EstadoCodigoMail = { error?: string; email?: string; enviado?: boolean; destino?: string };

export async function pedirCodigoMail(_: EstadoCodigoMail, form: FormData): Promise<EstadoCodigoMail> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Escribí tu mail (el que diste en el gimnasio)", email };
  const desafio = await exigirDesafio(form, email);
  if (desafio) return { error: desafio, email };
  const limite = await limiteCodigos(email);
  if (limite) return { error: limite, email };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) return { error: sinConexion(error) ? TEXTO_SIN_CONEXION : demasiadosIntentos(error) ? TEXTO_DEMASIADOS_INTENTOS : sinDetalle("No pudimos mandarte el código. Probá de nuevo en un minuto.", error), email };
  return { enviado: true, email };
}

/** Verifica el código del mail y vincula la cuenta a los socios de ESTE gimnasio con ese mail (lo hace el servidor). */
export async function verificarCodigoMail(_: EstadoCodigoMail, form: FormData): Promise<EstadoCodigoMail> {
  const email = String(form.get("email") ?? "");
  const codigo = String(form.get("codigo") ?? "").replace(/\D/g, "");
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.verifyOtp({ email, token: codigo, type: "email" });
  if (error && sinConexion(error)) return { error: TEXTO_SIN_CONEXION, email, enviado: true };
  if (error || !data.user) return { error: demasiadosIntentos(error) ? TEXTO_DEMASIADOS_INTENTOS : TEXTO_CODIGO_MALO, email, enviado: true };

  const gimnasioId = (await headers()).get("x-gimnasio-id");
  if (!gimnasioId) return { error: "Entrá desde la dirección de tu gimnasio", email };
  const { clienteServicio } = await import("@/lib/supabase/servicio");
  const { data: v, error: errVincula } = await clienteServicio().rpc("vincular_socios_por_email", { p_gimnasio_id: gimnasioId, p_usuario_id: data.user.id });
  if (errVincula) return { error: sinDetalle("No pudimos vincular tu cuenta. Probá de nuevo y, si sigue, pasá por la recepción.", errVincula), email };

  const { data: sesion } = await supabase.rpc("mi_sesion");
  if ((sesion as MiSesion | null)?.socios.some((s) => s.gimnasio_id === gimnasioId)) return { destino: "/app" };
  await supabase.auth.signOut();
  if ((v as { ya_vinculado?: boolean } | null)?.ya_vinculado) return { error: "Ya entrás a este gimnasio con tu celular: entrá con el celular.", email };
  return { error: "Tu mail no está cargado en este gimnasio. Pedile a recepción que lo agregue a tu ficha, o entrá con tu celular.", email };
}

// ── "Olvidé mi contraseña": código al mail → contraseña nueva ───────
// Funciona para cualquiera con cuenta (equipo, dueño, socio). Nunca dice si
// el mail tiene cuenta: siempre "si está registrado, te llegó un código", y el
// código que no sirve da el mismo error exista o no la cuenta.
export type EstadoRecuperar = { error?: string; email?: string; enviado?: boolean; verificado?: boolean; destino?: string };

export async function pedirRecuperacion(_: EstadoRecuperar, form: FormData): Promise<EstadoRecuperar> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Escribí el mail de tu cuenta", email };
  const desafio = await exigirDesafio(form, email);
  if (desafio) return { error: desafio, email };
  const limite = await limiteCodigos(email);
  if (limite) return { error: limite, email };
  const supabase = await crearClienteServidor();
  // shouldCreateUser:false → no crea cuentas. Si el mail no tiene cuenta Supabase responde con un error:
  // se traga a propósito (solo quedan visibles la falta de conexión y el límite de envíos).
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  if (error && sinConexion(error)) return { error: TEXTO_SIN_CONEXION, email };
  if (error && demasiadosIntentos(error)) return { error: TEXTO_DEMASIADOS_INTENTOS, email };
  return { enviado: true, email };
}

export async function verificarRecuperacion(_: EstadoRecuperar, form: FormData): Promise<EstadoRecuperar> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const codigo = String(form.get("codigo") ?? "").replace(/\D/g, "");
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.verifyOtp({ email, token: codigo, type: "email" });
  if (error && sinConexion(error)) return { error: TEXTO_SIN_CONEXION, email, enviado: true };
  if (error || !data.user) return { error: demasiadosIntentos(error) ? TEXTO_DEMASIADOS_INTENTOS : TEXTO_CODIGO_MALO, email, enviado: true };
  // F1.2: el socio dado de alta con mail recibe el link para crear su contraseña. El código que acaba de verificar prueba
  // que el mail es suyo: ahí se vincula su cuenta a la ficha de ESTE gimnasio (igual que al entrar con el código del mail).
  const gimnasioId = (await headers()).get("x-gimnasio-id");
  if (gimnasioId) {
    const { clienteServicio } = await import("@/lib/supabase/servicio");
    const { error: errVincula } = await clienteServicio().rpc("vincular_socios_por_email", { p_gimnasio_id: gimnasioId, p_usuario_id: data.user.id });
    if (errVincula) return { error: sinDetalle("No pudimos vincular tu cuenta. Probá de nuevo y, si sigue, pasá por la recepción.", errVincula), email, enviado: true };
  }
  return { email, enviado: true, verificado: true };
}

export async function guardarContrasenaNueva(_: EstadoRecuperar, form: FormData): Promise<EstadoRecuperar> {
  const nueva = String(form.get("contrasena") ?? "");
  const repetida = String(form.get("repetir") ?? "");
  const aviso = { email: String(form.get("email") ?? ""), enviado: true, verificado: true };
  if (nueva.length < 8) return { ...aviso, error: "Tiene que tener al menos 8 caracteres" };
  if (nueva !== repetida) return { ...aviso, error: "Las dos contraseñas tienen que ser iguales" };
  const supabase = await crearClienteServidor();
  const { data: usuario } = await supabase.auth.getUser();
  if (!usuario.user) return { error: "Se venció el código. Empezá de nuevo desde “Olvidé mi contraseña”." };
  const { error } = await supabase.auth.updateUser({ password: nueva });
  if (error) return { ...aviso, error: sinConexion(error) ? TEXTO_SIN_CONEXION : sinDetalle("No se pudo cambiar la contraseña. Probá de nuevo.", error) };
  const r = await destinoTrasEntrar(supabase, String(form.get("siguiente") ?? "") || null);
  return r.error ? { ...aviso, verificado: false, enviado: false, error: `Tu contraseña quedó cambiada. ${r.error}` } : r;
}
