// Rutinas con el diseño 2 (molde docs/base/diseno/rutinas-referencia.html): la lista de rutinas, la elegida por días y «Mandar a…» con cómo van los que la tienen.
// Todo sale de rutinas_gimnasio, rutina_detalle(_2) y rutinas_progreso_equipo. Editar, asignar y mandar siguen en la pantalla de la rutina.
import Link from "@/components/Enlace";
import { Icono } from "@/components/ui/Icono";
import type { ItemRutina } from "./acciones";
import type { Ejercicio } from "./tipos";
import { MenuLista } from "@/components/d2/MenuLista";
import { HojaD2 } from "@/components/d2/HojaD2";
import { MandarA, type OpcionesMandar } from "./editar/MandarA";

export type RutinaD2 = { id: string; nombre: string; descripcion: string | null; dias: number; ejercicios: number; plantilla?: boolean; asignados?: number };
export type ProgresoD2 = { socio_id: string; nombre: string; rutina: string; toca_cambiar: boolean; veces_30: number; ultima: string | null; hoy: boolean };
export type DetalleD2 = { nombre: string; descripcion: string | null; semanas?: number | null; items: ItemRutina[] };

/** Etapa 22 · «Quién la hizo»: todos los que tienen rutina, cuándo entrenaron y a quién le toca cambiarla. */
function QuienLaHizo({ progreso }: { progreso: ProgresoD2[] }) {
  const fecha = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  return (
    <HojaD2 enLugar etiqueta="Quién la hizo" titulo="Quién la hizo" datos={{ "data-quien-la-hizo": String(progreso.length) }}>
      {progreso.length === 0 ? <p className="d2-mu">Cuando asignes una rutina, acá ves quién entrena con ella y a quién le toca cambiarla.</p> : (
        <ul className="d2-ru-van">{progreso.map((p) => (
          <li key={p.socio_id} data-progreso-socio={p.nombre}>
            <Link href={`/panel/rutinas/socio?id=${p.socio_id}`}>{p.nombre}</Link>
            <span className="d2-mu">{p.rutina} · {p.hoy ? "Entrenó hoy" : p.ultima ? `Última vez: ${fecha(p.ultima)}` : "Todavía no marcó nada"} · {p.veces_30} en 30 días</span>
            {p.toca_cambiar && <span className="d2-etq" data-tn="amarillo">Toca cambiarla</span>}
          </li>))}</ul>
      )}
    </HojaD2>
  );
}

export function RutinasD2({ rutinas, elegida, detalle, ejercicios, progreso, dia, puedeCrear, esProfe, opcionesMandar, conMenu = false }: {
  rutinas: RutinaD2[]; elegida: RutinaD2 | null; detalle: DetalleD2 | null; ejercicios: Ejercicio[]; progreso: ProgresoD2[]; dia: number; puedeCrear: boolean; esProfe: boolean;
  /** Solo la recepción: ve y manda, no edita. Trae las opciones de «Mandar a…» y esconde Editar, Alumnos y Ejercicios. */
  opcionesMandar?: OpcionesMandar | null;
  conMenu?: boolean;
}) {
  const soloMandar = !!opcionesMandar;
  const nombreEj = new Map(ejercicios.map((e) => [e.id, e.nombre]));
  const dias = detalle ? [...new Set(detalle.items.map((i) => i.dia))].sort((a, b) => a - b) : [];
  const diaVer = dias.includes(dia) ? dia : dias[0] ?? 1;
  const filas = detalle ? detalle.items.filter((i) => i.dia === diaVer) : [];
  const suyos = elegida ? progreso.filter((p) => p.rutina === elegida.nombre) : [];
  const vencidos = suyos.filter((p) => p.toca_cambiar).length;
  const ir = (id: string, d?: number) => `/panel/rutinas?rutina=${id}${d ? `&dia=${d}` : ""}`;
  return (
    <div className="d2 d2-rutinas" data-d2-pagina data-rutinas-d2>
      <header className="d2-cab">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h1 className="d2-titulo">Rutinas <Icono nombre="pesa" /></h1>
          <nav className="d2-seg" aria-label="Partes" data-partes-rutinas>
            <Link href="/panel/rutinas" aria-current="true">Rutinas</Link>
            {!soloMandar && <a href="#alumnos-rutinas">Alumnos</a>}
            {!soloMandar && <a href="#ejercicios-rutinas">Ejercicios</a>}
          </nav>
        </div>
        <div className="d2-der">{!soloMandar && <QuienLaHizo progreso={progreso} />}{conMenu && <MenuLista tipo="rutinas" />}{puedeCrear && <Link href="/panel/rutinas/editar" className="d2-pildora d2-p d2-toque" data-rutina-nueva><Icono nombre="mas" /> Rutina nueva</Link>}</div>
      </header>
      <div className="d2-ru-pos">
        <section className="d2-ru-col" data-lista-rutinas>
          <div className="d2-cl-lado-cab"><h2 className="d2-h2">Rutinas fijas</h2><span className="d2-mu">del gym</span></div>
          {rutinas.length === 0 && <p className="d2-mu">Todavía no hay rutinas.</p>}
          {rutinas.map((r) => (
            <Link key={r.id} href={ir(r.id)} className="d2-ru-item" aria-current={elegida?.id === r.id ? "true" : undefined} data-rutina={r.id}>
              <b>{r.nombre}</b>
              <span className="d2-mu">{r.dias === 1 ? "1 día" : `${r.dias} días`} · {r.ejercicios} ejercicios{r.asignados ? ` · ${r.asignados} ${r.asignados === 1 ? "socio" : "socios"}` : ""}{r.plantilla ? " · plantilla" : ""}</span>
            </Link>
          ))}
        </section>
        <section className="d2-ru-col d2-ru-centro" data-rutina-elegida>
          {!elegida || !detalle ? <p className="d2-mu">Elegí una rutina de la lista.</p> : (
            <>
              <div className="d2-cl-lado-cab"><h2 className="d2-h2">{detalle.nombre}</h2>{!soloMandar && <Link href={`/panel/rutinas/editar?id=${elegida.id}`} className="d2-pildora d2-g d2-toque" data-editar-rutina><Icono nombre="lapiz" /> Editar</Link>}</div>
              <div className="d2-chips" data-dias-rutina>{dias.map((d) => <Link key={d} href={ir(elegida.id, d)} className="d2-chip" aria-current={d === diaVer ? "true" : undefined}>Día {d}</Link>)}</div>
              {filas.length === 0 ? <p className="d2-mu">Esta rutina todavía no tiene ejercicios.</p> : (
                <ul className="d2-ru-filas">{filas.map((i, n) => (
                  <li key={`${i.ejercicio_id}-${n}`} data-ejercicio-fila>
                    <b>{nombreEj.get(i.ejercicio_id) ?? "Ejercicio"}</b>
                    <span>{i.series} × {i.repeticiones}</span>
                    <span className="d2-mu">{i.porcentaje_max ? `${i.porcentaje_max}%` : "—"}</span>
                  </li>))}</ul>
              )}
              <p className="d2-mu d2-ru-pie">{detalle.semanas ? `${detalle.semanas} semanas · ` : ""}Peso sugerido: % de su máximo, o lo de la última vez.</p>
            </>
          )}
        </section>
        <aside className="d2-ru-col" data-mandar-a>
          <h2 className="d2-h2">Mandar a…</h2>
          {elegida ? (
            <>
              <p className="d2-mu">Les llega a la app y les avisa. Si ya tenían una, la anterior queda en su historial.</p>
              {opcionesMandar ? <MandarA rutinaId={elegida.id} opciones={opcionesMandar} /> : <Link href={`/panel/rutinas/editar?id=${elegida.id}`} className="d2-pildora d2-p d2-toque" data-mandar-rutina>Mandar a socios</Link>}
              <h3 className="d2-etq-t">Cómo van los que la tienen</h3>
              {suyos.length === 0 ? <p className="d2-mu">Todavía nadie la tiene asignada.</p> : (
                <ul className="d2-ru-van">{suyos.slice(0, 6).map((p) => (
                  <li key={p.socio_id}><Link href={`/panel/rutinas/socio?id=${p.socio_id}`}>{p.nombre}</Link>
                    <span className="d2-mu">{p.veces_30} en 30 días</span>
                    {p.toca_cambiar ? <span className="d2-etq" data-tn="amarillo">Cambiarla</span> : p.hoy ? <span className="d2-etq" data-tn="verde">Hoy</span> : null}</li>))}</ul>
              )}
              {vencidos > 0 && <p className="d2-ru-venc">{vencidos} {vencidos === 1 ? "socio con la rutina vencida" : "socios con la rutina vencida"} · Renovar</p>}
            </>
          ) : <p className="d2-mu">Elegí una rutina.</p>}
        </aside>
      </div>
      <h2 className="sr-only" id="alumnos-rutinas">Alumnos y ejercicios</h2>
    </div>
  );
}
