import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { Encabezado } from "@/components/panel/Marco";
import { Vacio } from "@/components/ui/Vacio";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, fijo, lectura, rpcLote } from "@/lib/panel/servidor";
import { rutaDisponible } from "@/lib/panel/secciones";
import { AutomaticasHoy, ChecklistHoy, ConfigurarAutomaticas, type Automatica, type ConfigAuto, type ItemChecklist, type PersonaConfig } from "./Hoy";
import { PrimerMes, type PasoPrimerMes } from "./PrimerMes";
import { CambiosGastosFijos, type CambioGastoFijo } from "./CambiosGastosFijos";
import { FilaTarea, NuevaTarea, type Persona, type Tarea } from "./Tareas";
import { Icono } from "@/components/ui/Icono";
import ParaHacerHoyLista from "../hoy/lista/page";

export const metadata: Metadata = { title: "Para hacer hoy" };

/**
 * VD-13 · Para hacer hoy: lo que se calcula solo (vencen hoy, prometieron, transferencias, caja…), el checklist de
 * apertura y cierre, y las tareas que se anotan a mano (COM-4: cada uno ve las suyas; dueño y encargado, todas).
 * La ruta de siempre es /panel/tareas; /panel/hoy redirige acá.
 */
export default async function PaginaTareas({ searchParams }: { searchParams: Promise<{ todas?: string; socio?: string; mas?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    const rol = panel.yo.rol;
    // Diseño 2: Para hacer hoy es una sola pantalla (para-hacer-hoy.png); el profe sigue con sus tareas.
    if ((rol as string) !== "profe") return <ParaHacerHoyLista socioId={/^[0-9a-f-]{36}$/.test(sp.socio ?? "") ? sp.socio! : null} mas={sp.mas === "1"} todas={sp.todas === "1"} />;
    const gestion = rol === "dueno" || rol === "encargado";
    const todas = gestion && sp.todas === "1";
    const socioId = /^[0-9a-f-]{36}$/.test(sp.socio ?? "") ? sp.socio! : null;
    // E8: las lecturas en UN viaje a la base (lote_lecturas).
    const [datos, ficha, auto, checklist, config, primerMes, cambiosGf] = await rpcLote(
      lectura<{ hoy: string; tareas: Tarea[]; equipo: Persona[] }>("tareas_panel", { p_gimnasio_id: panel.gimnasio.id, p_todas: todas }),
      socioId && rol !== "profe" ? lectura<{ socio: { nombre: string; apellido: string } } | null>("ficha_socio", { p_socio_id: socioId }) : fijo<{ socio: { nombre: string; apellido: string } } | null>(null),
      // El profe no ve la plata ni los socios de la recepción: su pantalla son solo las tareas que le dieron.
      rol !== "profe" ? lectura<Automatica[]>("para_hacer_hoy", { p_gimnasio_id: panel.gimnasio.id }) : fijo<Automatica[]>([]),
      rol !== "profe" ? lectura<{ items: ItemChecklist[] }>("checklist_hoy", { p_gimnasio_id: panel.gimnasio.id }) : fijo<{ items: ItemChecklist[] }>({ items: [] }),
      gestion ? lectura<{ automaticas: ConfigAuto[]; equipo: PersonaConfig[] } | null>("tareas_auto_config", { p_gimnasio_id: panel.gimnasio.id }) : fijo<{ automaticas: ConfigAuto[]; equipo: PersonaConfig[] } | null>(null),
      // Vuelta 3: con la llave apagada la base lo niega y queda null (no se muestra nada).
      rol !== "profe" ? lectura<PasoPrimerMes[] | null>("primer_mes_pendientes", { p_gimnasio_id: panel.gimnasio.id }, true) : fijo<PasoPrimerMes[] | null>(null),
      // Etapa 15 · C13: solo la dueña; con la llave apagada la base lo niega y queda null.
      rol === "dueno" ? lectura<CambioGastoFijo[] | null>("cambios_gastos_fijos", { p_gimnasio_id: panel.gimnasio.id }, true) : fijo<CambioGastoFijo[] | null>(null),
    );
    const socio = ficha && socioId ? { id: socioId, nombre: `${ficha.socio.nombre} ${ficha.socio.apellido}`.trim() } : null;
    // Lo que lleva a una pantalla apagada (o que el rol no ve) no se muestra: no hay a dónde ir.
    const automaticas = auto.filter((x) => rutaDisponible(`/panel${x.href}`, rol, panel.secciones_apagadas));
    const pendientes = datos.tareas.filter((t) => !t.hecha_en);
    const hechas = datos.tareas.filter((t) => t.hecha_en);
    return (
      <>
        <Encabezado icono="ok" titulo="Para hacer hoy" bajada="Lo que hay que hacer hoy: lo que se calcula solo, el checklist y las tareas que anotás vos." />

        {cambiosGf && cambiosGf.length > 0 && <CambiosGastosFijos items={cambiosGf} />}

        {rol !== "profe" && (
          <section aria-labelledby="automaticas" className="mb-10" data-hoy-automaticas={automaticas.length}>
            <h2 id="automaticas" className="titulo text-3xl mb-4"><Icono nombre="rayo" /> Se calcula solo{automaticas.length > 0 ? ` (${automaticas.length})` : ""}</h2>
            {automaticas.length === 0
              ? <Vacio icono="estrella" titulo="Todo al día">Nada para cobrar, aprobar ni avisar ahora. Cuando aparezca algo, lo ves acá y desaparece solo cuando lo resolvés.</Vacio>
              : <AutomaticasHoy items={automaticas} />}
          </section>
        )}

        {primerMes && <PrimerMes pasos={primerMes} puedeCobrar={rutaDisponible("/panel/vender", rol, panel.secciones_apagadas)} />}

        {rol !== "profe" && <div className="mb-10"><ChecklistHoy items={checklist.items} puedeEditar={gestion} /></div>}

        <h2 className="titulo text-3xl mb-4"><Icono nombre="chincheta" /> Tareas</h2>
        {gestion && (
          <nav className="flex gap-2 mb-6" aria-label="De quién">
            <Link href="/panel/tareas" className="pestana" aria-current={!todas ? "page" : undefined}>Mías</Link>
            <Link href="/panel/tareas?todas=1" className="pestana" aria-current={todas ? "page" : undefined}>De todo el equipo</Link>
          </nav>
        )}
        <div className="mb-8"><NuevaTarea equipo={datos.equipo} hoy={datos.hoy} socio={socio} abierta={!!socio} /></div>
        {pendientes.length === 0 ? (
          <Vacio icono="estrella" titulo="No hay tareas pendientes">Anotá una con “<Icono nombre="mas" /> Nueva tarea”, o desde la ficha de un socio.</Vacio>
        ) : (
          <ul className="lista-entra space-y-2" data-tareas-pendientes={pendientes.length}>
            {pendientes.map((t) => <FilaTarea key={t.id} t={t} hoy={datos.hoy} mostrarPara={todas || !t.mia} equipo={datos.equipo} />)}
          </ul>
        )}
        {hechas.length > 0 && (
          <section className="mt-10 space-y-2">
            <h2 className="titulo-grupo">Hechas esta semana</h2>
            <ul className="lista-entra space-y-2">{hechas.map((t) => <FilaTarea key={t.id} t={t} hoy={datos.hoy} mostrarPara={todas || !t.mia} equipo={datos.equipo} />)}</ul>
          </section>
        )}

        {config && <div className="mt-10"><ConfigurarAutomaticas automaticas={config.automaticas} equipo={config.equipo} /></div>}
      </>
    );
  });
}
