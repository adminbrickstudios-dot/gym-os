import { llavePrendida } from "@/lib/panel/llaves";
import { saldoPendiente } from "@/lib/saldo";
import Link from "@/components/Enlace";
import { AvisosDelDia, type AvisoDelDia } from "./AvisosDelDia";
import { AvisoClave, type AvisoClaveDatos } from "./AvisoClave";
import type { OfertaLugarDatos } from "./OfertasLugar";
import type { AvisoApp } from "./AvisosSocio";
import { fechaCorta, formatearDni, formatearPesos } from "@/lib/formato";
import { miSocio } from "@/lib/app/socio";
import { traerAgenda, traerLanding } from "@/lib/landing";
import { headers } from "next/headers";
import { textoCierre } from "@/lib/horarios";
import { intentar } from "@/lib/panel/intentar";
import { MiQR } from "./MiQR";
import { QrBloqueado } from "./QrBloqueado";
import { EscanearEntrada } from "./EscanearEntrada";
import type { MisInvitados } from "./Invitar";
import type { LinkReferido } from "./Referir";
import { rpcLote, lectura } from "@/lib/panel/servidor";
import { OpinionClase, type ClaseParaOpinar } from "./OpinionClase";
import { Firmar, type Pendiente } from "@/app/panel/documentos/Documentos";
import { Encuesta } from "./Encuesta";
import { Bienvenida } from "./Bienvenida";
import { ReglamentoNuevo } from "./ReglamentoNuevo";
import { AvisosInicio } from "./AvisosInicio";
import { Entraste } from "./Entraste";
import type { ProgresoSocio } from "./ProgresoInicio";
import { Icono } from "@/components/ui/Icono";
import { AppInicioD2, type ClaseDeHoy, type RutinaDeHoy } from "./AppInicioD2";
import { BloquePago } from "./BloquePago";
import { kilos, pesoSugerido } from "@/lib/app/sugerencia";

type Rutina = { nombre: string; hoy: { dia: number; hecho: boolean };
  items: { dia: number; ejercicio: string; grupo: string | null; repeticiones: string | number | null; ultimo: { peso: number | null; repeticiones: number | null } | null }[] };
type ClaseBase = { clase_id: string; actividad: string; emoji: string | null; inicio: string; cupo: number | null; confirmadas: number; cancelada: boolean; mi_reserva: string | null; mi_posicion: number | null };

/** "Mi rutina de hoy": qué se trabaja, cuántos ejercicios y lo último que levantó. */
function rutinaDeHoy(r: Rutina | null): RutinaDeHoy | null {
  if (!r?.hoy) return null;
  const dias = [...new Set(r.items.map((x) => x.dia))].sort((a, b) => a - b);
  const hoy = r.items.filter((x) => x.dia === r.hoy.dia);
  if (!hoy.length) return null;
  const grupos = [...new Set(hoy.map((x) => x.grupo?.toLowerCase()).filter((x): x is string => !!x))].slice(0, 2).join(" y ");
  const titulo = grupos ? grupos[0].toUpperCase() + grupos.slice(1) : r.nombre;
  const con = hoy.find((x) => x.ultimo?.peso);
  const sube = con ? pesoSugerido(con.ultimo, con.repeticiones) : null;
  const ultima = con?.ultimo?.peso ? `La última vez: ${con.ejercicio.toLowerCase()} ${kilos(Number(con.ultimo.peso))} kg × ${con.ultimo.repeticiones}${sube ? ` · ¡subí a ${kilos(sube)}!` : ""}` : null;
  return { dia: dias.indexOf(r.hoy.dia) + 1, dias: dias.length, titulo, ejercicios: hoy.length, ultima, hecho: r.hoy.hecho };
}

/** P6: los dos precios, como en la web. Si son iguales (o falta uno), se muestra uno solo. */
function PreciosPlan({ efectivo, transferencia }: { efectivo?: number | null; transferencia?: number | null }) {
  if (efectivo != null && transferencia != null && Number(efectivo) !== Number(transferencia)) {
    return <span className="block text-lg" data-dos-precios><strong className="numero">{formatearPesos(efectivo)}</strong> en efectivo · <strong className="numero">{formatearPesos(transferencia)}</strong> por transferencia</span>;
  }
  const uno = transferencia ?? efectivo;
  return uno != null ? <> · <strong className="numero">{formatearPesos(uno)}</strong></> : null;
}

export default async function AppSocio({ searchParams }: { searchParams: Promise<{ socio?: string }> }) {
  const pedido = (await searchParams).socio;
  return intentar(async () => {
    const host = (await headers()).get("x-gimnasio-host");
    const [{ g, yo }, agenda, landing] = await Promise.all([miSocio(pedido), host ? traerAgenda(host) : null, host ? traerLanding(host) : null]);
    if (yo.elegir) {
      return (
        <>
          <h1 className="titular text-5xl">¿Quién entrena hoy?</h1>
          <p className="texto-suave text-lg mt-2">Tu cuenta tiene varios socios.</p>
          <ul className="mt-8 space-y-2">{yo.socios.map((s) => (
            <li key={s.socio_id}><Link href={`/app?socio=${s.socio_id}`} className="boton w-full !justify-start text-lg"><Icono nombre="persona" /> {s.nombre}</Link></li>
          ))}</ul>
        </>
      );
    }
    const v = yo.acceso!; const s = yo.socio!;
    const zona = yo.zona!;
    const diaDe = (m: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(m);
    const conClases = yo.modo_clases !== "ninguno" && !!yo.sedes?.[0];
    const debePagar = !v.puede || v.color === "amarillo" || v.color === "naranja";
    // L3: "pagá tu plan" arriba y el QR bloqueado, solo cuando lo que falta es pagar (no cuando está congelado o suspendido).
    // D83: quien creó su cuenta y todavía no tiene plan ("sin plan activo") también tiene que pagar para empezar a entrar.
    const faltaPagar = !v.puede && (v.para_regularizar != null || v.motivo === "sin_plan" || /sin pagar|venci|deb[eé]|deuda|pag[aá]/i.test(v.texto ?? ""));
    // El QR solo si el gimnasio lo usa (si no, la base dice que no y no se muestra).
    // Cacería (16/11): las 14 lecturas del Inicio en UN viaje (lote_lecturas, cada una con los permisos del propio socio). Las que antes tenían
    // `.catch` van como tolerantes (si fallan, valen null y no se muestran); las demás, si fallan, rompen la pantalla como antes.
    const pg = { p_gimnasio_id: g.id }, ps = { p_socio_id: s.socio_id };
    const [qr0, qrPared0, invitados, online, progreso, campana, novedades0, referido, rutina, documentos, encuesta, dni, salida0, avisoClave, misAvisos, ofertas, avisosDelDia, paraOpinar, clases0, mejor] = await rpcLote(
      lectura<{ codigo: string; vence_en: string } | null>("mi_qr", { ...pg, ...ps }, true),   // el QR solo si el gimnasio lo usa (si no, la base dice que no y no se muestra)
      lectura<boolean | null>("usa_qr_pared", pg, true),
      lectura<MisInvitados | null>("mis_invitados", { ...pg, ...ps }, true),
      lectura<{ disponible: boolean; monto?: number; descripcion?: string } | null>("pago_online_disponible", ps, true),   // PAY-1: si el gimnasio conectó MercadoPago
      lectura<ProgresoSocio | null>("progreso_inicio", ps, true),   // VD-23: la racha, las entradas del mes y "entraste": todo lo calcula la base
      lectura<{ sin_leer: number } | null>("campana_socio", { ...pg, ...ps }, true),   // AVI-5: cuántas novedades sin ver (si falla, no se muestra un cero que no es)
      lectura<{ id: string; texto: string }[] | null>("novedades_socio", ps, true),   // APP-6: lo que publicó el gimnasio
      lectura<LinkReferido | null>("mi_link_referido", ps, true),   // REF-1: su link para invitar (null si la página no recibe pedidos)
      lectura<Rutina | null>("rutina_de_socio", ps, true),   // RUT-2: si el profe le asignó una rutina
      lectura<{ pendientes: Pendiente[]; reglamento_nuevo?: { version: number; texto: string } | null }>("documentos_socio", ps),   // COM-6: lo que le falta firmar
      lectura<{ pendiente: boolean }>("encuesta_socio", ps),   // COM-10: la pregunta del 0 al 10
      lectura<string | null>("mi_dni", ps, true),   // SOCIO-FLUJO §4: "Tu DNI para entrar" cuando el gimnasio no usa el QR
      lectura<string | null>("registra_salida", pg, true),   // VD-48: "Me voy" si el gimnasio registra la salida
      lectura<AvisoClaveDatos | null>("aviso_clave_socio", ps, true),
      lectura<AvisoApp[] | null>("mis_avisos", ps, true),
      lectura<OfertaLugarDatos[] | null>("ofertas_socio", ps, true),
      lectura<AvisoDelDia[] | null>((await llavePrendida("app_2")) ? "avisos_app_socio_2" : "avisos_app_socio", ps, true),
      // Ítem 20: la clase de la que se le pregunta cómo estuvo (null con la llave apagada o si no hay).
      lectura<ClaseParaOpinar | null>("clase_para_opinar", ps, true),
      // Etapa 23 · 5: las clases de hoy (sin clases en el gimnasio, la base dice que no: vale null) y la mejor racha viva.
      lectura<ClaseBase[] | null>("clases_del_dia", { p_sede_id: yo.sedes?.[0]?.sede_id ?? s.socio_id, p_dia: diaDe(new Date()), p_socio_id: s.socio_id }, true),
      lectura<number | null>("mejor_racha_gimnasio", ps, true),
    );
    const qr = qr0 ?? null, qrPared = qrPared0 ?? false, novedades = novedades0 ?? [];
    // VD-48: "Me voy" solo si el gimnasio registra la salida (si la pregunta falla, no se muestra).
    const registraSalida = qrPared ? (salida0 ?? "no") !== "no" : false;
    const q = yo.socios.length > 1 ? `?socio=${s.socio_id}` : "";
    const hhmm = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
    // Las que todavía no empezaron y las que ya tiene anotadas, hasta tres (el resto está en "Ver semana").
    const clases: ClaseDeHoy[] | null = conClases ? (clases0 ?? []).filter((c) => !c.cancelada && (c.mi_reserva || new Date(c.inicio) > new Date())).slice(0, 3)
      .map((c) => ({ clase_id: c.clase_id, actividad: c.actividad, emoji: c.emoji, hora: hhmm(c.inicio), cupo: c.cupo, confirmadas: c.confirmadas, mia: c.mi_reserva, posicion: c.mi_posicion })) : null;
    const hasta = v.puede && v.vence_en ? new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "numeric", month: "long" }).format(new Date(new Date(v.vence_en).getTime() - 1)) : null;
    const detalle = v.puede && !debePagar && hasta ? `hasta el ${hasta} · podés entrar` : `${v.texto ?? ""}${hasta && v.puede && v.vence_en ? ` · cubierto hasta el ${fechaCorta(new Date(new Date(v.vence_en).getTime() - 1), zona)}` : ""}`;
    const qrTitulo = qr ? "Mostrar mi QR para entrar" : qrPared ? "Entrar con el QR de la puerta" : dni ? "Ver mi DNI para entrar" : null;
    const cabecera = `${landing?.marca.nombre ?? ""} · ${new Intl.DateTimeFormat("es-AR", { timeZone: zona, weekday: "long", day: "numeric", month: "numeric" }).format(new Date()).replace(",", "")}`;
    const saldo = saldoPendiente(v.avisos);
    return (
      <div className="space-y-3">
        {progreso?.bienvenida_pendiente && <Bienvenida socioId={s.socio_id} nombre={s.nombre} qr={!!qr || qrPared} clases={(yo.modo_clases ?? "ninguno") as "reserva" | "sin_reserva" | "ninguno"} pagos={!!yo.transferencia || !!online?.disponible} />}

        {documentos.reglamento_nuevo && <ReglamentoNuevo socioId={s.socio_id} version={documentos.reglamento_nuevo.version} texto={documentos.reglamento_nuevo.texto} />}
        {avisoClave && <AvisoClave socioId={s.socio_id} aviso={avisoClave} zona={zona} />}
        <AvisosInicio avisos={misAvisos} />

        {faltaPagar && (
          <section id="paga-tu-plan" className="tarjeta p-6 space-y-3 border-2 scroll-mt-4" style={{ borderColor: "var(--acento)" }} data-paga-tu-plan>
            <p className="titulo text-2xl"><Icono nombre="tarjeta" /> Para {v.motivo === "sin_plan" || v.motivo === "sin_pago" ? "empezar a entrar" : "volver a entrar"}, pagá tu plan</p>
            {yo.plan && <p className="text-xl" data-plan-a-pagar>{yo.plan.nombre}<PreciosPlan efectivo={yo.plan.precio_efectivo} transferencia={yo.plan.precio_transferencia} /></p>}
            <p className="text-lg" data-pagar-en-recepcion><Icono nombre="persona" /> <strong>Pagá en la recepción:</strong> decí tu DNI{dni ? <> (<span className="numero">{formatearDni(dni)}</span>)</> : ""} y te cobran.</p>
            <BloquePago gimnasioId={g.id} socioId={s.socio_id} yo={yo} online={online} debePagar />
          </section>
        )}

        <AppInicioD2 cabecera={cabecera} nombre={s.nombre} sinLeer={campana ? campana.sin_leer : null} color={v.color} titulo={!v.puede ? "No podés entrar" : debePagar ? "Por vencer" : "Al día"}
          detalle={detalle} planNombre={yo.plan?.nombre ?? null} semanas={progreso?.semanas_seguidas ?? null} qrTitulo={qrTitulo} qrAbierto={!v.puede}
          acciones={{ pagar: true, congelar: v.puede, amigo: (!!referido || !!invitados) && !faltaPagar }} q={q} socioId={s.socio_id} botones={faltaPagar ? "sin-pagar" : "pagando"}
          clases={clases} reserva={yo.modo_clases === "reserva"} rutina={rutinaDeHoy(rutina)} mes={progreso ? { veces: progreso.entradas_mes, mejor: mejor ?? null } : null}>
          <div id="mi-qr" className="space-y-4 scroll-mt-4" data-bloque-qr>
            {qrPared && <EscanearEntrada gimnasioId={g.id} socioId={s.socio_id} principal={!debePagar} conSalida={registraSalida} />}
            {qr && (v.puede
              ? <MiQR gimnasioId={g.id} socioId={s.socio_id} inicial={qr} respaldo={dni ? formatearDni(dni) : null} />
              : <QrBloqueado socioId={s.socio_id} titulo={faltaPagar ? "Tu QR se activa cuando pagues" : "Tu QR está bloqueado"}
                  detalle={faltaPagar ? "Apenas pagues se prende solo: no hace falta recargar." : (v.texto ?? "Hoy no podés entrar.")} />)}
            {!qr && !qrPared && dni && <div data-tu-dni-inicio><p className="font-semibold">Tu DNI para entrar</p><p className="numero text-5xl mt-1">{formatearDni(dni)}</p></div>}
          </div>
        </AppInicioD2>

        {/* Lo que solo aparece cuando hay algo para atender. */}
        {saldo && <p className="mensaje mensaje-aviso" data-saldo-pendiente><Icono nombre="plata" /> Saldo pendiente {saldo}: se paga en la recepción.</p>}
        {novedades.map((n) => <p key={n.id} className="mensaje mensaje-info" data-novedad-app><Icono nombre="campana" /> {n.texto}</p>)}
        {progreso?.entro_hoy && <Entraste momento={progreso.entro_hoy} zona={zona} delMes={progreso.entradas_mes} racha={progreso.semanas_seguidas} hito={progreso.hito} />}
        <AvisosDelDia zona={zona} ofertas={ofertas} avisos={avisosDelDia} />
        {agenda && agenda.cierres.length > 0 && (
          <section className="space-y-2" aria-label="Días cerrados" data-agenda-app>{agenda.cierres.slice(0, 3).map((c) => (
            <p key={`${c.desde}-${c.sede ?? ""}`} className="mensaje mensaje-aviso" data-cierre><Icono nombre="prohibido" /> Cerrado {textoCierre(c)}{c.sede ? ` (${c.sede})` : ""}: {c.motivo}</p>
          ))}</section>
        )}
        {encuesta.pendiente && <Encuesta socioId={s.socio_id} />}
        {paraOpinar && <OpinionClase socioId={s.socio_id} clase={paraOpinar} />}
        {documentos.pendientes.length > 0 && (
          <section className="space-y-3" data-para-firmar={documentos.pendientes.length}>
            <p className="titulo text-2xl"><Icono nombre="lapiz" /> Para firmar</p>
            {documentos.pendientes.map((d) => <Firmar key={d.documento_id} socioId={s.socio_id} doc={d} />)}
          </section>
        )}
        {!v.puede && !yo.transferencia && <p className="mensaje mensaje-info"><Icono nombre="mensaje" /> Para ponerte al día, pagá en el mostrador.</p>}
      </div>
    );
  });
}
