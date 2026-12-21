import type { Metadata } from "next";
import type { ReactNode } from "react";
import { llavePrendida } from "@/lib/panel/llaves";
import { conSemaforo } from "@/lib/semaforo";
import Link from "next/link";
import { Encabezado } from "@/components/panel/Marco";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, fijo, lectura, lecturaPorCada, rpc, rpcLote } from "@/lib/panel/servidor";
import { headers } from "next/headers";
import { Vacio } from "@/components/ui/Vacio";
import { Atenuable } from "@/components/panel/Atenuable";
import { Pestanas } from "@/components/ui/Pestanas";
import { cargarInteresados } from "../prospectos/Interesados";
import { InteresadosD2 } from "../prospectos/InteresadosD2";
import { Prospectos } from "../prospectos/Prospectos";
import { Embudo } from "../prospectos/Embudo";
import { MemoriaSocios } from "./MemoriaSocios";
import { OrdenLista } from "@/components/panel/OrdenLista";
import { Herramientas } from "../prospectos/Herramientas";
import { ListaSocios } from "./ListaSocios";
import { InvitadosPorSeguir } from "../prospectos/InvitadosPorSeguir";
import { OrigenAltas } from "../prospectos/OrigenAltas";
import { cargarOrigenAltas } from "../prospectos/origen-altas";
import { Icono } from "@/components/ui/Icono";
import { disenoDos } from "@/lib/panel/diseno2";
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
      if (await disenoDos()) {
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
      return (
        <>
          <Encabezado icono="usuarios" titulo="Socios" bajada="Buscá, filtrá y abrí la ficha de cualquiera. En Interesados, los que preguntaron y todavía no son socios." />
          {!conBloque && <PestanasSocios activa="interesados" nuevos={nuevos} />}
          <InvitadosPorSeguir invitados={invitados} />
          {["dueno", "encargado"].includes(panel.yo.rol) && (await llavePrendida("interesados_2")) && <Link href="/panel/prospectos/campanas" className="boton" data-ir-campanas>Campañas</Link>}
          {embudo && <Embudo datos={embudo.datos} periodo={embudo.periodo} base="/panel/socios?vista=interesados" />}
          {herramientas && <Herramientas orden={herramientas.orden} />}
          <Prospectos lista={lista} pagina={pagina} zona={panel.gimnasio.zona_horaria} puedeAltas embudo={!!embudo} pegar={await llavePrendida("interesados_2")} />
          {origenAltas && <OrigenAltas datos={origenAltas} zona={panel.gimnasio.zona_horaria} />}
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
    if (await disenoDos()) {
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
    }
    // Lo que MemoriaSocios recuerda: la query de ahora.
    const actual = (() => { const x = con({}).replace("/panel/socios", ""); return x; })();
    return (
      <>
        <MemoriaSocios actual={actual} />
        <Encabezado icono="usuarios" titulo="Socios" bajada="Buscá por nombre, DNI, teléfono o número."
          accion={(() => {
            // Ítem 8 (2/12): "Nuevo socio" grande y lo que se usa poco (Importar, Duplicados, Exportar) en un menú "⋯", en compu y celular.
            const extra = panel.yo.rol !== "recepcion" && <>
              <Link href="/panel/socios/importar" className="boton w-full justify-start"><Icono nombre="subir" /> Importar de un Excel</Link>
              <Link href="/panel/socios/duplicados" className="boton w-full justify-start"><Icono nombre="buscar" /> Duplicados</Link>
              {filas.length > 0 && (
                // Descarga: un <a> común (no navegación del cliente), con el mismo filtro de la lista.
                // Texto, etiqueta, estado, plan y origen: el archivo trae lo mismo que la lista, sin su tope de filas. Sin filtro, todos.
                <a href={`/panel/socios/exportar${con({}).replace("/panel/socios", "")}`} className="boton w-full justify-start" download data-exportar={filtrado || q ? "filtrado" : "todos"}><Icono nombre="descargar" /> {filtrado || q ? "Exportar lo filtrado" : "Exportar"}</a>
              )}
            </>;
            return (
              <div className="flex items-start gap-2">
                <Link href="/panel/socios/nuevo" className="boton boton-principal !min-h-14 text-lg px-6" data-nuevo-socio><Icono nombre="mas" /> Nuevo socio</Link>
                {extra && (
                  <details className="relative" data-mas>
                    <summary className="boton !min-h-14 list-none cursor-pointer" aria-label="Más: importar, duplicados, exportar">⋯</summary>
                    <div className="hoja absolute right-0 z-30 mt-2 w-64 tarjeta p-2 space-y-1 shadow-lg">{extra}</div>
                  </details>
                )}
              </div>
            );
          })()} />
        {!conBloque && <PestanasSocios activa="socios" nuevos={nuevosInteresados} />}
        <Atenuable>
        <form className="mb-4" role="search" data-transicion>
          <input name="q" defaultValue={q} placeholder="Buscar por nombre, DNI, teléfono o número" className="campo !min-h-16 !text-xl" data-buscador-socios aria-label="Buscar socio" autoComplete="off" />
          {etiqueta && <input type="hidden" name="etiqueta" value={etiqueta} />}
          {estado && <input type="hidden" name="estado" value={estado} />}
          {plan && <input type="hidden" name="plan" value={plan} />}
          {web && <input type="hidden" name="web" value="1" />}
        </form>
        {orden && <OrdenLista lista="socios" actual={orden.socios ?? "nombre"} opciones={[["nombre", "Nombre"], ["vence", "Lo que vence antes"], ["nuevos", "Los más nuevos"]]} />}
        {(() => {
          // Ítem 8 (2/12): los cuatro estados en una fila, siempre a la vista (compu y celular); el resto (en pausa, sin plan, nuevos, de baja,
          // por la web, planes y etiquetas) en "Filtros", que se abre solo si hay uno de esos elegido.
          const PRINCIPALES = ["al_dia", "por_vencer", "deben"] as const;
          const otros = ESTADOS.filter(([k]) => !(PRINCIPALES as readonly string[]).includes(k) && (filtros[k] > 0 || estado === k));
          const otroActivo = [estado && !(PRINCIPALES as readonly string[]).includes(estado) && ESTADOS.find(([k]) => k === estado)?.[1], plan && filtros.planes.find((p) => p.plan_id === plan)?.nombre, etiqueta && etiquetas.find((e) => e.id === etiqueta)?.nombre, web && "por la web"].filter(Boolean).join(" · ") || null;
          const hayOtros = otros.length > 0 || autoaltas > 0 || web || filtros.planes.length > 1 || etiquetas.length > 0;
          return (
            <div className="mb-5 flex flex-wrap items-start gap-2">
              <nav className="pestanas flex-1 min-w-0" aria-label="Filtrar por estado" data-filtro-estados>
                {/* Filtros: links comunes (recargan la lista). Con la app compilada, la navegación de <Link> a la misma
                    lista con otro filtro a veces se cortaba (ERR_ABORTED) y no cambiaba nada: así siempre anda. */}
                <a href={con({ estado: null })} data-transicion className="pestana" aria-current={!estado ? "page" : undefined}>Todos <span className="numero texto-tenue">{filtros.todos}</span></a>
                {PRINCIPALES.map((k) => (
                  <a key={k} href={con({ estado: estado === k ? null : k })} data-transicion className="pestana" aria-current={estado === k ? "page" : undefined} data-estado={k}>
                    {ESTADOS.find(([x]) => x === k)![1]} <span className="numero texto-tenue">{filtros[k]}</span>
                  </a>
                ))}
              </nav>
              {hayOtros && (
                <details className="relative" open={!!otroActivo} data-filtros-mas>
                  <summary className="boton list-none cursor-pointer" data-abrir-filtros><Icono nombre="lista" /> Filtros{otroActivo ? `: ${otroActivo}` : ""}</summary>
                  <div className="hoja max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-50 max-sm:max-h-[80dvh] max-sm:overflow-auto max-sm:rounded-b-none sm:absolute sm:right-0 sm:z-30 sm:mt-2 sm:w-[28rem] tarjeta p-4 space-y-3 shadow-lg" data-hoja-filtros>
                    {(otros.length > 0 || autoaltas > 0 || web) && (
                      <nav className="flex flex-wrap gap-2" aria-label="Más estados" data-filtro-otros>
                        {otros.map(([k, t]) => (
                          <a key={k} href={con({ estado: estado === k ? null : k })} data-transicion className="pestana" aria-current={estado === k ? "page" : undefined} data-estado={k}>{t} <span className="texto-tenue">{filtros[k]}</span></a>
                        ))}
                        {(autoaltas > 0 || web) && (
                          <a href={con({ web: !web })} data-transicion className="pestana" aria-current={web ? "page" : undefined} data-filtro-web><Icono nombre="web" /> Por la web <span className="texto-tenue">{autoaltas}</span></a>
                        )}
                      </nav>
                    )}
                    {(filtros.planes.length > 1 || etiquetas.length > 0) && (
                      <nav className="flex flex-wrap gap-2" aria-label="Filtrar por plan o etiqueta" data-filtro-etiquetas>
                        {filtros.planes.length > 1 && filtros.planes.map((p) => (
                          <a key={p.plan_id} href={con({ plan: plan === p.plan_id ? null : p.plan_id })} data-transicion className="pestana" aria-current={plan === p.plan_id ? "page" : undefined} data-plan={p.plan_id}>
                            <Icono nombre="lista" /> {p.nombre} <span className="texto-tenue">{p.socios}</span>
                          </a>
                        ))}
                        {etiquetas.map((e) => (
                          <a key={e.id} href={con({ etiqueta: etiqueta === e.id ? null : e.id })} data-transicion className="pestana" aria-current={etiqueta === e.id ? "page" : undefined}><Icono nombre="etiqueta" /> {e.nombre} <span className="texto-tenue">{e.socios}</span></a>
                        ))}
                      </nav>
                    )}
                    {otroActivo && <a href={con({ estado: (PRINCIPALES as readonly string[]).includes(estado ?? "") ? estado : null, plan: null, etiqueta: null, web: false })} className="boton w-full" data-transicion>Sacar estos filtros</a>}
                  </div>
                </details>
              )}
            </div>
          );
        })()}
        <div data-lista>
        {filas.length === 0 ? (
          filtrado && !q
            ? <Vacio icono="buscar" titulo="Nadie con ese filtro" acciones={<Link href="/panel/socios" className="boton">Ver todos</Link>}>Probá con otro, o sacá el filtro.</Vacio>
            : q
            ? <Vacio icono="buscar" titulo={`Nadie con “${q}”`} acciones={<Link href={`/panel/socios/nuevo${/^[\d.]{6,11}$/.test(q) ? `?dni=${q.replace(/\./g, "")}` : /^[\p{L} '.-]{2,60}$/u.test(q) ? `?nombre=${encodeURIComponent(q)}` : ""}`} className="boton"><Icono nombre="mas" /> Darlo de alta</Link>}>Probá con el DNI o solo el apellido.</Vacio>
            : <Vacio icono="usuarios" titulo="Todavía no hay socios" acciones={<>
                <Link href="/panel/socios/nuevo" className="boton"><Icono nombre="mas" /> Cargar el primero</Link>
                {panel.yo.rol !== "recepcion" && <Link href="/panel/socios/importar" className="boton"><Icono nombre="subir" /> Importar de un Excel</Link>}
              </>}>Cuando cargues socios, acá vas a ver cada uno con su estado: al día, por vencer o con deuda.</Vacio>
        ) : (
          <ListaSocios filas={filas} etiquetas={etiquetas.map((e) => ({ id: e.id, nombre: e.nombre }))} puedeEtiquetar={panel.yo.rol !== "profe"} puedeArchivar={(panel.yo.rol === "dueno" || panel.yo.rol === "encargado") && (await llavePrendida("socios_2"))} semaforo={await conSemaforo()} zona={panel.gimnasio.zona_horaria} esteMes={esteMes} />
        )}
        </div>
        {filas.length >= limite && (
          <div className="mt-4 flex flex-wrap items-center gap-3" data-mas-socios>
            <p className="texto-tenue">Se muestran {filas.length}. Buscá para encontrar a alguien en particular.</p>
            {limite < TOPE_LISTA && <a href={`${con({})}${con({}).includes("?") ? "&" : "?"}n=${limite + POR_PAGINA}`} className="boton" data-transicion>Ver {POR_PAGINA} más</a>}
          </div>
        )}
        </Atenuable>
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
