import { Icono } from "@/components/ui/Icono";
import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado } from "@/components/panel/Marco";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import { sedeActiva } from "@/lib/panel/sede";
import { RefrescarAlEntrar } from "@/components/panel/RefrescarAlEntrar";
import { Puerta } from "./Puerta";
import { llavePrendida } from "@/lib/panel/llaves";
import { SinInternet } from "./SinInternet";
import { Hoy, type Ingreso } from "./Hoy";
import type { ResultadoSocio } from "@/app/panel/acciones";
import type { Ficha } from "@/app/panel/socios/[id]/tipos";
import { Invitados } from "./Invitados";
import type { RegistrarSalida } from "./ventana-acciones";
import { TurnoEntrada } from "./TurnoEntrada";
import type { MiTurno } from "@/app/panel/caja/tipos";
import type { Invitado } from "./acciones";
import { PanelEmergencia } from "./PanelEmergencia";
import type { EmergenciaHistorial, EstadoEmergencia } from "./emergencia-tipos";
import { BotonAcceso } from "@/components/panel/BotonAcceso";
import { MasDeEntrada } from "./MasDeEntrada";
import { PaseExterno } from "./PaseExterno";
import { disenoDos } from "@/lib/panel/diseno2";
import { HoyPuertaD2 } from "./HoyPuertaD2";
import { HojaD2 } from "@/components/d2/HojaD2";
import { rutaDisponible } from "@/lib/panel/secciones";

export const metadata: Metadata = { title: "Entrada" };


const LOGRO: Record<string, string> = { cumple: "cumple años", cincuenta_visitas: "50 visitas", cien_visitas: "100 visitas" };

export default async function Entrada({ searchParams }: { searchParams: Promise<{ sede?: string; socio?: string; q?: string }> }) {
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "entrada");
    exigirRol(panel, ["dueno", "encargado", "recepcion"]);
    const sp = await searchParams;
    const { sede, puedeCambiar } = sedeActiva(panel, sp.sede);
    const conPase = await llavePrendida("caja_2");
    const conCaja = !panel.secciones_apagadas.includes("caja");
    const equipoCompleto = panel.yo.rol !== "recepcion";
    // E8: todas las lecturas de la pantalla en UN viaje a la base (lote_lecturas), con la ficha de ?socio= (al volver de cobrar: se abre su veredicto).
    const g = { p_gimnasio_id: panel.gimnasio.id };
    const d2 = await disenoDos();
    const [hoy, formas, invitados, miTurno, emergencia, historialEmergencias, ficha, prueba, visita, logros, pasesExternos, adentro] = await rpcLote(
      lectura<Ingreso[]>("ingresos_del_dia", { ...g, p_sede_id: sede.id }),
      lectura<string[]>("formas_de_entrada", g),
      lectura<Invitado[]>("invitados_de_hoy", g),
      // VD-9: mi turno de caja (se ofrece abrirlo desde acá). Si algo falla no rompe la Entrada.
      conCaja ? lectura<MiTurno | null>("mi_turno_caja", { p_sede_id: sede.id }, true) : fijo<MiTurno | null>(null),
      // VD-46M: ¿la puerta está en emergencia? Si no se puede leer, el cartel lo vuelve a preguntar solo (no rompe la Entrada).
      lectura<EstadoEmergencia | null>("estado_emergencia_puerta", { ...g, p_sede_id: sede.id }, true),
      equipoCompleto ? lectura<EmergenciaHistorial[] | null>("historial_emergencias_puerta", { ...g, p_limite: 10 }, true) : fijo<EmergenciaHistorial[] | null>([]),
      /^[0-9a-f-]{36}$/.test(sp.socio ?? "") ? lectura<Ficha | null>("ficha_socio", { p_socio_id: sp.socio }, true) : fijo<Ficha | null>(null),
      // Cacería (18/11): lo que la Puerta pedía sola al abrir (modo de prueba gratis y si se registra la salida) viene en el mismo viaje. Si falla, la Puerta lo vuelve a pedir.
      lectura<{ modo: "no" | "dia" | "clase" } | null>("config_prueba_gratis", g, true),
      lectura<{ registrar_salida?: RegistrarSalida } | null>("config_visita", g, true),
      // Ítem 18: quién logró algo hoy (50 o 100 visitas, su cumple). Si falla, no se muestra.
      lectura<{ socio_id: string; nombre: string; logro: string }[] | null>("logros_hoy", g, true),
      // Vuelta 3: Wellhub y TotalPass, solo con la llave (apagada: la base lo niega y queda null).
      lectura<boolean | null>("pases_externos_prendido", g, true),
      // Diseño 2: "Adentro" de la columna Hoy en la puerta (lo cuenta la base; si falla, queda el guion).
      d2 ? lectura<{ adentro: number } | null>("inicio_semaforo", g, true) : fijo<{ adentro: number } | null>(null),
    );
    const vuelto: ResultadoSocio | null = ficha ? { socio_id: ficha.socio.id, numero: ficha.socio.numero, nombre: `${ficha.socio.nombre} ${ficha.socio.apellido}`.trim(),
      color: ficha.acceso.color, texto: ficha.acceso.texto, puede: ficha.acceso.puede, dado_de_baja: !!ficha.socio.dado_de_baja_en } : null;

    // Ítem 5: la pantalla es el campo y el resultado; lo demás, en "Más de Entrada" (una hoja). La emergencia activa se sigue viendo
    // arriba del campo (CartelEmergencia, dentro de la Puerta) y SinInternet sigue al lado del campo.
    const resumen = `${hoy.length} ${hoy.length === 1 ? "entrada" : "entradas"} hoy`;
    const textoQ = /^[p{L}0-9 .'-]{2,60}$/u.test(sp.q ?? "") ? (sp.q ?? "") : "";
    if (d2) {
      const zona = panel.gimnasio.zona_horaria;
      const ahora = new Date();
      const dia = new Intl.DateTimeFormat("es-AR", { timeZone: zona, weekday: "long", day: "2-digit", month: "2-digit" }).format(ahora).replace(",", "");
      const hh = new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ahora);
      return (
        <>
          <RefrescarAlEntrar gimnasioId={panel.gimnasio.id} />
          <Puerta conPase={conPase} sedeId={sede.id} conQr={formas.includes("qr_socio")} conLlavero={formas.includes("nfc")} esRecepcion={panel.yo.rol === "recepcion"} socioInicial={vuelto} textoInicial={textoQ}
            pruebaInicial={prueba?.modo ?? null} salidaInicial={visita ? (visita.registrar_salida ?? "no") : null}
            d2={{
              fecha: `${dia} · ${sede.nombre} · ${hh}`,
              pildoras: <>
                <SinInternet d2 sedeId={sede.id} zona={zona} />
                {/* Parte 4: solo el dueño y el encargado; la base decide de verdad (activar, cerrar y ver quién entró dan error a los demás). */}
                {equipoCompleto && emergencia && (emergencia.habilitada || emergencia.puede_habilitar) && (
                  <HojaD2 enLugar titulo="Modo emergencia de la puerta" etiqueta={<><Icono nombre="alerta-circulo" linea /> Emergencia{emergencia.activa ? <em style={{ color: "var(--d2-ro)" }}>activa</em> : null}</>} datos={{ "data-emergencia-d2": emergencia.activa ? "activa" : "lista" }}>
                    <PanelEmergencia sedeId={sede.id} zona={zona} inicial={emergencia} historial={historialEmergencias ?? []} />
                  </HojaD2>
                )}
              </>,
              derecha: <HoyPuertaD2 ingresos={hoy} zona={zona} adentro={adentro?.adentro ?? null} verControl={panel.yo.rol !== "recepcion"} />,
              puedeAlta: rutaDisponible("/panel/socios/nuevo", panel.yo.rol, panel.secciones_apagadas),
              puedePase: panel.cobra.pase && rutaDisponible("/panel/vender", panel.yo.rol, panel.secciones_apagadas),
              hayInvitados: true,
            }} />
          <HojaD2 titulo="Más de Entrada" etiqueta={<>Más · {resumen}</>} datos={{ "data-mas-entrada": "" }}>
            {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/entrada" />}
            {pasesExternos && <PaseExterno sedeId={sede.id} />}
            {logros && logros.length > 0 && (
              <section className="tarjeta p-4 flex flex-wrap items-center gap-2" aria-label="Logros de hoy" data-logros-hoy={logros.length}>
                <span className="font-semibold">Hoy, para felicitar:</span>
                {logros.map((l) => <span key={l.socio_id} className="pildora"><Icono nombre={l.logro === "cumple" ? "regalo" : "trofeo"} /> {l.nombre} · {LOGRO[l.logro] ?? l.logro}</span>)}
              </section>
            )}
            <div className="d2-extras" style={{ marginTop: 0 }}>
              {panel.yo.rol !== "recepcion" && (
                <BotonAcceso href="/panel/entrada/control" emoji="buscar" titulo="Control de la puerta" linea="Quién entró, quién quedó afuera y por qué" grupo="Hoy" data-control-puerta="" />
              )}
              {miTurno && <TurnoEntrada inicial={miTurno} zona={zona} />}
              <Hoy ingresos={hoy} zona={zona} />
              <div id="invitados-entrada"><Invitados sedeId={sede.id} inicial={invitados} zona={zona} /></div>
            </div>
          </HojaD2>
        </>
      );
    }
    return (
      <>
        <Encabezado icono="puerta" titulo="Entrada" bajada="Buscá al socio: te dice si puede entrar y, si no, por qué." />
        <RefrescarAlEntrar gimnasioId={panel.gimnasio.id} />
        {(await llavePrendida("puerta_2")) && <Link href="/panel/entrada/pantalla" className="boton w-fit" data-ir-pantalla-puerta>Pantalla de la puerta</Link>}
        {/* La sede queda a la vista: dice en qué puerta se está anotando. */}
        {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/entrada" />}
        <div className="max-w-3xl flex flex-col gap-6" data-entrada-simple>
          {/* SEG-5: la copia para cuando se corta internet (se prende por compu). */}
          <SinInternet sedeId={sede.id} zona={panel.gimnasio.zona_horaria} />
          <Puerta conPase={conPase} sedeId={sede.id} conQr={formas.includes("qr_socio")} conLlavero={formas.includes("nfc")} esRecepcion={panel.yo.rol === "recepcion"} socioInicial={vuelto} textoInicial={/^[\p{L}0-9 .'-]{2,60}$/u.test(sp.q ?? "") ? (sp.q ?? "").trim() : ""} emergenciaInicial={emergencia?.activa ?? null} emergenciaLeida={emergencia !== null}
              pruebaInicial={prueba?.modo ?? null} salidaInicial={visita ? (visita.registrar_salida ?? "no") : null} />
          {pasesExternos && <PaseExterno sedeId={sede.id} />}
          {logros && logros.length > 0 && (
            <section className="tarjeta p-4 flex flex-wrap items-center gap-2" aria-label="Logros de hoy" data-logros-hoy={logros.length}>
              <span className="font-semibold">Hoy, para felicitar:</span>
              {logros.map((l) => <span key={l.socio_id} className="pildora"><Icono nombre={l.logro === "cumple" ? "regalo" : "trofeo"} /> {l.nombre} · {LOGRO[l.logro] ?? l.logro}</span>)}
            </section>
          )}
          <MasDeEntrada resumen={resumen}>
            {panel.yo.rol !== "recepcion" && (
              <BotonAcceso href="/panel/entrada/control" emoji="buscar" titulo="Control de la puerta" linea="Quién entró, quién quedó afuera y por qué" grupo="Hoy" data-control-puerta="" />
            )}
            {miTurno && <TurnoEntrada inicial={miTurno} zona={panel.gimnasio.zona_horaria} />}
            {equipoCompleto && emergencia && <PanelEmergencia sedeId={sede.id} zona={panel.gimnasio.zona_horaria} inicial={emergencia} historial={historialEmergencias ?? []} />}
            <Hoy ingresos={hoy} zona={panel.gimnasio.zona_horaria} />
            <Invitados sedeId={sede.id} inicial={invitados} zona={panel.gimnasio.zona_horaria} />
          </MasDeEntrada>
        </div>
      </>
    );
  });
}
