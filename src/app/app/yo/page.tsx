import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { fechaCorta, formatearDni } from "@/lib/formato";
import { miSocio } from "@/lib/app/socio";
import { intentar } from "@/lib/panel/intentar";
import { rpc } from "@/lib/panel/servidor";
import { MiFoto } from "./MiFoto";
import { AjustesAyuda } from "@/app/panel/cuenta/AjustesAyuda";
import { ayudasDeUsuario } from "@/lib/ayuda-servidor";
import { AvisoClase } from "./AvisoClase";
import { Icono } from "@/components/ui/Icono";
import { headers } from "next/headers";
import { traerAgenda } from "@/lib/landing";
import { raizDelGimnasio } from "@/lib/app/raiz-gimnasio";
import { CambiarDeParte } from "@/components/panel/CambiarDeParte";
import { textoRequisitos, type GradosSocio } from "@/lib/clases/grados";
import { HayMuchaGente, RachaSemanas, type OcupacionPorHora } from "@/components/app/HayMuchaGente";
import { OcupacionEnVivo } from "../OcupacionEnVivo";
import { EventosApp, type EventoApp } from "../EventosApp";
import { Invitar, type MisInvitados } from "../Invitar";
import { Referir, type LinkReferido } from "../Referir";
import { Instalar } from "../Instalar";
import { Recomendacion } from "../Recomendacion";
import { ProgresoInicio, type ProgresoSocio } from "../ProgresoInicio";
import type { ResumenApp } from "@/lib/app/resumen";

export const metadata: Metadata = { title: "Yo" };

/** VD-36: Yo = mi plan y mis pagos, mis datos y todo lo que no es de todos los días ("Más"). */
export default async function Yo({ searchParams }: { searchParams: Promise<{ socio?: string }> }) {
  const pedido = (await searchParams).socio;
  return intentar(async () => {
    const { g, yo } = await miSocio(pedido);
    if (yo.elegir) return <p className="texto-suave">Elegí primero <Link href="/app" className="underline">qué socio sos</Link>.</p>;
    const s = yo.socio!;
    const zona = yo.zona!;
    const q = yo.socios.length > 1 ? `?socio=${s.socio_id}` : "";
    const [referido, invitados, mensajes, compra, locker, pt, fotoPermitida, fotoActual, avisoClase] = await Promise.all([
      rpc<LinkReferido | null>("mi_link_referido", { p_socio_id: s.socio_id }).catch(() => null),
      rpc<MisInvitados | null>("mis_invitados", { p_gimnasio_id: g.id, p_socio_id: s.socio_id }).catch(() => null),
      // VD-38 (D27): escribirle al gimnasio. Si la sección está apagada o la base no responde, la fila no se muestra.
      rpc<{ activo: boolean; sin_leer: number }>("mensajes_estado_socio", { p_socio_id: s.socio_id }).catch(() => null),
      // VD-39: "Cambiar de plan o comprar un pase" solo si el dueño lo dejó prendido y hay algo para elegir.
      rpc<{ habilitado: boolean; planes: unknown[] }>("opciones_compra_app", { p_socio_id: s.socio_id }, { lectura: true }).catch(() => null),
      // VD-55: "Mi locker" solo si el gimnasio usa lockers y el socio tiene uno. VD-58: "Mi personal trainer" solo si el gimnasio lo ofrece o ya tiene un pack.
      rpc<{ prendido: boolean; lockers: unknown[] }>("mi_locker", { p_socio_id: s.socio_id }).catch(() => null),
      rpc<{ prendido: boolean; ofrece?: boolean; packs?: unknown[]; sesiones?: unknown[] }>("pt_socio", { p_socio_id: s.socio_id }).catch(() => null),
      // FA-16 (D57): "Mi foto" solo si el gimnasio dejó que el socio la suba (apagado por defecto).
      rpc<boolean>("foto_propia_permitida", { p_socio_id: s.socio_id }).catch(() => false),
      rpc<string | null>("foto_propia", { p_socio_id: s.socio_id }).catch(() => null),
      // FA-12: "Avisarme antes de mi clase" (solo si el gimnasio usa clases).
      yo.modo_clases !== "ninguno" ? rpc<boolean>("aviso_clase_socio", { p_socio_id: s.socio_id }).catch(() => null) : Promise.resolve(null),
    ]);
    const ayudasEstado = await ayudasDeUsuario();
    // Etapa 23 · 5: lo que antes estaba suelto en el Inicio (progreso, grados, eventos, cuánta gente hay, horarios, invitar).
    const host = (await headers()).get("x-gimnasio-host");
    const ps = { p_socio_id: s.socio_id }, lee = { lectura: true };
    const [progreso, grados, eventos, ocupacion, porHora, resumen, agenda, raiz] = await Promise.all([
      rpc<ProgresoSocio | null>("progreso_inicio", ps, lee).catch(() => null),
      rpc<GradosSocio>("grados_socio", ps, lee).catch(() => [] as GradosSocio),
      rpc<EventoApp[]>("eventos_socio", ps, lee).catch(() => [] as EventoApp[]),
      rpc<{ visible: boolean; personas?: number } | null>("ocupacion_en_vivo", { p_gimnasio_id: g.id }, lee).catch(() => null),
      rpc<OcupacionPorHora | null>("ocupacion_por_hora", { p_gimnasio_id: g.id, ...ps }, lee).catch(() => null),
      rpc<ResumenApp | null>("resumen_app_socio", ps, lee).catch(() => null),
      host ? traerAgenda(host) : null,
      raizDelGimnasio(),
    ]);
    // El DNI es con lo que entra: se ve, y cambiarlo lo hace la recepción. Si la base no lo da, no se muestra.
    const dni = await rpc<string>("mi_dni", { p_socio_id: s.socio_id }).catch(() => null);
    const fila = (href: string, emoji: string, titulo: string, detalle?: string, marca?: string) => (
      <li key={titulo}>
        <Link href={href} className="tarjeta flex items-center gap-3 px-5 py-4 min-h-[64px]" data-yo-fila={marca ?? titulo} {...(marca === "info" ? { "data-info-gimnasio-acceso": true } : {})}>
          <span className="text-2xl" aria-hidden><Icono nombre={emoji} /></span>
          <span className="flex-1 min-w-0"><span className="block font-semibold">{titulo}</span>{detalle && <span className="block texto-suave text-sm">{detalle}</span>}</span>
          <span aria-hidden className="texto-tenue">›</span>
        </Link>
      </li>
    );
    return (
      <div className="space-y-6" data-yo>
        <div>
          <h1 className="titular text-[28px]">{s.nombre} {s.apellido}</h1>
          <p className="texto-tenue mt-1">Socio #{s.numero}</p>
          {dni && <p className="texto-suave mt-1" data-yo-dni>DNI {formatearDni(dni)} · si hay que cambiarlo, lo hace la recepción</p>}
          {yo.socios.length > 1 && <Link href="/app" className="text-sm texto-tenue underline">Cambiar de socio</Link>}
          <CambiarDeParte a="/panel" className="boton-texto min-h-11 inline-flex items-center gap-1" />
        </div>

        <OcupacionEnVivo r={ocupacion} />
        <RachaSemanas datos={porHora} />
        <HayMuchaGente datos={porHora} />
        {progreso && <ProgresoInicio p={progreso} />}
        <Recomendacion resumen={resumen} q={q} />
        {grados.length > 0 && (
          <section className="space-y-2" data-grados-app={grados.length}>
            <p className="titulo text-2xl"><Icono nombre="pesa" /> Tu grado</p>
            {grados.map((a) => (
              <div key={a.actividad_id} className="tarjeta p-4">
                <p className="font-semibold">{a.actividad}: {a.actual?.nombre ?? "sin grado todavía"}</p>
                {a.proximo && <p className="texto-suave text-sm">Para {a.proximo.nombre}: {textoRequisitos(a)}{a.listo ? <> · <Icono nombre="ok" /> ya podés rendir</> : ""}</p>}
              </div>
            ))}
          </section>
        )}
        {eventos.length > 0 && <EventosApp socioId={s.socio_id} eventos={eventos} />}
        {invitados && yo.acceso?.puede && <Invitar gimnasioId={g.id} socioId={s.socio_id} datos={invitados} />}
        {referido && (yo.acceso?.puede || yo.acceso?.motivo !== "sin_plan") && <div id="referir"><Referir datos={referido} /></div>}
        {agenda && agenda.sedes.some((x) => x.texto) && (
          <section className="space-y-2" aria-label="Horarios del gimnasio" data-agenda-app>
            {agenda.sedes.filter((x) => x.texto).map((x) => (
              <p key={x.sede_id} className="flex items-center gap-2 texto-suave">
                <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: x.abierto ? "var(--verde)" : "var(--texto-tenue)" }} />
                {agenda.sedes.length > 1 ? `${x.sede}: ` : "Hoy: "}{x.texto}
              </p>
            ))}
          </section>
        )}
        <Instalar />
        <Link href={`${raiz}?pagina=1`} className="boton w-full" data-ver-pagina-gimnasio prefetch={false}><Icono nombre="web" /> Ver la página del gimnasio</Link>

        {fotoPermitida && <MiFoto socioId={s.socio_id} iniciales={`${s.nombre.charAt(0)}${s.apellido.charAt(0)}`.toUpperCase()} tieneFoto={!!fotoActual} />}

        {avisoClase !== null && <AvisoClase socioId={s.socio_id} inicial={avisoClase} />}

        <section className="space-y-2" aria-label="Mi plan">
          <div className="tarjeta p-5" data-mi-plan>
            <p className="texto-tenue text-sm">Mi plan</p>
            <p className="titulo text-2xl">{yo.plan ? `${yo.plan.nombre}` : "Sin plan mensual"}</p>
            {yo.acceso?.vence_en && yo.acceso.puede && <p className="texto-suave mt-1">Cubierto hasta el {fechaCorta(new Date(new Date(yo.acceso.vence_en).getTime() - 1), zona)}</p>}
          </div>
          {yo.packs?.map((p) => (
            <div key={p.plan} className="tarjeta p-5">
              <p className="titulo text-2xl"><Icono nombre="ticket" /> {p.plan}</p>
              <p className="texto-suave">Te quedan {p.cantidad - p.usadas} de {p.cantidad} clases{p.vence_en ? ` · vence el ${fechaCorta(p.vence_en, zona)}` : ""}</p>
            </div>
          ))}
        </section>

        <ul className="space-y-2" aria-label="Mi cuenta">
          {compra?.habilitado && compra.planes.length > 0 && fila(`/app/plan${q}`, "repetir", "Cambiar de plan o comprar un pase", "Si cambiás, lo que te queda a favor se suma", "plan")}
          {fila(`/app/info${q}`, "info", "Info del gimnasio", "Horarios, reglamento, contacto y cómo llegar", "info")}
          {fila(`/app/yo/avisos${q}`, "campana", "Mis avisos", "Elegí qué te avisamos: clases, vencimiento y novedades", "avisos")}
          {locker?.prendido && locker.lockers.length > 0 && fila(`/app/locker${q}`, "candado", "Mi locker", "Cuál es y hasta cuándo es tuyo", "locker")}
          {pt?.prendido && (pt.ofrece || (pt.packs?.length ?? 0) > 0 || (pt.sesiones?.length ?? 0) > 0) && fila(`/app/pt${q}`, "pesa", "Mi personal trainer", "Tus sesiones y los horarios para reservar", "pt")}
          {fila(`/app/historial${q}`, "recibo", "Mis pagos y cuándo vine", "Pagar, recibos y asistencia", "historial")}
          {fila(`/app/resumen${q}`, "trofeo", "Mi año e insignias", "Cuánto viniste y lo que fuiste logrando", "resumen")}
          {fila(`/app/novedades${q}`, "campana", "Novedades", "Avisos del gimnasio y de tu cuenta", "novedades")}
          {fila(`/app/cuenta${q}`, "pausa", "Mi membresía", "Pausar, dar de baja, contraseña", "cuenta")}
        </ul>

        <section aria-labelledby="mas" className="space-y-2" data-yo-mas>
          <h2 id="mas" className="titulo text-2xl">Más</h2>
          <ul className="space-y-2">
            {mensajes?.activo && fila(`/app/mensajes${q}`, "mensaje", "Escribile al gimnasio", mensajes.sin_leer > 0 ? (mensajes.sin_leer === 1 ? "1 respuesta nueva" : `${mensajes.sin_leer} respuestas nuevas`) : "Una consulta, una queja o algo que perdiste", "mensajes")}
            {fila(`/app/ayuda${q}`, "ayuda", "Ayuda", "Preguntas cortas y cómo se hace", "ayuda")}
            {referido != null && fila(`/app/yo${q}#referir`, "usuarios", "Invitá a un amigo", "Tu link para que se anote", "referir")}
            {invitados != null && fila(`/app/yo${q}#referir`, "ticket", "Invitar a alguien hoy", "Con tu pase, si tu plan lo permite", "invitar")}
            {fila(`/app/pedir-datos${q}`, "candado", "Pedir mis datos", "Ver, corregir o borrar lo que guardan de vos", "pedir-datos")}
            <li><a href={`/app/mis-datos${q}`} download className="tarjeta flex items-center gap-3 px-5 py-4 min-h-[64px]" data-yo-fila="mis-datos">
              <span className="text-2xl" aria-hidden><Icono nombre="descargar" /></span><span className="flex-1 font-semibold">Descargar mis datos</span></a></li>
          </ul>
        </section>

        {/* VD-31B: apagar las ayudas (o volver a verlas) desde la app, igual que en el panel. */}
        {ayudasEstado && <AjustesAyuda apagadas={ayudasEstado.apagadas} />}

        <form action="/salir" method="post"><input type="hidden" name="a" value="socio" /><button className="boton w-full !min-h-14" data-cerrar-sesion>Cerrar sesión</button></form>
      </div>
    );
  });
}
