// Etapa 22 · «Apertura, cierre y más» de Para hacer hoy: lo que se calcula solo, el checklist, las tareas (editar, borrar, repetir) y qué se avisa
// y a quién. Los mismos componentes y lecturas de siempre; se piden recién al abrir la hoja (?mas=1).
import Link from "@/components/Enlace";
import { fijo, lectura, rpcLote, type PanelGimnasio } from "@/lib/panel/servidor";
import { rutaDisponible } from "@/lib/panel/secciones";
import { AutomaticasHoy, ChecklistHoy, ConfigurarAutomaticas, type Automatica, type ConfigAuto, type ItemChecklist, type PersonaConfig } from "../tareas/Hoy";
import { FilaTarea, type Persona, type Tarea } from "../tareas/Tareas";

export async function MasDeHoy({ panel, todas }: { panel: PanelGimnasio; todas: boolean }) {
  const rol = panel.yo.rol;
  const gestion = rol === "dueno" || rol === "encargado";
  const g = { p_gimnasio_id: panel.gimnasio.id };
  const [datos, auto, checklist, config] = await rpcLote(
    lectura<{ hoy: string; tareas: Tarea[]; equipo: Persona[] }>("tareas_panel", { ...g, p_todas: gestion && todas }),
    lectura<Automatica[]>("para_hacer_hoy", g),
    lectura<{ items: ItemChecklist[] }>("checklist_hoy", g),
    gestion ? lectura<{ automaticas: ConfigAuto[]; equipo: PersonaConfig[] } | null>("tareas_auto_config", g) : fijo<{ automaticas: ConfigAuto[]; equipo: PersonaConfig[] } | null>(null),
  );
  const automaticas = auto.filter((x) => rutaDisponible(`/panel${x.href}`, rol, panel.secciones_apagadas));
  return (
    <div className="space-y-8" data-mas-de-hoy>
      <ChecklistHoy items={checklist.items} puedeEditar={gestion} />
      <section aria-labelledby="solo" data-hoy-automaticas={automaticas.length}>
        <h2 id="solo" className="d2-h2">Se calcula solo</h2>
        {automaticas.length === 0 ? <p className="d2-mu">Nada para cobrar, aprobar ni avisar ahora.</p> : <AutomaticasHoy items={automaticas} />}
      </section>
      <section aria-labelledby="tareas" className="space-y-3" data-tareas-lista>
        <h2 id="tareas" className="d2-h2">Tareas</h2>
        {gestion && (
          <nav className="d2-seg" aria-label="De quién">
            <Link href="/panel/tareas?mas=1" scroll={false} aria-current={!todas ? "true" : undefined}>Mías</Link>
            <Link href="/panel/tareas?mas=1&todas=1" scroll={false} aria-current={todas ? "true" : undefined}>De todo el equipo</Link>
          </nav>
        )}
        {datos.tareas.length === 0 ? <p className="d2-mu">No hay tareas. Anotá una con «+ Tarea».</p>
          : <ul className="space-y-2">{datos.tareas.map((t) => <FilaTarea key={t.id} t={t} hoy={datos.hoy} mostrarPara={todas || !t.mia} equipo={datos.equipo} />)}</ul>}
      </section>
      {config && <ConfigurarAutomaticas automaticas={config.automaticas} equipo={config.equipo} />}
    </div>
  );
}
