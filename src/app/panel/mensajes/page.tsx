import type { Metadata } from "next";
import { Fragment } from "react";
import { fechaHoraHumana } from "@/lib/formato";
import Link from "@/components/Enlace";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { ActualizarSola } from "@/components/ui/ActualizarSola";
import { Encabezado } from "@/components/panel/Marco";
import { Pestanas } from "@/components/ui/Pestanas";
import { Vacio } from "@/components/ui/Vacio";
import { estadoDe, motivoDe, type BandejaSocios, type Conversacion, type RespuestaRapida } from "@/lib/mensajes";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { conFotos } from "@/lib/mensajes-servidor";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, fijo, lectura, rpc, rpcLote, type Lectura } from "@/lib/panel/servidor";
import { PermisoRecepcion, Rapidas } from "./Ajustes";
import { Respuesta } from "./Respuesta";
import { Icono } from "@/components/ui/Icono";

export const metadata: Metadata = { title: "Mensajes" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FILTROS = ["abiertos", "nuevo", "en_curso", "resuelto", "todos"] as const;

/** VD-38 (D27): la bandeja de lo que los socios le escriben al gimnasio. Dueño y encargado; la recepción si el dueño lo prendió. */
const POR_PAGINA = 100, TOPE = 1000;

export default async function Mensajes({ searchParams }: { searchParams: Promise<{ estado?: string; socio?: string; hilo?: string; n?: string }> }) {
  const sp = await searchParams;
  // Q2: "Ver 100 más" suma otra página de la base (que da hasta 200 por vez; acá se piden de a 100).
  const mostrar = Math.min(TOPE, Math.max(POR_PAGINA, Math.round(Number(sp.n) / POR_PAGINA) * POR_PAGINA || POR_PAGINA));
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);
    exigirSeccion(panel, "mensajes");
    const g = panel.gimnasio.id;
    const filtro = (FILTROS as readonly string[]).includes(sp.estado ?? "") ? sp.estado! : "abiertos";
    let socioId = UUID.test(sp.socio ?? "") ? sp.socio! : null;
    // Los avisos viejos (push y campana) llegan con ?hilo=: se abre la conversación de ese socio (un viaje más, solo para esos links).
    if (!socioId && UUID.test(sp.hilo ?? "")) socioId = (await rpc<{ socio_id: string }>("hilo_mensajes", { p_hilo_id: sp.hilo })).socio_id;
    const gestiona = panel.yo.rol === "dueno" || panel.yo.rol === "encargado";

    // La base exige el permiso en cada una: sin permiso, error (no una bandeja vacía).
    // Ítem 10 (2/12): una conversación por socio. La bandeja (una o más páginas), las respuestas rápidas, los permisos y la conversación
    // abierta en UN viaje (lote_lecturas).
    const nPaginas = mostrar / POR_PAGINA;
    const leidas = await (rpcLote(...[
      ...Array.from({ length: nPaginas }, (_, i) => lectura<BandejaSocios>("bandeja_por_socio", { p_gimnasio_id: g, p_estado: filtro === "todos" ? null : filtro, p_limite: POR_PAGINA, p_desde: i * POR_PAGINA })),
      lectura<RespuestaRapida[]>("respuestas_rapidas", { p_gimnasio_id: g }),
      gestiona ? lectura<{ recepcion_ve: boolean }>("permisos_mensajes", { p_gimnasio_id: g }) : fijo<{ recepcion_ve: boolean } | null>(null),
      socioId ? lectura<Conversacion>("conversacion_socio", { p_gimnasio_id: g, p_socio_id: socioId }) : fijo<Conversacion | null>(null),
    ] as Lectura<unknown>[]) as Promise<unknown[]>);
    const paginas = leidas.slice(0, nPaginas) as BandejaSocios[];
    const rapidas = leidas[nPaginas] as RespuestaRapida[];
    const permisos = leidas[nPaginas + 1] as { recepcion_ve: boolean } | null;
    const hilo = leidas[nPaginas + 2] as Conversacion | null;
    const bandeja: BandejaSocios = { ...paginas[0], items: paginas.flatMap((p) => p.items) };
    const mensajes = hilo ? await conFotos(hilo.mensajes) : [];
    const wa = hilo ? linkWhatsappSocio(hilo.telefono, `Hola ${hilo.socio.split(" ")[0]}, te escribo de ${panel.gimnasio.nombre}.`) : null;
    const motivoDelHilo = new Map((hilo?.hilos ?? []).map((x) => [x.hilo_id, x.motivo]));
    const zona = panel.gimnasio.zona_horaria;
    const cuando = (m: string) => fechaHoraHumana(m, zona);
    const c = bandeja.conteos;
    const ruta = (estado: string, s?: string) => `/panel/mensajes?estado=${estado}${s ? `&socio=${s}` : ""}${mostrar > POR_PAGINA ? `&n=${mostrar}` : ""}`;
    const pestanas = [
      { clave: "abiertos", texto: `Abiertos (${c.abiertos})`, href: ruta("abiertos") },
      { clave: "nuevo", texto: `Nuevos (${c.nuevo})`, href: ruta("nuevo") },
      { clave: "en_curso", texto: `En curso (${c.en_curso})`, href: ruta("en_curso") },
      { clave: "resuelto", texto: `Resueltos (${c.resuelto})`, href: ruta("resuelto") },
      { clave: "todos", texto: "Todos", href: ruta("todos") },
    ];

    return (
      <div data-bandeja-mensajes>
        <ActualizarSola />
        <Encabezado icono="mensaje" titulo="Mensajes"
          bajada={c.sin_responder > 0 ? `${c.sin_responder === 1 ? "1 socio espera" : `${c.sin_responder} socios esperan`} tu respuesta.` : "Consultas, quejas y objetos perdidos que los socios te escriben desde la app."} />
        <div className="space-y-4 mb-6">
          <Pestanas etiqueta="Estado de los mensajes" pestanas={pestanas} activa={filtro} />
          {gestiona && permisos && <PermisoRecepcion inicial={permisos.recepcion_ve} puedeEditar={panel.yo.rol === "dueno"} />}
          {gestiona && <Rapidas lista={rapidas} puedeEditar />}
        </div>

        <div className="grid gap-6 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] items-start">
          <section aria-label="Bandeja" className={`min-w-0 ${hilo ? "hidden lg:block" : ""}`}>
            {bandeja.items.length === 0 ? (
              <Vacio icono="mensaje" titulo={filtro === "abiertos" ? "Sin mensajes por contestar" : "No hay mensajes acá"}>
                Cuando un socio te escriba desde su app (Yo → Escribile al gimnasio), aparece acá con un aviso.
              </Vacio>
            ) : (
              <ul className="space-y-2">
                {bandeja.items.map((h) => {
                  const m = motivoDe(h.motivo), e = estadoDe(h.estado);
                  return (
                    <li key={h.socio_id}>
                      <Link href={ruta(filtro, h.socio_id)} data-hilo={h.hilo_id} data-conversacion={h.socio_id} data-sin-responder={h.sin_responder ? "1" : "0"}
                        className={`tarjeta block p-4 ${socioId === h.socio_id ? "ring-2 ring-[var(--acento)]" : ""}`}>
                        <span className="flex items-center gap-2 flex-wrap">
                          <span aria-hidden><Icono nombre={m.emoji} /></span>
                          <span className="font-semibold min-w-0 flex-1 truncate">{h.socio}</span>
                          {h.hilos > 1 && <span className="pildora !text-xs" title="Conversaciones con este socio">{h.hilos}</span>}
                          {h.sin_responder && <span className="pildora pildora-rojo !text-xs">Sin responder</span>}
                        </span>
                        {h.extracto && <span className="block texto-suave text-[15px] truncate mt-1">{h.ultimo_autor === "equipo" ? "Vos: " : ""}{h.extracto}</span>}
                        <span className="block text-sm texto-tenue mt-1">{m.titulo} · <span className={`pildora pildora-${e.color} !text-xs`}>{e.titulo}</span> · {cuando(h.ultimo_en)}{h.con_foto ? " · " : ""}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {bandeja.total > bandeja.items.length && (
              <div className="mt-3 flex flex-wrap items-center gap-3" data-bandeja-recortada>
                <p className="texto-tenue text-[13px]">Se ven {bandeja.items.length} de {bandeja.total}.</p>
                {mostrar < TOPE && <Link href={`/panel/mensajes?estado=${filtro}${socioId ? `&socio=${socioId}` : ""}&n=${mostrar + POR_PAGINA}`} data-transicion className="boton !min-h-11" data-ver-mas-mensajes>Ver {POR_PAGINA} más</Link>}
              </div>
            )}
          </section>

          {hilo && (
            <section aria-label="Conversación" className="tarjeta p-5 space-y-4 min-w-0" data-hilo-abierto={hilo.hilo_id} data-conversacion-abierta={hilo.socio_id}>
              <Link href={ruta(filtro)} className="lg:hidden texto-suave inline-block">← Mensajes</Link>
              <div>
                <LinkPanel href={`/panel/socios/${hilo.socio_id}`} siNoEsta="texto" className="titulo text-2xl hover:underline" textoClassName="titulo text-2xl block">{hilo.socio}</LinkPanel>
                <p className="texto-suave mt-1"><Icono nombre={motivoDe(hilo.motivo).emoji} /> {motivoDe(hilo.motivo).titulo} · <span className={`pildora pildora-${estadoDe(hilo.estado).color}`}>{estadoDe(hilo.estado).titulo}</span>{hilo.hilos.length > 1 ? ` · ${hilo.hilos.length} conversaciones` : ""}</p>
                {wa && <a href={wa} target="_blank" rel="noreferrer" className="boton mt-3" data-whatsapp-conversacion><Icono nombre="mensaje" /> Seguir por WhatsApp</a>}
              </div>
              <ul className="space-y-3" aria-label="Mensajes del hilo">
                {mensajes.map((x, i) => (<Fragment key={x.id}>
                  {hilo.hilos.length > 1 && (i === 0 || mensajes[i - 1].hilo_id !== x.hilo_id) && (
                    <li key={`s-${x.id}`} className="text-center text-sm texto-tenue" data-separador-hilo><Icono nombre={motivoDe(motivoDelHilo.get(x.hilo_id ?? "") ?? "otro").emoji} /> {motivoDe(motivoDelHilo.get(x.hilo_id ?? "") ?? "otro").titulo}</li>
                  )}
                  <li key={x.id} className={`flex ${x.autor === "equipo" ? "justify-end" : "justify-start"}`} data-autor={x.autor}>
                    <div className={`rounded-[var(--radio)] border border-[var(--borde)] p-3 max-w-[92%] min-w-0 ${x.autor === "equipo" ? "bg-[var(--tarjeta-alta)]" : ""}`}>
                      <p className="text-sm texto-tenue mb-1">{x.autor === "socio" ? hilo.socio : (x.quien ?? "El gimnasio")} · {cuando(x.creado_en)}</p>
                      <p className="whitespace-pre-wrap break-words">{x.texto}</p>
                      {x.con_foto && (x.foto_url
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <a href={x.foto_url} target="_blank" rel="noreferrer"><img src={x.foto_url} alt="Foto del socio" className="mt-2 rounded-[var(--radio)] max-h-72 w-auto max-w-full" data-foto-hilo /></a>
                        : <p className="texto-tenue text-sm mt-2"><Icono nombre="camara" /> La foto no se pudo abrir ahora.</p>)}
                    </div>
                  </li>
                </Fragment>))}
              </ul>
              <Respuesta hiloId={hilo.hilo_id} estado={hilo.estado} rapidas={rapidas} />
            </section>
          )}
        </div>
      </div>
    );
  });
}
