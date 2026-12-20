// Socios 2 (etapa 15, llave socios_2) · en la ficha: contacto de emergencia (todo el equipo), consentimiento de WhatsApp con fecha y la sede con su historial.
import { rpc } from "@/lib/panel/servidor";
import { llavePrendida } from "@/lib/panel/llaves";
import { Socios2Acciones } from "./Socios2Acciones";
import { PagoAdelantado } from "../PagoAdelantado";

type Emergencia = { nombre: string | null; telefono: string | null; hay: boolean; whatsapp_acepta_en: string | null; no_escribirle: boolean };
type HistorialSede = { sede_id: string | null; sede: string | null; movimientos: { hecha_en: string; desde: string | null; hacia: string; por: string; motivo: string | null }[] };

export async function Socios2Ficha({ socioId, rol, zona, sedes }: { socioId: string; rol: string; zona: string; sedes: { id: string; nombre: string }[] }) {
  const adelantado = rol !== "profe" && (await llavePrendida("planes_2"));
  if (!(await llavePrendida("socios_2"))) return adelantado ? <section className="tarjeta p-4 mt-4"><PagoAdelantado socioId={socioId} zona={zona} /></section> : null;
  const puedeMover = rol === "dueno" || rol === "encargado";
  const [em, hist] = await Promise.all([
    rpc<Emergencia>("contacto_emergencia_socio", { p_socio_id: socioId }),
    rol === "profe" ? Promise.resolve(null) : rpc<HistorialSede>("historial_sede_socio", { p_socio_id: socioId }),
  ]);
  const f = (d: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "numeric", month: "numeric", year: "numeric" }).format(new Date(d));
  return (
    <section className="tarjeta p-4 mt-4 space-y-3" data-socios-2>
      <div data-contacto-emergencia>
        <h3 className="titular text-lg">Contacto de emergencia</h3>
        {em.hay ? <p>{em.nombre ?? "Sin nombre"} · <a className="subrayado" href={`tel:${em.telefono}`}>{em.telefono}</a></p> : <p className="texto-suave text-sm">No cargó ninguno todavía.</p>}
      </div>
      {rol !== "profe" && (
        <div data-consentimiento-whatsapp>
          <h3 className="titular text-lg">WhatsApp</h3>
          <p className="texto-suave text-sm">{em.no_escribirle ? "Marcado «No escribirle»: no se le manda nada." : em.whatsapp_acepta_en ? `Aceptó que le escribamos el ${f(em.whatsapp_acepta_en)}.` : "Todavía no hay un consentimiento anotado."}</p>
        </div>
      )}
      {hist && (
        <div data-sede-socio>
          <h3 className="titular text-lg">Sede</h3>
          <p>{hist.sede ?? "Sin sede asignada"}</p>
          {hist.movimientos.length > 0 && <ul className="texto-suave text-sm">{hist.movimientos.map((m, i) => <li key={i}>{f(m.hecha_en)} · {m.desde ?? "sin sede"} → {m.hacia} · {m.por}{m.motivo ? ` · ${m.motivo}` : ""}</li>)}</ul>}
        </div>
      )}
      {adelantado && <PagoAdelantado socioId={socioId} zona={zona} />}
      {rol !== "profe" && <Socios2Acciones socioId={socioId} sedes={sedes} sedeActual={hist?.sede_id ?? null} puedeMover={puedeMover} acepta={!!em.whatsapp_acepta_en} />}
    </section>
  );
}
