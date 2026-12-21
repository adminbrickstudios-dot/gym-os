import { Suspense } from "react";
import { Navegando } from "@/components/panel/Navegando";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import type { ReactNode } from "react";
import { Aviso } from "@/components/panel/Marco";
import { Marco, type DatosEntrada } from "@/components/panel/Marco";
import { redirect } from "next/navigation";
import { AyudaBrik } from "@/components/panel/AyudaBrik";
import { AyudaPantallaPanel } from "@/components/ui/AyudaPantallaPanel";
import { ayudasDeUsuario } from "@/lib/ayuda-servidor";
import { BannerSoporte } from "@/components/panel/BannerSoporte";
import { FranjaMantenimiento } from "@/components/panel/FranjaMantenimiento";
import { PantallaEstadoGimnasio, type EstadoGimnasioAviso } from "@/components/panel/PantallaEstadoGimnasio";

type EstadoSoporte = { activo: boolean; motivo?: string; minutos?: number; rol?: string };
import { RegistrarSesion } from "@/components/panel/RegistrarSesion";
import { CONFIG_ENTRADA_POR_DEFECTO } from "./entrada/config";
import { rutaDisponible, seccionesPara } from "@/lib/panel/secciones";
import { menuDiseno2 } from "@/lib/panel/menu-d2";
import { barraCelular, bloquesPara, menuBloques, rutaBloquePara } from "@/lib/panel/organizacion";
import type { PanelGimnasio } from "@/lib/panel/servidor";

/** Pase 2.0 · organización: el menú en bloques y la barra del celular, armados acá (servidor) para que organizacion.ts no viaje al navegador. */
function menuOrganizacion(panel: PanelGimnasio, lateral: string[] | null | undefined, cajaNueva: boolean, d2 = false, conCantina = false) {
  // Caja nueva: Vender vive dentro de Caja, tampoco es pestaña suya.
  const secciones = seccionesPara(panel.yo.rol, panel.secciones_apagadas).filter((s) => !(cajaNueva && s.clave === "vender"));
  const pestanas = bloquesPara(secciones).map((b) => ({ clave: b.clave, titulo: b.titulo, pestanas: b.visibles.map((p) => ({ seccion: p.seccion, titulo: p.titulo })) }));
  const bloquesMenu = menuBloques(secciones, lateral);
  return { bloques: d2 ? menuDiseno2(bloquesMenu, new Set(secciones.map((s) => s.clave)), conCantina && ["dueno", "encargado"].includes(panel.yo.rol)) : bloquesMenu, barra: barraCelular(secciones, lateral), pestanas };
}

/** 29/11: /panel/bloque/<x> sin ?pestana= abre la primera del bloque; si no es del rol ("No tenés acceso"), a la primera que sí ve. */
function irAPestanaDelRol(panel: PanelGimnasio, clave: string | null) {
  if (!clave) return;
  const b = bloquesPara(seccionesPara(panel.yo.rol, panel.secciones_apagadas)).find((x) => x.clave === clave);
  if (b && b.visibles[0] && b.visibles[0].seccion !== b.pestanas[0].seccion) redirect(rutaBloquePara(b));
}
import { sedeActiva } from "@/lib/panel/sede";
import { dominioPlataforma } from "@/lib/dominios";
import { normalizarHost } from "@/lib/host";
import { urlMarca } from "@/lib/landing";
import { contextoCompleto, contextoPanel, ErrorDatos, rpc } from "@/lib/panel/servidor";
import { llavePrendida } from "@/lib/panel/llaves";
import { disenoDos } from "@/lib/panel/diseno2";
import { Icono } from "@/components/ui/Icono";
import { SincronizarTema } from "./cuenta/SincronizarTema";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const p = await contextoPanel();
    const icono = urlMarca(p.marca.favicon_path ?? p.marca.logo_path);
    return { title: { default: p.gimnasio.nombre, template: `%s · ${p.gimnasio.nombre}` }, icons: icono ? { icon: icono } : undefined, robots: { index: false, follow: false } };
  } catch {
    return { title: "Panel", robots: { index: false, follow: false } };
  }
}

export default async function LayoutPanel({ children }: { children: ReactNode }) {
  // En la dirección de la plataforma (sin subdominio) se puede volver a elegir gimnasio.
  const enPlataforma = normalizarHost((await headers()).get("host")) === dominioPlataforma();
  const ayudasP = ayudasDeUsuario();
  const d2P = disenoDos();   // Diseño 2: la llave se lee a la vez que el contexto (no suma espera)   // VD-31: sale a la vez que el contexto (si falla, no hay globos: nunca bloquea)
  let panel;
  try {
    panel = await contextoPanel();
  } catch (e) {
    if (e instanceof ErrorDatos && e.sinPermiso) {
      return (
        <main className="min-h-dvh flex items-center px-4">
          <div className="mx-auto w-full max-w-xl">
            <Aviso icono="candado" titulo="No tenés acceso a este gimnasio">
              Tu usuario no es parte del equipo acá. Si debería serlo, pedile al dueño que te agregue.
              <div className="mt-6 flex flex-wrap gap-2">
                {enPlataforma && <Link href="/elegir" className="boton boton-principal"><Icono nombre="repetir" /> Elegir otro gimnasio</Link>}
                <form action="/salir" method="post"><button className="boton"><Icono nombre="puerta" /> Cerrar sesión</button></form>
              </div>
            </Aviso>
          </div>
        </main>
      );
    }
    throw e;
  }
  const atiende = (await cookies()).get("gymos_operador_nombre")?.value;
  // ADM-2/ADM-3 + VD-1: el abono, la config de Entrada y las formas ya vinieron con el contexto (un solo viaje); solo las ayudas piden aparte.
  const completo = await contextoCompleto();
  const conEntrada = panel.yo.rol !== "profe" && rutaDisponible("/panel/entrada", panel.yo.rol, panel.secciones_apagadas);
  const abono = completo.abono ?? null;
  const config = conEntrada ? (completo.config_entrada ?? CONFIG_ENTRADA_POR_DEFECTO) : null;
  const formas = conEntrada ? (completo.formas_entrada ?? []) : null;
  const ayudas = await ayudasP;
  const d2 = await d2P;
  // Caja nueva: Vender sale del menú (vive en Caja).
  const cajaNueva = (await llavePrendida("caja_2")) && rutaDisponible("/panel/caja", panel.yo.rol, panel.secciones_apagadas);
  // VD-1: la ventana de Entrada vive en todas las pantallas (recepción, encargado y dueño; la profe no entra a la puerta).
  let entrada: DatosEntrada | null = null;
  if (conEntrada && config && formas) {
    try {
      const { sede, puedeCambiar } = sedeActiva(panel);
      entrada = {
        sedeId: sede.id, config, conQr: formas.includes("qr_socio"), conLlavero: formas.includes("nfc"),
        // VD-1b: el dueño con varias sedes elige en cuál anota; VD-6: el alta rápida cobra solo si Vender está disponible.
        sedes: puedeCambiar ? panel.sedes.map((s) => ({ id: s.id, nombre: s.nombre })) : [],
        puedeCobrar: rutaDisponible("/panel/vender", panel.yo.rol, panel.secciones_apagadas),
      };
    } catch { entrada = null; }   // sin sede activa: la pantalla de Entrada lo dice con todas las letras
  }
  // VD-40: si es Soporte BRIK, marco de color y cartel con el motivo; vencida la sesión (60 min), vuelve al super admin.
  let soporte: EstadoSoporte | null = null;
  if (panel.yo.nombre === "Soporte BRIK") {
    soporte = await rpc<EstadoSoporte>("estado_soporte", { p_gimnasio_id: panel.gimnasio.id }).catch(() => null);
    if (soporte && !soporte.activo) redirect(`/admin?error=${encodeURIComponent("Terminó tu entrada de soporte (dura 60 minutos). Para volver a entrar, escribí el motivo otra vez.")}`);
  }
  // F2.6: pausado, dado de baja o demo vencida: una pantalla clara con el WhatsApp de BRIK. El Soporte BRIK adentro sí ve el panel (a eso entra).
  // E8: el aviso de estado y el WhatsApp de ayuda no dependen uno del otro: van en el mismo viaje, no uno detrás del otro.
  const pideAyuda = !soporte?.activo && (panel.yo.rol === "dueno" || panel.yo.rol === "encargado");
  // H6: el botón de ayuda por WhatsApp también para la recepción; el número sale de los datos (lo carga el super admin).
  const conWhatsappAyuda = pideAyuda || (!soporte?.activo && panel.yo.rol === "recepcion");
  // E8 (migración 20261114100000): ya vienen dentro de contexto_pantalla. Si la base todavía no los trae (undefined), se piden aparte como antes.
  const [estadoG, contactoAyuda] = await Promise.all([
    soporte?.activo ? Promise.resolve(null)
      : completo.estado_gimnasio !== undefined ? Promise.resolve(completo.estado_gimnasio as EstadoGimnasioAviso | null)
      : rpc<EstadoGimnasioAviso>("estado_gimnasio_aviso", { p_gimnasio_id: panel.gimnasio.id }).catch(() => null),
    !conWhatsappAyuda ? Promise.resolve(null)
      : completo.contacto_ayuda !== undefined ? Promise.resolve(completo.contacto_ayuda)
      : rpc<{ whatsapp: string | null }>("contacto_plataforma_publico").catch(() => null),
  ]);
  if (estadoG && (estadoG.pausado || estadoG.baja || estadoG.demo_vencida)) return <PantallaEstadoGimnasio estado={estadoG} nombre={panel.gimnasio.nombre} />;
  const temaCookie = (await cookies()).get("tema")?.value ?? null;
  // Pase 2.0 es el único (ítem 1): el menú en bloques siempre (antes, solo con la llave que traía el proxy).
  const organizacion = menuOrganizacion(panel, completo.lateral, cajaNueva, d2, d2 && (await llavePrendida("cantina")));
  irAPestanaDelRol(panel, (await headers()).get("x-bloque-sin-pestana"));
  return (
    <>
      <RegistrarSesion />
      {!temaCookie && <SincronizarTema />}
      {/* Pase 2.0 · organización: la llave viaja con la dirección (el proxy la resolvió con el gimnasio): no es un viaje más. */}
      <Marco panel={panel} enPlataforma={enPlataforma} atiende={atiende ?? null} abono={abono} entrada={entrada} organizacion={organizacion} d2={d2} cajaNueva={cajaNueva}>
        <FranjaMantenimiento />
        {(d2 || cajaNueva) && <Suspense fallback={null}><Navegando /></Suspense>}
        {soporte?.activo && <BannerSoporte gimnasioId={panel.gimnasio.id} gimnasio={panel.gimnasio.nombre} rol={soporte.rol} motivo={soporte.motivo ?? ""} minutos={soporte.minutos ?? 0} />}
        {ayudas && !soporte?.activo && <Suspense fallback={null}><AyudaPantallaPanel ambito="panel" rol={panel.yo.rol} inicial={ayudas} /></Suspense>}
        {children}
        {conWhatsappAyuda && <Suspense fallback={null}><AyudaBrik whatsapp={contactoAyuda?.whatsapp ?? null} gimnasio={panel.gimnasio.nombre} nombre={panel.yo.nombre} rol={panel.yo.rol} conFormulario={pideAyuda} /></Suspense>}
      </Marco>
    </>
  );
}
