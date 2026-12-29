import type { Metadata } from "next";
import { headers } from "next/headers";
import { dominioPlataforma } from "@/lib/dominios";
import { normalizarHost } from "@/lib/host";
import Link from "@/components/Enlace";
import { BotonAcceso } from "@/components/panel/BotonAcceso";
import { Encabezado } from "@/components/panel/Marco";
import { Mensaje } from "@/components/ui/Mensaje";
import { Icono } from "@/components/ui/Icono";
import { intentar } from "@/lib/panel/intentar";
import { GRUPOS_MANEJO, bloquesPara, grupoManejo, principalesDe, rutaBloquePara } from "@/lib/panel/organizacion";
import { NOMBRE_ROL, seccionesPara, type Rol } from "@/lib/panel/secciones";
import { contextoCompleto, contextoPanel, rpcLectura } from "@/lib/panel/servidor";
import { guardarLateral } from "./acciones";

export const metadata: Metadata = { title: "Manejo" };

// Vuelta grande 29/11 · ítem 2 · Manejo: todas las secciones que el rol ve, como botones grandes. Arriba, chicas, las que ya están en el
// lateral; abajo, grandes, todas las demás, agrupadas por tema. El dueño elige qué va en el lateral de cada rol (sale de datos).
export default async function Manejo({ searchParams }: { searchParams: Promise<{ rol?: string; guardado?: string; error?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    const { lateral } = await contextoCompleto();
    const bloques = bloquesPara(seccionesPara(panel.yo.rol, panel.secciones_apagadas));
    const principales = principalesDe(bloques, lateral);
    const enLateral = new Set(principales.map((b) => b.clave));
    const resto = bloques.filter((b) => !enLateral.has(b.clave));
    const esDueno = panel.yo.rol === "dueno";
    // Desde la dirección de la plataforma, volver a elegir gimnasio (en el celular estaba en la hoja "Más", que reemplaza Manejo).
    const enPlataforma = normalizarHost((await headers()).get("host")) === dominioPlataforma();
    const roles: Rol[] = ["dueno", "encargado", "recepcion", "profe"];
    const rolElegido = (roles.includes(sp.rol as Rol) ? sp.rol : "dueno") as Rol;
    // El lateral del rol que se está editando (el del dueño ya vino en el contexto): un viaje más, solo para el dueño en esta pantalla.
    const lateralRol = esDueno ? (rolElegido === "dueno" ? lateral : await rpcLectura<string[] | null>("lateral_panel", { p_gimnasio_id: panel.gimnasio.id, p_rol: rolElegido })) : null;
    const bloquesRol = esDueno ? bloquesPara(seccionesPara(rolElegido, panel.secciones_apagadas)) : [];
    const marcados = new Set(principalesDe(bloquesRol, lateralRol).map((b) => b.clave));
    return (
      <div className="space-y-8" data-manejo>
        <Encabezado icono="grilla" titulo="Manejo" bajada="Todo lo del gimnasio en un lugar. Lo que más usás está siempre en el lateral." volver={{ href: "/panel", texto: "Inicio" }} />

        <section aria-labelledby="en-lateral" className="space-y-2" data-manejo-lateral>
          <h2 id="en-lateral" className="titulo-grupo">En el lateral</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {principales.map((b) => <BotonAcceso key={b.clave} href={rutaBloquePara(b)} emoji={b.emoji} titulo={b.titulo} grupo={grupoManejo(b)} chico data-manejo-bloque={b.clave} />)}
          </div>
        </section>

        {GRUPOS_MANEJO.map((g) => {
          const items = resto.filter((b) => grupoManejo(b) === g);
          if (!items.length) return null;
          return (
            <section key={g} aria-labelledby={`manejo-${g}`} className="space-y-2" data-manejo-grupo={g}>
              <h2 id={`manejo-${g}`} className="titulo-grupo">{g}</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((b) => <BotonAcceso key={b.clave} href={rutaBloquePara(b)} emoji={b.emoji} titulo={b.titulo} linea={b.linea} grupo={grupoManejo(b)} data-manejo-bloque={b.clave} />)}
              </div>
            </section>
          );
        })}

        {esDueno && (
          <details id="lateral" className="tarjeta p-5 space-y-4" open={!!sp.rol || !!sp.guardado || !!sp.error} data-elegir-lateral>
            <summary className="titulo text-xl cursor-pointer list-none flex items-center gap-2"><Icono nombre="ajustes" /> Elegir qué va en el lateral</summary>
            {sp.guardado && <Mensaje tipo="exito">Guardado: el lateral de {NOMBRE_ROL[rolElegido]} ya cambió.</Mensaje>}
            {sp.error && <Mensaje tipo="error">{sp.error}</Mensaje>}
            <nav className="pestanas" aria-label="Rol">
              {roles.map((r) => <Link key={r} href={`/panel/manejo?rol=${r}#lateral`} className="pestana" aria-current={r === rolElegido ? "page" : undefined}>{NOMBRE_ROL[r]}</Link>)}
            </nav>
            <form action={guardarLateral} className="space-y-3">
              <input type="hidden" name="rol" value={rolElegido} />
              <p className="texto-suave">Hasta 6. Lo que no marques queda en Manejo. Inicio y Manejo están siempre.</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {bloquesRol.map((b) => (
                  <label key={b.clave} className="flex items-center gap-3 min-h-11 cursor-pointer">
                    <input type="checkbox" name="bloque" value={b.clave} defaultChecked={marcados.has(b.clave)} className="size-5" />
                    <Icono nombre={b.emoji} sistema /> <span>{b.titulo}</span>
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className="boton boton-principal" data-guardar-lateral>Guardar</button>
                <button type="submit" name="volver" value="si" className="boton">Volver a lo de siempre</button>
              </div>
            </form>
          </details>
        )}

        <section className="space-y-2 lg:hidden" aria-label="Tu cuenta">
          <Link href="/panel/cuenta" className="boton w-full !justify-start"><Icono nombre="persona" /> Mi cuenta</Link>
          {enPlataforma && <Link href="/elegir" className="boton w-full !justify-start"><Icono nombre="repetir" /> Cambiar de gimnasio</Link>}
          <form action="/salir" method="post"><button type="submit" className="boton w-full !justify-start"><Icono nombre="puerta" /> Cerrar sesión</button></form>
        </section>
      </div>
    );
  });
}
