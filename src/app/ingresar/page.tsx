import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { COOKIE_ULTIMO, destinoDeLaCuenta } from "@/lib/app/destino-cuenta";
import { altaDeAca, CascaraIngreso, traerMarca } from "./Encabezado";
import { FormularioIngreso } from "./FormularioIngreso";
import { IngresoSocio } from "./IngresoSocio";
import { ReclamarFicha } from "./ReclamarFicha";
import { destinoSeguro } from "./destino";
import { Mensaje } from "@/components/ui/Mensaje";
import { AVISOS_GOOGLE, googleActivo } from "@/lib/google";
import { sesionEnEsteGimnasio } from "@/lib/app/sesion-gimnasio";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false, follow: true } };

// D41: las puertas fijas (/dueno, /recepcion, /profe) llegan con ?rol= y lo dicen en el título.
const TITULO_ROL: Record<string, string> = { dueno: "Ingreso del dueño", recepcion: "Ingreso de la recepción", profe: "Ingreso del profe" };

export default async function Ingresar({ searchParams }: { searchParams: Promise<{ siguiente?: string; modo?: string; google?: string; rol?: string; reclamar?: string; inactividad?: string }> }) {
  const { siguiente, modo, google, rol, reclamar, inactividad } = await searchParams;
  const socio = modo === "socio";
  const reclamando = socio && reclamar === "1";
  const marca = await traerMarca();
  // H3b: con la sesión abierta en este gimnasio, /ingresar no muestra el login: va a donde iba (o a su perfil / su panel).
  // Un cierre por inactividad (?inactividad=1) sí vuelve a mostrar el ingreso.
  if (marca && inactividad !== "1" && !reclamando) {
    const sesion = await sesionEnEsteGimnasio();
    if (sesion) {
      // Etapa 23 · 3: en cualquier modo, a su cuenta de este gimnasio (o a donde iba, si es de esa parte).
      const porDefecto = socio && sesion.esSocio ? "/app" : destinoDeLaCuenta(sesion, (await cookies()).get(COOKIE_ULTIMO)?.value);
      const destino = destinoSeguro(siguiente ?? null, porDefecto);
      const sirve = destino.startsWith("/app") ? sesion.esSocio : destino.startsWith("/panel") ? sesion.esEquipo : false;
      redirect(sirve ? destino : porDefecto);
    }
  }
  const alta = marca ? await altaDeAca() : undefined;

  return (
    <CascaraIngreso marca={marca}>
      <h1 className="titular text-4xl">{!marca ? "Entrá a tu gimnasio" : reclamando ? "Es mi primera vez" : TITULO_ROL[rol ?? ""] ?? "Entrá"}</h1>
      <p className="texto-suave text-lg mt-2">{!marca ? "Con el mail y la contraseña de tu cuenta." : reclamando ? "Si el gimnasio ya te cargó, escribí tu DNI y tu celular y elegí tu contraseña. No se crea otra ficha: es la tuya, con tu plan y tus pagos." : "Con tu mail, DNI o celular y tu contraseña."}</p>
      {marca && google && googleActivo() && AVISOS_GOOGLE[google] && <div className="mt-4"><Mensaje tipo="aviso">{AVISOS_GOOGLE[google]}</Mensaje></div>}
      {marca && reclamando ? <ReclamarFicha /> : marca ? <IngresoSocio google={googleActivo()} alta={alta} siguiente={socio ? "/app" : siguiente ?? null} equipo={!socio} /> : <div className="mt-6"><FormularioIngreso siguiente={siguiente ?? null} equipo /></div>}
      {marca && !reclamando && (
        <p className="mt-6 text-center texto-suave" data-ya-cargado>¿Te cargó el gimnasio y es tu primera vez? <Link href="/ingresar?modo=socio&reclamar=1" className="underline font-semibold inline-flex items-center min-h-11" data-primera-vez>Reclamá tu ficha</Link></p>
      )}
    </CascaraIngreso>
  );
}
