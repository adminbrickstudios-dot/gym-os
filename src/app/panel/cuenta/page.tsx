import type { Metadata } from "next";
import { Encabezado } from "@/components/panel/Marco";
import { NOMBRE_ROL } from "@/lib/panel/secciones";
import { contextoPanel } from "@/lib/panel/servidor";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { cookies } from "next/headers";
import Link from "@/components/Enlace";
import { CambiarContrasena } from "./CambiarContrasena";
import { MiPin } from "./MiPin";
import { AjustesAyuda } from "./AjustesAyuda";
import { DosPasos } from "./DosPasos";
import { ActivarPush } from "@/components/ActivarPush";
import { Sesiones } from "@/components/cuenta/Sesiones";
import { MiLiquidacion } from "./MiLiquidacion";
import { Tema } from "./Tema";
import type { MiSeguridad } from "@/lib/cuenta/dispositivo";
import { rpc } from "@/lib/panel/servidor";
import { Icono } from "@/components/ui/Icono";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function Cuenta() {
  const panel = await contextoPanel();
  const [{ data }, seguridad, ayudas, miTema] = await Promise.all([
    crearClienteServidor().then((c) => c.auth.getUser()),
    rpc<MiSeguridad>("mi_seguridad"),
    rpc<{ apagadas: boolean }>("ayudas_vistas", undefined, { lectura: true }).catch(() => null),   // VD-31
    rpc<string | null>("mi_tema", { p_gimnasio_id: panel.gimnasio.id }, { lectura: true }).catch(() => null),   // BASE-6
  ]);
  return (
    <>
      <Encabezado icono="persona" titulo={panel.yo.nombre} bajada={`${NOMBRE_ROL[panel.yo.rol]} · ${data.user?.email ?? ""}`} />
      <CambiarContrasena tieneContrasena={seguridad.tiene_contrasena} />
      {/* VD-52: el profe (y quien tenga clases o regla) ve su mes. */}
      <MiLiquidacion />
      {/* VD-33b: dónde está abierta la cuenta y cerrar las demás. */}
      <Sesiones sesiones={seguridad.sesiones} zona={panel.gimnasio.zona_horaria} />
      {/* VD-42: la verificación en dos pasos protege exportar, el equipo y los cobros (la exige la base). */}
      {panel.yo.rol !== "profe" && <DosPasos recomendada={panel.yo.rol === "dueno"} />}
      {/* Con un PIN puesto en esta compu, el PIN que se guarda es el de la sesión: se pide sin PIN puesto. */}
      {(await cookies()).get("gymos_operador")
        ? <p className="texto-suave mt-6"><Icono nombre="calculadora" /> Para cambiar tu PIN, primero <Link href="/panel/pin" className="underline">salí del PIN</Link> de esta compu.</p>
        : <MiPin />}
      {/* PUSH-1: el profe todavía no tiene avisos propios. */}
      {panel.yo.rol !== "profe" && (
        <section className="tarjeta p-5 sm:p-6 max-w-xl mt-6" aria-labelledby="push">
          <h2 id="push" className="titulo text-2xl mb-1"><Icono nombre="campana" /> Notificaciones</h2>
          <p className="texto-suave mb-4">Que te lleguen al celular o a la compu, aunque no tengas el panel abierto. Se activan en cada dispositivo.</p>
          <ActivarPush />
        </section>
      )}
      <Tema inicial={miTema === "claro" || miTema === "oscuro" ? miTema : "gimnasio"} />
      {ayudas && <AjustesAyuda apagadas={ayudas.apagadas} />}
      <form action="/salir" method="post" className="mt-8"><button className="boton"><Icono nombre="puerta" /> Cerrar sesión</button></form>
    </>
  );
}
