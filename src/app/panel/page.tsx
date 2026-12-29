import { llavePrendida } from "@/lib/panel/llaves";
import { NovedadesGymOS, type NovedadGymOS } from "@/components/panel/NovedadesGymOS";
import { BotonEntrada } from "@/components/panel/BotonEntrada";
import { BotonFichar } from "@/components/panel/BotonFichar";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import Link from "@/components/Enlace";
import { Suspense } from "react";
import { GrillaAccesos } from "@/components/panel/GrillaAccesos";
import { PrimerosPasos, type PrimerosPasosDatos } from "@/components/panel/PrimerosPasos";
import { DatosEjemploInicio } from "@/components/panel/DatosEjemploInicio";
import { SeguridadDueno, type Seguridad } from "@/components/panel/SeguridadDueno";
import { fechaLarga, saludo } from "@/lib/formato";
import { NumerosInicio, type NumeroInicio } from "@/components/panel/NumerosInicio";
import { ElegirNumeros } from "@/components/panel/ElegirNumeros";
import { accesosDisponibles, accesosElegidos, rutaDisponible } from "@/lib/panel/secciones";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, fijo, lectura, rpcLote, type PanelGimnasio } from "@/lib/panel/servidor";
import { OpinionesBajas, type OpinionBaja } from "./OpinionesBajas";
import { FilaVenta } from "@/components/panel/Venta";
import { AlertasCaja, type AlertaCaja } from "@/components/panel/AlertasCaja";
import type { Venta } from "./ventas-acciones";
import { FilaTarea, type Tarea } from "./tareas/Tareas";
import { UltimasEntradas, type EntradaVivo } from "@/components/panel/UltimasEntradas";
import { FueraDeServicio, type MaquinaFuera } from "@/components/panel/FueraDeServicio";
import { LockersVencen, type LockerVence } from "@/components/panel/LockersVencen";
import { Icono } from "@/components/ui/Icono";
import { conSemaforo } from "@/lib/semaforo";
import { EntradaInicio } from "@/components/panel/EntradaInicio";
import { ResultadoPuerta, type ColorPuerta } from "@/components/ResultadoPuerta";
import { BotonCobrar } from "@/components/panel/cobrar/BotonCobrar";
import { Hace } from "@/components/ui/Hace";
import { venceDe } from "@/lib/puerta";
import { headers } from "next/headers";
import { PlataEnJuego, VolvieronMes, type PlataEnJuegoDatos } from "@/components/panel/organizacion/PlataEnJuego";
import { faltasDePagina, type FaltaPagina } from "@/lib/panel/faltas-pagina";
import { traerAgenda, traerLanding } from "@/lib/landing";
import { CabezaD2, TopeD2 } from "./InicioD2";
import { HojaD2 } from "@/components/d2/HojaD2";

// VD-12b: lo que hay para hacer hoy, calculado por la base (nada se guarda).
type ParaHacer = { clave: string; emoji: string; texto: string; cantidad: number; href: string };

type Ahora = { tipo: string; emoji: string; titulo: string; detalle?: string; hora?: string; href?: string; tono?: string };
type Inicio = { hoy: string; numeros: NumeroInicio[]; ahora: Ahora[] };
type MiFichaje = { usa: boolean; nombre: string; puede: boolean; en_turno: boolean; entrada_en: string | null; sin_salida_desde: string | null };
/** Cierre para vender (25/11): los hechos de la línea chica de cada número (inicio_semaforo). */
type ExtraSemaforo = { adentro: number; adentro_exacto: boolean; caja_desde: string | null; dias_ausencia: number };
type NumerosElegidos = { numeros: NumeroInicio[]; elegidos: string[]; disponibles: { clave: string; emoji: string; etiqueta: string }[] };

// Las rutas que devuelve la base son relativas al panel.
const enPanel = (href?: string) => (href ? `/panel${href}` : undefined);

type Cumple = { socio_id: string; nombre: string; telefono: string | null; cumple: number; mensaje: string };
type InvitadoHoy = { id: string; nombre: string; socio: string; entro_en: string | null };
type Dejado = { ingreso_id: string; momento: string; socio_id: string; socio: string; por: string | null; motivo: string; porque_no: string; promete_el?: string | null; autorizo?: string | null };
type PedidoPausa = { id: string; socio_id: string; nombre: string; desde: string; vuelve: string; categoria: string };
type PedidoBaja = { pedido_id: string; socio_id: string; nombre: string; motivo: string; nota: string | null; pedido_en: string; codigo?: string; tarde?: boolean };
const MOTIVO_BAJA: Record<string, string> = { precio: "el precio", horario: "los horarios", mudanza: "se muda", otro_gimnasio: "otro gimnasio", sin_tiempo: "no tiene tiempo", insatisfecho: "no le gustó", otro: "otra cosa" };
const iniciales = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("");
const diaCorto = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

// VD-47: primero la estructura (saludo y accesos, que salen del contexto), después los números y las
// listas, que llegan en streaming con su esqueleto.
export default async function Inicio() {
  return intentar(async () => {
    const panel = await contextoPanel();
    const { rol } = panel.yo;
    const { elegidos, perdidos } = accesosElegidos(rol, panel.secciones_apagadas, panel.yo.accesos);
    const zona = panel.gimnasio.zona_horaria;
    // Diseño 2 (16/12, llave diseno_2): el Inicio del molde (inicio-nuevo.png). Los mismos datos que el de siempre; el profe sigue con el suyo.
    if (rol !== "profe") {
      return (
        <div className="d2-inicio" data-d2-pagina data-inicio-d2>
          <CabezaD2 panel={panel} />
          <Suspense fallback={<EsqueletoBloques />}>
            <BloquesInicio panel={panel} d2 />
          </Suspense>
        </div>
      );
    }
    // Pista Semáforo (inicio-panel.png / inicio-celular.png): las mismas piezas y los mismos datos, en otro orden y otra forma.
    if (await conSemaforo()) {
      return (
        <div className="inicio-semaforo" data-inicio-semaforo>
          <header className="inicio-semaforo-cabeza">
            <div className="min-w-0">
              <p className="texto-suave inicio-semaforo-fecha first-letter:uppercase">{fechaLarga(new Date(), zona)} · {panel.gimnasio.nombre}</p>
              <h1 className="titular inicio-semaforo-saludo">{saludo(new Date(), zona)}, {panel.yo.nombre} <Icono nombre="salir" /></h1>
            </div>
            {/* inicio-panel.png: la ayuda redonda y la píldora de la cuenta (Salir adentro, lejos del nombre). La campana sigue flotando a la derecha. */}
            <div className="inicio-semaforo-cuenta" data-cuenta-semaforo>
              <Link href="/panel/ayuda" className="inicio-semaforo-ayuda" aria-label="Ayuda" data-ayuda-redonda>?</Link>
              <details className="inicio-semaforo-pildora">
                <summary aria-label={`Tu cuenta: ${panel.yo.nombre}`}><span className="inicio-semaforo-iniciales" aria-hidden>{iniciales(panel.yo.nombre)}</span> {panel.yo.nombre.split(" ")[0]}</summary>
                <div className="inicio-semaforo-menu tarjeta">
                  <Link href="/panel/cuenta" className="boton boton-suave"><Icono nombre="persona" /> Mi cuenta</Link>
                  <form action="/salir" method="post"><button type="submit" className="boton boton-suave w-full" data-salir-cuenta><Icono nombre="puerta" /> Cerrar sesión</button></form>
                </div>
              </details>
            </div>
          </header>
          <Suspense fallback={<EsqueletoBloques />}>
            <BloquesInicio panel={panel} semaforo />
          </Suspense>
        </div>
      );
    }
    return (
      <div className="space-y-10 sm:space-y-12">
        <header>
          <h1 className="titular text-[28px] pr-14">{saludo(new Date(), zona)}, {panel.yo.nombre} <Icono nombre="salir" /></h1>
          <p className="texto-suave text-lg mt-3 first-letter:uppercase">{fechaLarga(new Date(), zona)} · {panel.gimnasio.nombre}</p>
        </header>

        {rol !== "profe" && rutaDisponible("/panel/entrada", rol, panel.secciones_apagadas) && (
          <BotonEntrada barra={rol === "recepcion"} className="flex items-center justify-center gap-3 rounded-[var(--radio)] min-h-24 px-6 py-5 bg-[var(--acento)] text-[var(--sobre-acento)] font-bold text-3xl sm:text-4xl active:scale-[0.99] transition" />
        )}
        {/* F1.3: Cobrar, Alta y Pase diario a un toque, para todo el mostrador (recepción, encargado y dueño). Cada botón aparece solo si esa
            pantalla está disponible para este rol y este gimnasio (nunca un botón que lleva a "no tenés permiso"). El Pase diario es una venta:
            va a Vender y solo se ofrece si el gimnasio cobra pases. */}
        {rol !== "profe" && (() => {
          const puedeCobrar = rutaDisponible("/panel/vender", rol, panel.secciones_apagadas);
          const puedeAlta = rutaDisponible("/panel/socios/nuevo", rol, panel.secciones_apagadas);
          if (!puedeCobrar && !puedeAlta) return null;
          return (
            <nav className="flex flex-wrap gap-2 -mt-6 sm:-mt-8" aria-label="Acciones del mostrador" data-acciones-mostrador>
              {puedeCobrar && <Link href="/panel/vender" className="boton boton-principal" data-accion-rapida="cobrar"><Icono nombre="plata" /> Cobrar</Link>}
              {puedeAlta && <Link href="/panel/socios/nuevo" className="boton" data-accion-rapida="alta"><Icono nombre="mas" /> Alta</Link>}
              {puedeCobrar && panel.cobra.pase && <Link href="/panel/vender" className="boton" data-accion-rapida="pase"><Icono nombre="ticket" /> Pase diario</Link>}
            </nav>
          );
        })()}

        <GrillaAccesos elegidos={elegidos} disponibles={accesosDisponibles(rol, panel.secciones_apagadas)} perdidos={perdidos} />

        <Suspense fallback={<EsqueletoBloques />}>
          <BloquesInicio panel={panel} />
        </Suspense>
      </div>
    );
  });
}

function EsqueletoBloques() {
  const bloque = "rounded-[var(--radio)] bg-[var(--tarjeta)] animate-pulse";
  return (
    <div className="space-y-10 sm:space-y-12 min-h-dvh" aria-busy="true" aria-label="Cargando">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${bloque} h-20`} />)}
      </div>
      <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className={`${bloque} h-[68px]`} />)}</div>
    </div>
  );
}

async function BloquesInicio({ panel, semaforo = false, d2 = false }: { panel: PanelGimnasio; semaforo?: boolean; d2?: boolean }) {
  return intentar(async () => {
    const { rol } = panel.yo;
    const zona = panel.gimnasio.zona_horaria;
    // E8: las ~20 lecturas del Inicio en UN viaje a la base (lote_lecturas); lo que el rol no ve ni se pide.
    const g = { p_gimnasio_id: panel.gimnasio.id };
    // Pase 2.0 · organización (26/11): con la llave, "Plata en juego hoy" y "Volvieron este mes", en el mismo viaje (la llave viene con la dirección).
    const organizacion = (await headers()).get("x-gimnasio-organizacion") === "si" && rol !== "profe";
    // 29/11 (con la llave): al dueño, lo que le falta a su página (dirección, horario, WhatsApp). Página y agenda salen del caché, en paralelo.
    const hostPagina = rol === "dueno" && organizacion ? (await headers()).get("x-gimnasio-host") : null;
    const faltasP = hostPagina
      ? Promise.all([traerLanding(hostPagina).catch(() => null), traerAgenda(hostPagina).catch(() => null)]).then(([l, a]) => faltasDePagina(l, a))
      : Promise.resolve([] as FaltaPagina[]);
    const [llaveCantina, llaveClases, llaveInteresados] = await Promise.all([llavePrendida("cantina_2"), llavePrendida("clases_2"), llavePrendida("interesados_2")]);
    const [datos, numerosElegidos, pasos, cumples, pedidosPausa, dejados, invitados, anular, stock, productos, alertasCaja, olvidadas, pedidosBaja, novedadesGymOSTodas, tareas, paraHacer, entradasVivo, fichaje, maquinasFuera, lockersVencen, datosEjemplo, seguridad, extraSemaforo, plataEnJuego, volvieron, opinionesBajas, vencenCantina, porAvisar, sinSeg] = await rpcLote(
      lectura<Inicio>("panel_inicio", g),
      // VD-12: los 4 números elegidos, en un solo viaje (el profe conserva los suyos de panel_inicio).
      rol !== "profe" ? lectura<NumerosElegidos>("numeros_inicio", g) : fijo<NumerosElegidos | null>(null),
      // Solo el dueño arma el gimnasio: los demás roles no ven (ni piden) los primeros pasos.
      rol === "dueno" ? lectura<PrimerosPasosDatos>("primeros_pasos", g) : fijo<PrimerosPasosDatos | null>(null),
      rol === "profe" ? fijo<Cumple[]>([]) : lectura<Cumple[]>("cumplen_hoy", g),
      // Las pausas que pidió la recepción esperan al dueño o al encargado.
      rol === "dueno" || rol === "encargado" ? lectura<PedidoPausa[]>("pedidos_pausa_pendientes", g) : fijo<PedidoPausa[]>([]),
      // D1: cada "dejar pasar" de hoy, a la vista del dueño y del encargado.
      rol === "dueno" || rol === "encargado" ? lectura<Dejado[]>("dejados_pasar", g) : fijo<Dejado[]>([]),
      // INV-1: los invitados de hoy, en el resumen del dueño.
      rol === "dueno" || rol === "encargado" ? lectura<InvitadoHoy[]>("invitados_de_hoy", g) : fijo<InvitadoHoy[]>([]),
      // VEN-6: ventas que la recepción pidió anular.
      rol === "dueno" || rol === "encargado" ? lectura<Venta[]>("pedidos_anulacion_pendientes", g) : fijo<Venta[]>([]),
      // VEN-4: productos que llegaron a su mínimo.
      rol === "dueno" || rol === "encargado" ? lectura<Record<string, { stock: number; minimo: number | null }>>("stock_productos", g) : fijo<Record<string, { stock: number; minimo: number | null }>>({}),
      rol === "dueno" || rol === "encargado" ? lectura<{ producto_id: string; nombre: string; activo: boolean }[]>("productos_gimnasio", g) : fijo<{ producto_id: string; nombre: string; activo: boolean }[]>([]),
      // CAJ-4: lo que pasó con la plata (de otros), si hay Caja.
      (rol === "dueno" || rol === "encargado") && !panel.secciones_apagadas.includes("caja") ? lectura<AlertaCaja[]>("alertas_caja", { ...g, p_dias: 7 }) : fijo<AlertaCaja[]>([]),
      // CAJ-5: cajas que quedaron abiertas (al dueño y al encargado todas; a la recepción las suyas).
      rol !== "profe" && !panel.secciones_apagadas.includes("caja") ? lectura<{ turno_id: string; caja: string; abierto_en: string; abierto_por: string; mia: boolean }[]>("cajas_olvidadas", g) : fijo<{ turno_id: string; caja: string; abierto_en: string; abierto_por: string; mia: boolean }[]>([]),
      // AUD-14: los que pidieron la baja desde la app (APP-8).
      rol !== "profe" ? lectura<PedidoBaja[]>("pedidos_baja_pendientes", g) : fijo<PedidoBaja[]>([]),
      // ADM-6: lo que cuenta BRIK a los dueños (si falla, no se muestra y nada se rompe).
      rol === "dueno" ? lectura<NovedadGymOS[] | null>("novedades_dueno", g, true) : fijo<NovedadGymOS[] | null>([]),
      // COM-4: las tareas de hoy y las atrasadas de quien mira.
      lectura<{ hoy: string; tareas: Tarea[] }>("tareas_panel", g),
      // VD-12b: Para hacer hoy y las últimas entradas (el profe no las ve: su Inicio es el de sus clases).
      rol !== "profe" ? lectura<ParaHacer[]>("para_hacer_hoy", g) : fijo<ParaHacer[]>([]),
      rol !== "profe" ? lectura<EntradaVivo[]>("ultimas_entradas", { ...g, p_limite: 8 }) : fijo<EntradaVivo[]>([]),
      // VD-53: el botón de fichar, solo si el gimnasio usa fichaje y esta persona ficha.
      rutaDisponible("/panel/fichar", rol, panel.secciones_apagadas) ? lectura<MiFichaje>("mi_fichaje", g) : fijo<MiFichaje | null>(null),
      // VD-54: las máquinas fuera de servicio hoy (dueño, encargado y recepción; la base devuelve vacío con la sección apagada).
      rol !== "profe" && !panel.secciones_apagadas.includes("maquinas") ? lectura<MaquinaFuera[]>("maquinas_fuera_de_servicio", g) : fijo<MaquinaFuera[]>([]),
      // VD-55: lockers que vencen esta semana (la base devuelve vacío con la sección apagada).
      rol !== "profe" && !panel.secciones_apagadas.includes("lockers") ? lectura<LockerVence[]>("lockers_vencen_semana", g) : fijo<LockerVence[]>([]),
      // Cacería (18/11): los socios de ejemplo y la seguridad del dueño venían en dos viajes aparte; ahora en el mismo lote (si fallan, la tarjeta lo dice).
      rol === "dueno" ? lectura<{ cargados: number } | null>("datos_ejemplo", g, true) : fijo<{ cargados: number } | null>(null),
      rol === "dueno" ? lectura<Seguridad | null>("seguridad_dueno", g, true) : fijo<Seguridad | null>(null),
      // Cierre para vender (25/11): la línea chica de cada número, en el mismo viaje (si falla, los números se ven sin ella).
      (semaforo || d2) && rol !== "profe" ? lectura<ExtraSemaforo | null>("inicio_semaforo", g, true) : fijo<ExtraSemaforo | null>(null),
      organizacion ? lectura<PlataEnJuegoDatos | null>("plata_en_juego", g, true) : fijo<PlataEnJuegoDatos | null>(null),
      organizacion ? lectura<{ cantidad: number } | null>("volvieron_mes", g, true) : fijo<{ cantidad: number } | null>(null),
      // Ítem 20: las opiniones de 1 a 3 sin hablar (con la llave opinion_clase apagada la base da vacío; si falla, no se muestra).
      rol !== "profe" ? lectura<OpinionBaja[] | null>("opiniones_bajas", g, true) : fijo<OpinionBaja[] | null>(null),
      // Lo que lleva a una pantalla apagada (o que el rol no ve) no se muestra: no hay a dónde ir. Todo en el mismo viaje.
      (rol === "dueno" || rol === "encargado") && llaveCantina ? lectura<{ producto_id: string; nombre: string; vencido: boolean }[] | null>("productos_vencen_semana", g, true) : fijo<{ producto_id: string; nombre: string; vencido: boolean }[] | null>(null),
      ["dueno", "encargado", "recepcion"].includes(rol) && llaveClases ? lectura<{ clase_id: string; anotados: number }[] | null>("clases_por_avisar", g, true) : fijo<{ clase_id: string; anotados: number }[] | null>(null),
      ["dueno", "encargado", "recepcion"].includes(rol) && llaveInteresados ? lectura<{ prospecto_id: string; motivo: string }[] | null>("interesados_sin_seguimiento", g, true) : fijo<{ prospecto_id: string; motivo: string }[] | null>(null),
    );
    const faltas = await faltasP;
    const plata = <>{faltas.length > 0 && <PaginaIncompleta faltas={faltas} />}<PlataEnJuego datos={plataEnJuego} /></>;
    const volvieronEsteMes = organizacion ? <VolvieronMes cantidad={volvieron?.cantidad ?? null} /> : null;
    const novedadesGymOS = novedadesGymOSTodas ?? [];
    const conAvisos = porAvisar && porAvisar.length > 0
      ? [...paraHacer, { clave: "avisar_anotados", emoji: "campana", texto: `${porAvisar.reduce((a, x) => a + x.anotados, 0)} anotados de clases canceladas o movidas esperan tu aviso`, cantidad: porAvisar.length, href: "/clases/por-avisar" }]
      : paraHacer;
    const conSeg = sinSeg && sinSeg.length > 0
      ? [...conAvisos, { clave: "interesados_sin_seguimiento", emoji: "mensaje", texto: `${sinSeg.filter((x) => x.motivo === "no_vino").length} interesados no vinieron y ${sinSeg.filter((x) => x.motivo === "no_volvio").length} no volvieron: escribirles`, cantidad: sinSeg.length, href: "/prospectos" }]
      : conAvisos;
    const paraHacerTodo = vencenCantina && vencenCantina.length > 0
      ? [...conSeg, { clave: "vencen_cantina", emoji: "alerta", texto: `${vencenCantina.length} ${vencenCantina.length === 1 ? "producto de la cantina vence" : "productos de la cantina vencen"} en 7 días o menos`, cantidad: vencenCantina.length, href: "/cantina?pestana=combos" }]
      : conSeg;
    const hacerHoy = paraHacerTodo.filter((x) => rutaDisponible(`/panel${x.href}`, rol, panel.secciones_apagadas));
    const verEntradas = rol !== "profe" && rutaDisponible("/panel/entrada", rol, panel.secciones_apagadas);
    const reponer = productos.filter((p) => p.activo && stock[p.producto_id] && (stock[p.producto_id].stock <= 0
      || (stock[p.producto_id].minimo != null && stock[p.producto_id].stock <= stock[p.producto_id].minimo!)));
    // Lo que lleva a una pantalla apagada (o que el rol no ve) no se muestra: no hay a dónde ir.
    // VD-12e: lo que ya figura en "Para hacer hoy" no se repite en "Ahora y lo que sigue".
    const yaEnHacer = new Set(hacerHoy.map((x) => x.clave));
    const repetido = (a: Ahora) =>
      (a.tipo === "transferencias" && yaEnHacer.has("transferencias")) ||
      (a.tipo === "vencen" && yaEnHacer.has("vencen_hoy"));
    const ahora = datos.ahora.filter((a) => (!a.href || rutaDisponible(`/panel${a.href}`, rol, panel.secciones_apagadas)) && !repetido(a));

    const numerosDeHoy = (
          <section aria-label="Números de hoy" {...(rol === "recepcion" ? { "data-franja-mostrador": "", className: "lg:sticky lg:top-0 z-20 bg-[var(--fondo)] py-2 -mx-1 px-1" } : {})}>
            {plata}
            <NumerosInicio numeros={numerosElegidos?.numeros ?? datos.numeros} apagadas={panel.secciones_apagadas} />
            {volvieronEsteMes && <div className="mt-3 max-w-xs">{volvieronEsteMes}</div>}
            {rol === "dueno" && numerosElegidos && <ElegirNumeros disponibles={numerosElegidos.disponibles} elegidos={numerosElegidos.elegidos} />}
            {/* AVI-6: el detalle del día (quién cobró, caja, altas y bajas) y la semana. */}
            {(rol === "dueno" || rol === "encargado") && (
              <p className="mt-6"><Link href="/panel/resumen" className="texto-suave underline inline-flex items-center min-h-11"><Icono nombre="grafico" /> Resumen de hoy: quién cobró, la caja, altas y bajas</Link></p>
            )}
          </section>
    );

    // La cola del Inicio (tareas, dejados pasar, invitados, cajas, reponer, anulaciones, bajas, pausas, cumples): la misma en las dos formas.
    const resto = (
      <>
          {(() => {
            const mias = tareas.tareas.filter((t) => t.mia && !t.hecha_en && t.dia <= tareas.hoy);
            return mias.length > 0 && (
              <section aria-labelledby="tareas-hoy" data-tareas-inicio={mias.length}>
                <h2 id="tareas-hoy" className="titulo text-3xl mb-1"><Icono nombre="chincheta" /> Tus tareas de hoy</h2>
                <p className="texto-suave mb-4">Las de hoy y las que quedaron atrasadas. <LinkPanel href="/panel/tareas" siNoEsta="texto" className="underline">Ver todas</LinkPanel></p>
                <ul className="space-y-2">{mias.map((t) => <FilaTarea key={t.id} t={t} hoy={tareas.hoy} />)}</ul>
              </section>
            );
          })()}

          {dejados.length > 0 && (
            <section aria-labelledby="dejados" data-dejados-pasar={dejados.length}>
              <h2 id="dejados" className="titulo text-3xl mb-1"><Icono nombre="puerta" /> Dejados pasar hoy</h2>
              <p className="texto-suave mb-4">Entraron sin poder: quién los dejó y por qué. <LinkPanel href="/panel/entrada/control" siNoEsta="texto" className="underline">Ver la semana</LinkPanel></p>
              <ul className="space-y-2">
                {dejados.map((x) => (
                  <li key={x.ingreso_id}>
                    <LinkPanel href={`/panel/socios/${x.socio_id}`} siNoEsta="texto" className="tarjeta fila flex items-center gap-3 px-4 py-3 min-h-[68px]">
                      <span className="numero text-lg texto-suave w-12 flex-none">{new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(x.momento))}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block py-2.5 font-semibold text-lg truncate">{x.socio}</span>
                        <span className="block texto-suave truncate">{x.por ?? "El equipo"}{x.autorizo && x.autorizo !== x.por ? ` (autorizó ${x.autorizo})` : ""}: “{x.motivo}” · {x.porque_no}{x.promete_el ? ` · promete pagar el ${x.promete_el.split("-").reverse().slice(0, 2).join("/")}` : ""}</span>
                      </span>
                    </LinkPanel>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {invitados.length > 0 && (
            <section aria-labelledby="invitados-hoy" data-invitados-hoy={invitados.length}>
              <h2 id="invitados-hoy" className="titulo text-3xl mb-4"><Icono nombre="usuarios" /> Invitados hoy</h2>
              <ul className="space-y-1">
                {invitados.map((i) => <li key={i.id} className="texto-suave">{i.entro_en ? <Icono nombre="ok" /> : null} <span className="text-[var(--texto)] font-semibold">{i.nombre}</span>, invitado por {i.socio}</li>)}
              </ul>
            </section>
          )}

          {olvidadas.length > 0 && (
            <section aria-labelledby="cajas-olvidadas" data-cajas-olvidadas={olvidadas.length}>
              <h2 id="cajas-olvidadas" className="titulo text-3xl mb-4"><Icono nombre="reloj" /> Caja abierta</h2>
              <ul className="space-y-2">
                {olvidadas.map((o) => (
                  <li key={o.turno_id}>
                    <LinkPanel href="/panel/caja" siNoEsta="texto" className="tarjeta fila flex items-center gap-3 px-4 py-3 min-h-[68px]">
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-lg">{o.caja} quedó abierta</span>
                        <span className="block texto-suave">Desde el {new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(o.abierto_en))}{o.mia ? " · la abriste vos" : ` · la abrió ${o.abierto_por}`}</span>
                      </span>
                      <span className="texto-suave">Cerrarla</span>
                    </LinkPanel>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {alertasCaja.length > 0 && <AlertasCaja alertas={alertasCaja} zona={zona} />}

          {reponer.length > 0 && rutaDisponible("/panel/planes", rol, panel.secciones_apagadas) && (
            <section aria-labelledby="reponer" data-reponer={reponer.length}>
              <h2 id="reponer" className="titulo text-3xl mb-4"><Icono nombre="caja" /> Por reponer</h2>
              <ul className="flex flex-wrap gap-2">
                {reponer.map((p) => (
                  <li key={p.producto_id}>
                    <LinkPanel href="/panel/planes" siNoEsta="texto" className="pildora pildora-amarillo !text-base !px-4 !py-2">{p.nombre}: {stock[p.producto_id].stock <= 0 ? "sin stock" : `quedan ${stock[p.producto_id].stock}`}</LinkPanel>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {anular.length > 0 && (
            <section aria-labelledby="pedidos-anulacion" data-pedidos-anulacion={anular.length}>
              <h2 id="pedidos-anulacion" className="titulo text-3xl mb-4"><Icono nombre="deshacer" /> Ventas para anular</h2>
              <ul className="space-y-2">{anular.map((v) => <FilaVenta key={v.venta_id} v={v} zona={zona} conSocio />)}</ul>
            </section>
          )}

          {pedidosBaja.length > 0 && (
            <section aria-labelledby="pedidos-baja" data-pedidos-baja-inicio={pedidosBaja.length}>
              <h2 id="pedidos-baja" className="titulo text-3xl mb-1"><Icono nombre="salir" /> Pidieron la baja</h2>
              <p className="texto-suave mb-4">Desde la app. Hablales antes: a veces una pausa o un cambio de plan alcanza.</p>
              <ul className="space-y-2">
                {pedidosBaja.map((x) => (
                  <li key={x.pedido_id}>
                    <LinkPanel href={`/panel/socios/${x.socio_id}`} siNoEsta="texto" className="tarjeta fila flex items-center gap-3 px-4 py-3 min-h-[68px]">
                      <span className="min-w-0 flex-1">
                        <span className="block py-2.5 font-semibold text-lg truncate">{x.nombre}</span>
                        <span className="block texto-suave truncate">Por {MOTIVO_BAJA[x.motivo] ?? x.motivo}{x.nota ? `: “${x.nota}”` : ""}{x.codigo ? ` · ${x.codigo}` : ""}</span>
                        {x.tarde && <span className="block font-semibold text-sm" data-baja-tarde><Icono nombre="reloj-arena" /> Hace más de 24 h que espera respuesta</span>}
                      </span>
                      <span className="texto-suave">Resolver</span>
                    </LinkPanel>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pedidosPausa.length > 0 && (
            <section aria-labelledby="pedidos-pausa" data-pedidos-pausa={pedidosPausa.length}>
              <h2 id="pedidos-pausa" className="titulo text-3xl mb-4"><Icono nombre="pausa" /> Pausas para aprobar</h2>
              <ul className="space-y-2">
                {pedidosPausa.map((x) => (
                  <li key={x.id}>
                    <LinkPanel href={`/panel/socios/${x.socio_id}`} siNoEsta="texto" className="tarjeta fila flex items-center gap-3 px-4 py-3 min-h-[68px]">
                      <span className="min-w-0 flex-1">
                        <span className="block py-2.5 font-semibold text-lg truncate">{x.nombre}</span>
                        <span className="block texto-suave">Del {diaCorto(x.desde)}, vuelve el {diaCorto(x.vuelve)} · {x.categoria}</span>
                      </span>
                      <span className="texto-suave">Revisar</span>
                    </LinkPanel>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {cumples.length > 0 && (
            <section aria-labelledby="cumples" data-cumplen-hoy={cumples.length}>
              <h2 id="cumples" className="titulo text-3xl mb-4"><Icono nombre="calendario" /> Cumplen hoy</h2>
              <ul className="space-y-2">
                {cumples.map((c) => {
                  const wa = linkWhatsappSocio(c.telefono, c.mensaje);
                  return (
                    <li key={c.socio_id} className="tarjeta flex flex-wrap items-center gap-3 px-4 py-3 min-h-[68px]">
                      <span className="text-2xl" aria-hidden><Icono nombre="estrella" /></span>
                      <span className="min-w-0 flex-1">
                        <LinkPanel href={`/panel/socios/${c.socio_id}`} siNoEsta="texto" className="block py-2.5 font-semibold text-lg truncate">{c.nombre}</LinkPanel>
                        <span className="block texto-suave">Cumple {c.cumple} años</span>
                      </span>
                      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="boton"><Icono nombre="mensaje" /> Saludar</a>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
      </>
    );

    if (semaforo || d2) {
      const { elegidos, perdidos } = accesosElegidos(rol, panel.secciones_apagadas, panel.yo.accesos);
      const verEntrada = rol !== "profe" && rutaDisponible("/panel/entrada", rol, panel.secciones_apagadas);
      const puedeCobrar = rol !== "profe" && rutaDisponible("/panel/vender", rol, panel.secciones_apagadas);
      const puedeAlta = rol !== "profe" && rutaDisponible("/panel/socios/nuevo", rol, panel.secciones_apagadas);
      const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
      const ultima = entradasVivo[0];
      const fuera = maquinasFuera.length ? maquinasFuera.map((m) => m.nombre).join(", ") : null;
      // La línea chica de abajo de cada número (inicio-panel.png): redacta hechos de la base, no calcula nada.
      const numerosVistos = numerosElegidos?.numeros ?? datos.numeros;
      const valorDe = (k: string) => Number(numerosVistos.find((n) => n.clave === k)?.valor ?? 0);
      const detalles: Record<string, string> = {};
      if (extraSemaforo) {
        const x = extraSemaforo;
        detalles.entraron = x.adentro === 0 ? "Nadie adentro ahora" : `${x.adentro_exacto ? "" : "Unos "}${x.adentro} adentro ahora`;
        const caja = x.caja_desde ? `Caja abierta desde las ${hora(x.caja_desde)}` : "La caja está cerrada";
        detalles.cobrado = caja; detalles.caja_turno = caja;
        detalles.no_vienen = `Más de ${x.dias_ausencia} días sin entrar`;
      }
      for (const k of ["a_cobrar", "deben"]) if (valorDe(k) > 0 && rutaDisponible("/panel/vender", rol, panel.secciones_apagadas)) detalles[k] = "Tocá para cobrarles";
      if (valorDe("por_vencer") > 0) detalles.por_vencer = "Tocá para avisarles";
      if (d2) {
        return (
          <>
            <TopeD2 panel={panel} numeros={numerosVistos} detalles={detalles} plata={plataEnJuego} hacerHoy={hacerHoy} ahora={ahora} cumples={cumples} entradasVivo={entradasVivo} puedeCobrar={puedeCobrar} puedeAlta={puedeAlta} verEntradas={verEntradas} />
            <HojaD2 titulo="Más del Inicio" etiqueta={<>Avisos y más</>} datos={{ "data-mas-inicio": "" }}>
              {fichaje?.usa && fichaje.puede && <BotonFichar nombre={fichaje.nombre} enTurno={fichaje.en_turno} entradaEn={fichaje.entrada_en} sinSalidaDesde={fichaje.sin_salida_desde} zona={zona} />}
              {faltas.length > 0 && <PaginaIncompleta faltas={faltas} />}
              <NovedadesGymOS novedades={novedadesGymOS} />
              {pasos && <PrimerosPasos datos={pasos} />}
              {/* Etapa 21: el link al resumen del día se había perdido en la forma nueva del Inicio. */}
              {(rol === "dueno" || rol === "encargado") && <p><Link href="/panel/resumen" className="texto-suave underline inline-flex items-center min-h-11"><Icono nombre="grafico" /> Resumen de hoy: quién cobró, la caja, altas y bajas</Link></p>}
              {/* Etapa 21: «Elegir qué números ver» se había perdido en la forma nueva del Inicio. */}
              {rol === "dueno" && numerosElegidos && <ElegirNumeros disponibles={numerosElegidos.disponibles} elegidos={numerosElegidos.elegidos} />}
              {rol === "dueno" && (
                <>
                  <DatosEjemploInicio datos={datosEjemplo} sinSociosReales={!!pasos && !pasos.pasos.find((p) => p.clave === "socios")?.hecho} />
                  <SeguridadDueno datos={seguridad} zona={zona} />
                </>
              )}
              <FueraDeServicio items={maquinasFuera} zona={zona} />
              <LockersVencen items={lockersVencen} />
              {opinionesBajas && opinionesBajas.length > 0 && <OpinionesBajas iniciales={opinionesBajas} />}
              {resto}
            </HojaD2>
          </>
        );
      }
      const accesos = (
          <section aria-labelledby="accesos" className="inicio-semaforo-bloque" data-accesos-semaforo>
            <h2 id="accesos" className="titulo">Accesos rápidos</h2>
            <GrillaAccesos elegidos={elegidos} disponibles={accesosDisponibles(rol, panel.secciones_apagadas)} perdidos={perdidos} />
          </section>
      );
      return (
        <>
          {verEntrada && (
            <section aria-label="Entrada" className="inicio-semaforo-entrada">
              <div className="tarjeta inicio-semaforo-entrada-izq">
                <EntradaInicio puedeCobrar={puedeCobrar} puedeAlta={puedeAlta} pase={panel.cobra.pase} ultima={ultima ? `${ultima.socio}, ${hora(ultima.momento)}` : null} />
              </div>
              {ultima ? (
                <ResultadoPuerta color={(["verde", "amarillo", "rojo"].includes(ultima.color) ? ultima.color : "gris") as ColorPuerta}
                  puede={ultima.resultado === "entro" || ultima.resultado === "entro_modo_aviso" || ultima.resultado === "forzado"}
                  arriba={<><span>Última entrada · {hora(ultima.momento)}</span><span className="numero"><Hace desde={ultima.momento} /></span></>} nombre={ultima.socio} detalle={ultima.texto} data-ultimo-resultado={ultima.resultado}>
                  {ultima.cobrar && <BotonCobrar socioId={ultima.socio_id} origen="otro" cuota className="boton boton-principal">Cobrar</BotonCobrar>}
                  {!ultima.cobrar && venceDe(ultima.color, ultima.texto) && <BotonCobrar socioId={ultima.socio_id} origen="otro" cuota className="boton boton-principal" data-cobrar-proximo>Cobrar el próximo mes</BotonCobrar>}
                  <LinkPanel href={`/panel/socios/${ultima.socio_id}`} siNoEsta="texto" className="boton">Ver su ficha</LinkPanel>
                </ResultadoPuerta>
              ) : (
                <div className="vacio"><span className="text-5xl" aria-hidden><Icono nombre="puerta" /></span><p className="titulo text-2xl">Todavía no entró nadie</p><p className="texto-suave">Cuando alguien entre, el resultado aparece acá.</p></div>
              )}
            </section>
          )}
          {/* Vuelta grande 29/11 · ítem 3: la caja de Entrada arriba y, justo debajo, los accesos (BotonAcceso, los mismos de Manejo). */}
          {accesos}
          {plata}
          <section aria-label="Números de hoy" className="inicio-semaforo-bloque" data-numeros-semaforo>
            <div className="inicio-semaforo-cabecera">
              <h2 id="hoy-numeros" className="titulo">Hoy en números</h2>
              {rol === "dueno" && numerosElegidos && <ElegirNumeros disponibles={numerosElegidos.disponibles} elegidos={numerosElegidos.elegidos} />}
            </div>
            <NumerosInicio numeros={numerosVistos} apagadas={panel.secciones_apagadas} detalles={detalles} />
            {volvieronEsteMes && <div className="max-w-xs">{volvieronEsteMes}</div>}
            {(rol === "dueno" || rol === "encargado") && <p><Link href="/panel/resumen" className="texto-suave underline inline-flex items-center min-h-11"><Icono nombre="grafico" /> Resumen de hoy: quién cobró, la caja, altas y bajas</Link></p>}
          </section>
          {rol !== "profe" && (
            <div className="inicio-semaforo-dos">
              <section aria-labelledby="para-hacer" data-para-hacer={hacerHoy.length} className="tarjeta inicio-semaforo-caja">
                <h2 id="para-hacer" className="titulo">Para hacer hoy{hacerHoy.length > 0 && <> <span className="inicio-semaforo-cuenta">{hacerHoy.length}</span></>}</h2>
                {hacerHoy.length === 0 ? <p className="texto-suave text-lg">Nada para hacer por ahora: todo al día. <Icono nombre="estrella" /></p> : (
                  <ul className="inicio-semaforo-filas">
                    {hacerHoy.map((x) => (
                      <li key={x.clave} data-hacer={x.clave} className="inicio-semaforo-fila">
                        <span aria-hidden><Icono nombre={x.emoji} sistema /></span>
                        <span className="min-w-0 flex-1">{x.texto}</span>
                        <Link href={`/panel${x.href}`} className="boton boton-chico" aria-label={`Ver: ${x.texto}`}>Ver</Link>
                      </li>
                    ))}
                  </ul>
                )}
                {opinionesBajas && opinionesBajas.length > 0 && <OpinionesBajas iniciales={opinionesBajas} />}
              </section>
              {verEntradas && (
                <section aria-labelledby="ultimas-entradas" className="tarjeta inicio-semaforo-caja">
                  <h2 id="ultimas-entradas" className="titulo inicio-semaforo-vivo">Últimas entradas <span className="inicio-semaforo-envivo"><span aria-hidden className="inicio-semaforo-punto" />en vivo</span></h2>
                  <UltimasEntradas iniciales={entradasVivo} zona={zona} semaforo />
                </section>
              )}
            </div>
          )}
          <section aria-labelledby="ahora" className="inicio-semaforo-bloque">
            <h2 id="ahora" className="titulo">Ahora y lo que sigue</h2>
            {ahora.length === 0 ? <p className="texto-suave text-lg">Nada pendiente por ahora. <Icono nombre="estrella" /></p> : (
              <ul className="inicio-semaforo-ahora">
                {ahora.map((a, i) => {
                  const contenido = (
                    <>
                      <span className="inicio-semaforo-ahora-hora">{i === 0 && a.hora ? `${a.hora > new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()) ? "Sigue" : "Ahora"} · ${a.hora}` : a.hora ?? ""}</span>
                      <span className="inicio-semaforo-ahora-titulo"><span aria-hidden><Icono nombre={a.emoji} sistema /></span> {a.titulo}</span>
                      {a.detalle && <span className="texto-suave inicio-semaforo-ahora-detalle">{a.detalle}</span>}
                    </>
                  );
                  const href = enPanel(a.href);
                  const clase = `inicio-semaforo-ahora-item ${i === 0 ? "es-ahora" : ""}`;
                  return <li key={`${a.tipo}-${i}`}>{href ? <Link href={href} className={clase}>{contenido}</Link> : <div className={clase}>{contenido}</div>}</li>;
                })}
              </ul>
            )}
            {(dejados.length > 0 || reponer.length > 0 || fuera) && (
              <ul className="inicio-semaforo-chips">
                {dejados.length > 0 && <li className="pildora pildora-rojo inicio-semaforo-chip"><Icono nombre="puerta" /> Dejados pasar hoy: {dejados.length} · {dejados.slice(0, 3).map((x) => x.socio).join(", ")}</li>}
                {reponer.length > 0 && <li className="pildora pildora-amarillo inicio-semaforo-chip"><Icono nombre="caja" /> Por reponer: {reponer.map((p) => `${p.nombre} · ${stock[p.producto_id].stock <= 0 ? "sin stock" : `quedan ${stock[p.producto_id].stock}`}`).join(", ")}</li>}
                {fuera && <li className="pildora inicio-semaforo-chip" data-maquina-fuera><Icono nombre="ajustes" /> Fuera de servicio: {fuera}</li>}
              </ul>
            )}
          </section>
          {/* Lo del dueño (novedades, primeros pasos, ejemplo y seguridad) y el fichaje, abajo: arriba manda lo del diseño (entrada, resultado y números sin bajar). */}
          {fichaje?.usa && fichaje.puede && <BotonFichar nombre={fichaje.nombre} enTurno={fichaje.en_turno} entradaEn={fichaje.entrada_en} sinSalidaDesde={fichaje.sin_salida_desde} zona={zona} />}
          <NovedadesGymOS novedades={novedadesGymOS} />
          {pasos && <PrimerosPasos datos={pasos} />}
          {rol === "dueno" && (
            <>
              <DatosEjemploInicio datos={datosEjemplo} sinSociosReales={!!pasos && !pasos.pasos.find((p) => p.clave === "socios")?.hecho} />
              <SeguridadDueno datos={seguridad} zona={zona} />
            </>
          )}
          <LockersVencen items={lockersVencen} />
          {resto}
        </>
      );
    }

    return (
      <>
        {rol === "recepcion" && numerosDeHoy}
        {fichaje?.usa && fichaje.puede && <BotonFichar nombre={fichaje.nombre} enTurno={fichaje.en_turno} entradaEn={fichaje.entrada_en} sinSalidaDesde={fichaje.sin_salida_desde} zona={zona} />}
        {rol === "recepcion" && (() => {
          const turno = datos.ahora.find((a) => a.tipo === "caja");
          return turno && rutaDisponible("/panel/caja", rol, panel.secciones_apagadas) ? (
            <p data-turno className="tarjeta flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1"><span aria-hidden><Icono nombre={turno.emoji} sistema /></span> {turno.titulo}{turno.detalle ? ` · ${turno.detalle}` : ""}</span>
              <Link href="/panel/caja" className="boton">{turno.tono ? "Abrir mi turno" : "Cerrar mi turno"}</Link>
            </p>
          ) : null;
        })()}
        <FueraDeServicio items={maquinasFuera} zona={zona} />
        <LockersVencen items={lockersVencen} />
        <NovedadesGymOS novedades={novedadesGymOS} />
        {pasos && <PrimerosPasos datos={pasos} />}
        {/* VD-43: socios de ejemplo (y su aviso fijo) · VD-42: dos pasos y alertas de seguridad. Solo el dueño. */}
        {rol === "dueno" && (
          <>
            <DatosEjemploInicio datos={datosEjemplo} sinSociosReales={!!pasos && !pasos.pasos.find((p) => p.clave === "socios")?.hecho} />
            <SeguridadDueno datos={seguridad} zona={zona} />
          </>
        )}

        {rol !== "recepcion" && numerosDeHoy}

        {rol !== "profe" && (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-8 [&>*]:min-w-0">
            <section aria-labelledby="para-hacer" data-para-hacer={hacerHoy.length}>
              <h2 id="para-hacer" className="titulo text-3xl mb-4"><Icono nombre="ok" /> Para hacer hoy{hacerHoy.length > 0 ? ` (${hacerHoy.length})` : ""}</h2>
              {hacerHoy.length === 0 ? (
                <p className="texto-suave text-lg">Nada para hacer por ahora: todo al día. <Icono nombre="estrella" /></p>
              ) : (
                <ul className="space-y-2">
                  {hacerHoy.map((x) => (
                    <li key={x.clave} data-hacer={x.clave} className="tarjeta flex items-center gap-3 px-4 py-3 min-h-[68px]">
                      <span className="icono" aria-hidden><Icono nombre={x.emoji} sistema /></span>
                      <span className="min-w-0 flex-1 font-semibold text-lg leading-tight">{x.texto}</span>
                      <Link href={`/panel${x.href}`} className="boton !min-h-11" aria-label={`Ver: ${x.texto}`}>Ver</Link>
                    </li>
                  ))}
                </ul>
              )}
              {opinionesBajas && opinionesBajas.length > 0 && <OpinionesBajas iniciales={opinionesBajas} />}
            </section>
            {verEntradas && (
              <section aria-labelledby="ultimas-entradas">
                <h2 id="ultimas-entradas" className="titulo text-3xl mb-4"><Icono nombre="puerta" /> Últimas entradas <span className="texto-tenue text-base font-normal">en vivo</span></h2>
                <UltimasEntradas iniciales={entradasVivo} zona={zona} />
              </section>
            )}
          </div>
        )}

        <section aria-labelledby="ahora">
          <h2 id="ahora" className="titulo text-3xl mb-4">Ahora y lo que sigue</h2>
          {ahora.length === 0 ? (
            <p className="texto-suave text-lg">Nada pendiente por ahora. <Icono nombre="estrella" /></p>
          ) : (
            <ul className="space-y-2">
              {ahora.map((a, i) => {
                const contenido = (
                  <>
                    <span className="icono" aria-hidden><Icono nombre={a.emoji} sistema /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-lg leading-tight">{a.titulo}</span>
                      {a.detalle && <span className="block texto-suave text-[15px] truncate">{a.detalle}</span>}
                    </span>
                    {a.hora && <span className="numero text-2xl">{a.hora}</span>}
                    {a.tono && !a.hora && <span className="size-2.5 rounded-full" style={{ background: `var(--${a.tono})` }} aria-hidden />}
                  </>
                );
                const clase = "tarjeta flex items-center gap-4 px-4 py-3 min-h-[68px]";
                const href = enPanel(a.href);
                return (
                  <li key={`${a.tipo}-${i}`}>
                    {href ? <Link href={href} className={`${clase} hover:bg-[var(--tarjeta-alta)] transition-colors`}>{contenido}</Link> : <div className={clase}>{contenido}</div>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {resto}
      </>
    );
  });
}

/** 29/11: "A tu página le falta …", con un botón a donde se completa cada cosa. */
function PaginaIncompleta({ faltas }: { faltas: FaltaPagina[] }) {
  const lista = faltas.map((f) => f.texto);
  const frase = lista.length === 1 ? lista[0] : `${lista.slice(0, -1).join(", ")} y ${lista.at(-1)}`;
  return (
    <section className="tarjeta p-4 mb-4 flex flex-wrap items-center gap-3" aria-label="A tu página le falta" data-pagina-incompleta={faltas.map((f) => f.clave).join(" ")}>
      <span className="flex-1 min-w-56"><strong>A tu página le falta {frase}.</strong>
        <span className="block texto-suave text-sm">Sin eso, quien la ve no sabe dónde quedás, cuándo abrís o cómo escribirte.</span></span>
      {faltas.map((f) => <Link key={f.clave} href={f.href} className="boton" data-completar={f.clave}>Completar {f.texto.replace(/^(la|el) /, "")}</Link>)}
    </section>
  );
}
