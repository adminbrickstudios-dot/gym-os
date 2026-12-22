import type { Metadata } from "next";
import type { ReactNode } from "react";
import { llavePrendida } from "@/lib/panel/llaves";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, fijo, lectura, lecturaPorCada, rpc, rpcLote } from "@/lib/panel/servidor";
import { headers } from "next/headers";
import { Pestanas } from "@/components/ui/Pestanas";
import { cargarInteresados } from "../prospectos/Interesados";
import { InteresadosD2 } from "../prospectos/InteresadosD2";
import { Prospectos } from "../prospectos/Prospectos";
import { MemoriaSocios } from "./MemoriaSocios";
import { Herramientas } from "../prospectos/Herramientas";
import { InvitadosPorSeguir } from "../prospectos/InvitadosPorSeguir";
import { OrigenAltas } from "../prospectos/OrigenAltas";
import { cargarOrigenAltas } from "../prospectos/origen-altas";
import { rutaDisponible } from "@/lib/panel/secciones";
import { SociosD2 } from "./SociosD2";
import { FichaLateralD2 } from "./FichaLateralD2";
import type { Ficha } from "./[id]/tipos";
import type { NumerosFicha, Historia } from "@/components/panel/organizacion/FichaNumeros";

export const metadata: Metadata = { title: "Socios" };

type Fila = { socio_id: string; numero: number; nombre: string; telefono: string | null; dni: string | null; plan: string | null; color: string; texto: string; dado_de_baja: boolean; puede?: boolean; autoalta?: boolean; vence?: string | null; ultima_vez?: string | null; dejo_de_venir?: boolean; fuera_de_horario?: boolean };

type Etiqueta = { id: string; nombre: string; socios: number };
type Filtros = Record<"todos" | "al_dia" | "vence_hoy" | "por_vencer" | "deben" | "vencidos" | "en_pausa" | "sin_plan" | "nuevos" | "bajas", number> & { planes: { plan_id: string; nombre: string; socios: number }[] };

// Las píldoras de estado (la base agrupa). P2: "Deben", "Vence hoy" y "Por vencer" son los mismos de Inicio y Retención; "No entran", los que
// no pasan por otra cosa (suspendido, dejó de pagar hace mucho, pack agotado, otra sede).
const ESTADOS = [
  ["al_dia", "Al día"], ["vence_hoy", "Vence hoy"], ["por_vencer", "Por vencer"], ["deben", "Deben"], ["vencidos", "No entran"], ["en_pausa", "En pausa"],
  ["sin_plan", "Sin plan"], ["nuevos", "Nuevos (30 días)"], ["bajas", "Dados de baja"],
] as const;
type Estado = (typeof ESTADOS)[number][0];
const POR_PAGINA = 60, TOPE_LISTA = 600;
const uuid = (x?: string) => (/^[0-9a-f-]{36}$/.test(x ?? "") ? x! : null);

export default async function Socios({ searchParams }: { searchParams: Promise<{ ver?: string; socio?: string; q?: string; etiqueta?: string; estado?: string; plan?: string; vista?: string; web?: string; n?: string; periodo?: string; desde?: string; hasta?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  // VD-30: la lista se pide de a 60 y "Ver 60 más" suma otras 60 (hasta 600); para el resto, buscar.
  const limite = Math.min(TOPE_LISTA, Math.max(POR_PAGINA, Math.round(Number(sp.n) / POR_PAGINA) * POR_PAGINA || POR_PAGINA));
  const etiqueta = uuid(sp.etiqueta), plan = uuid(sp.plan);
  const estado: Estado | null = ESTADOS.find(([k]) => k === sp.estado)?.[0] ?? null;
  const web = sp.web === "1";
  const interesados = sp.vista === "interesados";
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "socios");
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);
    // 29/11: con la llave, las pestañas del bloque ya están arriba: la pantalla no dibuja las suyas (eran dos filas).
    const conBloque = (await headers()).get("x-gimnasio-organizacion") === "si";
    // VD-15 (D22): Socios · Interesados. Los Interesados (ex-Prospectos) viven en la segunda pestaña.
    if (interesados) {
      const { lista, pagina, invitados, activas, embudo, herramientas } = await cargarInteresados(panel, sp);
      const nuevos = lista.filter((p) => p.estado === "nuevo").length;
      const origenAltas = await cargarOrigenAltas(panel, activas);   // N4: null si el gimnasio no prendió la función
      const sedeQ = "/panel/socios?vista=interesados";
      return (
        <>
          <InteresadosD2 lista={lista} embudo={embudo?.datos ?? null} periodo={embudo?.periodo ?? { clave: "mes", desde: "", hasta: "" }} base={sedeQ} pagina={pagina} ahora={Date.now()} />
          <div className="d2 d2-in-resto" id="lista-interesados" data-lista-interesados>
            <h2 className="d2-h2">Todos los interesados · cambiar estado y cargar a mano</h2>
            <InvitadosPorSeguir invitados={invitados} />
            {herramientas && <Herramientas orden={herramientas.orden} />}
            <Prospectos lista={lista} pagina={pagina} zona={panel.gimnasio.zona_horaria} puedeAltas embudo={!!embudo} pegar={await llavePrendida("interesados_2")} />
            {origenAltas && <OrigenAltas datos={origenAltas} zona={panel.gimnasio.zona_horaria} />}
          </div>
        </>
      );
    }
    // E8: todo en UN viaje a la base (lote_lecturas).
    // Pase 2.0 · organización: con la llave, "Este mes" de cada fila (una lectura por fila, en el MISMO viaje; tolerante: si falla, no se muestra).
    const organizacion = (await headers()).get("x-gimnasio-organizacion") === "si" && panel.yo.rol !== "profe";
    const [filas, etiquetas, filtros, autoaltas, prospectosTodos, esteMes, orden] = await rpcLote(
      lectura<Fila[]>("buscar_socios", { p_gimnasio_id: panel.gimnasio.id, p_texto: q, p_limite: limite, p_etiqueta: etiqueta, p_estado: estado, p_plan: plan, p_origen: web ? "web" : null }),
      lectura<Etiqueta[]>("etiquetas_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<Filtros>("filtros_socios", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<number>("autoaltas_web", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<{ estado: string }[]>("prospectos_panel", { p_gimnasio_id: panel.gimnasio.id }),
      organizacion ? { ...lecturaPorCada<{ veces_mes: number } | null>("numeros_fila_socio", 0, "socio_id", "p_socio_id"), t: true } : fijo<Record<string, { veces_mes: number } | null> | null>(null),
      // Vuelta 3: el orden elegido (con la llave apagada, null y no se muestra nada).
      lectura<Record<string, string> | null>("mi_orden_listas", { p_gimnasio_id: panel.gimnasio.id }, true),
    );
    const nuevosInteresados = prospectosTodos.filter((p) => p.estado === "nuevo").length;
    // Un link con los filtros de ahora, cambiando uno (null lo saca).
    const con = (cambio: { etiqueta?: string | null; estado?: string | null; plan?: string | null; web?: boolean }) => {
      const v = { etiqueta, estado, plan, web, ...cambio };
      const u = new URLSearchParams(); if (q) u.set("q", q);
      for (const k of ["estado", "plan", "etiqueta"] as const) if (v[k]) u.set(k, v[k]!);
      if (v.web) u.set("web", "1");
      const x = u.toString(); return `/panel/socios${x ? `?${x}` : ""}`;
    };
    const filtrado = !!(estado || plan || etiqueta || web);
    // Diseño 2: la lista y, al costado, la ficha del elegido (?socio=). Los mismos datos; el profe no entra a Socios.
    const elegido = uuid(sp.socio);
    const verHistorial = sp.ver === "historial";
    const conD2 = (c: { estado?: string | null; plan?: string | null; socio?: string | null; ver?: string | null }) => {
      const v = { estado, plan, socio: elegido, ver: verHistorial ? "historial" : null, ...c };
      const u = new URLSearchParams(); if (q) u.set("q", q);
      if (v.estado) u.set("estado", v.estado); if (v.plan) u.set("plan", v.plan); if (v.socio) u.set("socio", v.socio); if (v.socio && v.ver) u.set("ver", v.ver);
      const x = u.toString(); return `/panel/socios${x ? `?${x}` : ""}`;
    };
    let ficha: ReactNode = null;
    if (elegido) {
      const [[f, numeros, historia], canal, semanas] = await Promise.all([rpcLote(
        lectura<Ficha>("ficha_socio", { p_socio_id: elegido }),
        lectura<NumerosFicha | null>("numeros_socio", { p_gimnasio_id: panel.gimnasio.id, p_socio_id: elegido }, true),
        lectura<Historia | null>("historia_socio", { p_gimnasio_id: panel.gimnasio.id, p_socio_id: elegido }, true),
      ),
        rpc<string | null>("origen_alta_socio", { p_socio_id: elegido }).catch(() => null),
        rpc<{ veces: number[] } | null>("asistencia_semanal_socio", { p_gimnasio_id: panel.gimnasio.id, p_socio_id: elegido, p_semanas: 8 }, { lectura: true }).catch(() => null),
      ]);
      ficha = <FichaLateralD2 f={f} numeros={numeros} historia={historia} cierre={null} puedeCobrar={rutaDisponible("/panel/vender", panel.yo.rol, panel.secciones_apagadas)} zona={panel.gimnasio.zona_horaria} volver={conD2({ socio: null, ver: null })} canal={canal} semanas={semanas?.veces ?? null} ver={verHistorial ? "historial" : "resumen"} hrefVer={(x) => conD2({ ver: x === "historial" ? "historial" : null })} verRutina={panel.yo.rol === "dueno" || panel.yo.rol === "encargado"} />;
    }
    const exportar = panel.yo.rol !== "recepcion" && filas.length > 0 ? `/panel/socios/exportar${con({}).replace("/panel/socios", "")}` : null;
    return (
      <>
        <MemoriaSocios actual={con({}).replace("/panel/socios", "")} />
        <SociosD2 filas={filas} filtros={filtros} total={filtros.todos} q={q} estado={estado} plan={plan} elegido={elegido} zona={panel.gimnasio.zona_horaria} con={conD2} exportar={exportar}
          puedeImportar={panel.yo.rol !== "recepcion"} ficha={ficha} hayMas={filas.length >= limite && limite < TOPE_LISTA} masHref={`${conD2({})}${conD2({}).includes("?") ? "&" : "?"}n=${limite + POR_PAGINA}`} />
      </>
    );
  });
}

/** Socios · Interesados (VD-15, D22). */
function PestanasSocios({ activa, nuevos }: { activa: "socios" | "interesados"; nuevos: number }) {
  return (
    <div className="mb-4" data-pestanas-socios>
      <Pestanas etiqueta="Socios e interesados" activa={activa} pestanas={[
        { clave: "socios", texto: "Socios", emoji: "usuarios", href: "/panel/socios" },
        { clave: "interesados", texto: nuevos > 0 ? `Interesados (${nuevos} nuevos)` : "Interesados", emoji: "hoja", href: "/panel/socios?vista=interesados" },
      ]} />
    </div>
  );
}
