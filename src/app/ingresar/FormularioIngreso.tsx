"use client";
import Link from "next/link";
import { useActionState, useEffect, useState, type CSSProperties } from "react";
import { ingresar, type EstadoIngreso } from "./acciones";
import { Mensaje } from "@/components/ui/Mensaje";
import { Icono } from "@/components/ui/Icono";
import { guardarCompuCompartida, leerCompuCompartida } from "@/app/panel/entrada/compartida";

/** Etapa 23 · 2: qué pasa con las altas en este gimnasio, para que ningún mensaje quede sin un botón para seguir. */
export type Alta = { abierta: boolean; whatsapp: string | null };

export function BotonCrearCuenta({ alta, mail = "" }: { alta: Alta; mail?: string }) {
  if (alta.abierta) {
    return (
      <a href={mail ? `/hacete-socio?mail=${encodeURIComponent(mail)}` : "/hacete-socio"} className="boton text-lg w-full" data-crear-cuenta data-quiero-ser-socio data-hacete-socio>
        <Icono nombre="persona" /> Crear mi cuenta
      </a>
    );
  }
  if (!alta.whatsapp) return <Link href="/?pagina=1" className="boton text-lg w-full" data-ver-pagina-gimnasio><Icono nombre="web" /> Ver la página del gimnasio</Link>;
  return <a href={alta.whatsapp} target="_blank" rel="noopener noreferrer" className="boton text-lg w-full" data-whatsapp-gimnasio data-escribinos-whatsapp><Icono nombre="mensaje" /> Escribinos por WhatsApp</a>;
}

export function FormularioIngreso({ siguiente, emailInicial, alta, equipo = false }: { siguiente: string | null; emailInicial?: string; alta?: Alta; equipo?: boolean }) {
  const [estado, accion, enviando] = useActionState<EstadoIngreso, FormData>(ingresar, {});
  useEffect(() => { if (estado.destino) window.location.assign(estado.destino); }, [estado.destino]);
  const yendo = enviando || !!estado.destino;
  // C6: en la compu compartida de la recepción el navegador no guarda ni rellena la contraseña (el campo no es de tipo contraseña,
  // que es lo que los navegadores ofrecen guardar, y se ve con puntos igual). Se recuerda por compu.
  const [compartida, setCompartida] = useState(false);
  const [porInactividad, setPorInactividad] = useState(false);
  useEffect(() => {
    setCompartida(leerCompuCompartida());
    setPorInactividad(new URLSearchParams(window.location.search).get("inactividad") === "1");
  }, []);
  // El socio (siguiente=/app) no es del equipo: no ve lo de la compu compartida y los links conservan modo=socio.
  const esSocio = siguiente === "/app";
  const recuperar = siguiente ? `/ingresar/recuperar?siguiente=${encodeURIComponent(siguiente)}${esSocio ? "&modo=socio" : ""}` : "/ingresar/recuperar";
  const olvide = <Link href={recuperar} className="underline underline-offset-4 inline-flex items-center min-h-11" data-olvide>Me la olvidé</Link>;
  return (
    <form action={accion} className="space-y-4">
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      <label className="block space-y-2">
        <span className="etiqueta">Mail, DNI o celular</span>
        <input className="campo" type="text" inputMode="email" autoCapitalize="off" spellCheck={false} name="email" autoComplete={compartida ? "off" : "username"} data-lpignore={compartida ? "true" : undefined} data-1p-ignore={compartida ? "" : undefined} required defaultValue={estado.email ?? emailInicial} placeholder="vos@ejemplo.com" />
      </label>
      <label className="block space-y-2">
        <span className="etiqueta">Contraseña</span>
        {compartida
          ? <input className="campo" type="text" name="contrasena" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} required data-compartida
              data-lpignore="true" data-1p-ignore="" data-form-type="other" style={{ WebkitTextSecurity: "disc" } as CSSProperties} />
          : <input className="campo" type="password" name="contrasena" autoComplete="current-password" required />}
      </label>
      {porInactividad && !estado.error && <Mensaje tipo="info">La sesión se cerró por falta de uso. Volvé a ingresar.</Mensaje>}
      {estado.error && (
        <Mensaje tipo="error">
          {estado.error}{estado.ayuda && <> <a href={estado.ayuda} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 font-semibold" data-ayuda-brik>Escribinos por WhatsApp</a></>}
          {estado.reclamar && <> <a href="/ingresar?modo=socio&reclamar=1" className="boton w-full mt-3" data-reclamar-ficha>Crear mi contraseña</a></>}
          {!estado.reclamar && !estado.ayuda && <> · {olvide}</>}
        </Mensaje>
      )}
      {estado.sinCuenta && (
        <div className="space-y-3" role="alert" data-sin-cuenta-aca>
          <Mensaje tipo="aviso">Todavía no tenés cuenta en {estado.sinCuenta.gimnasio}. {alta?.abierta ? "Creala ahora." : "Hoy no se puede crear desde acá: escribile al gimnasio."}</Mensaje>
          {alta && <BotonCrearCuenta alta={alta} mail={estado.sinCuenta.mail} />}
        </div>
      )}
      <button type="submit" disabled={yendo} className="boton boton-principal text-lg w-full !mt-6">
        {yendo ? "Entrando…" : <><Icono nombre="llave" /> Continuar</>}
      </button>
      {alta && !estado.sinCuenta && <BotonCrearCuenta alta={alta} />}
      {equipo && <label className="flex items-center gap-2 text-sm" data-compu-compartida>
        <input type="checkbox" checked={compartida} onChange={(e) => { setCompartida(e.target.checked); guardarCompuCompartida(e.target.checked); }} />
        <span>Esta compu la usa todo el equipo: que el navegador no guarde la contraseña</span>
      </label>}
      <p className="text-sm text-center">{olvide}</p>
    </form>
  );
}
