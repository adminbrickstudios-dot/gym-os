// Etapa 23 · 3 · Memoria: con la sesión abierta, a dónde va cada uno. Socio → su app; equipo → su panel; las dos cosas → lo último que usó.
export const COOKIE_ULTIMO = "pase_ultimo";   // "app" | "panel": lo anota el proxy
export const COOKIE_DOBLE = "pase_doble";     // id del gimnasio donde la persona es equipo Y socio (para el botón de cambiar)

export function destinoDeLaCuenta(s: { esSocio: boolean; esEquipo: boolean }, ultimo: string | undefined): "/app" | "/panel" {
  if (s.esSocio && s.esEquipo) return ultimo === "app" ? "/app" : "/panel";
  return s.esEquipo ? "/panel" : "/app";
}
