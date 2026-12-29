"use client";
import { useActionState, useState, useTransition } from "react";
import { formatearNumero, formatearPesos } from "@/lib/formato";
import { useVersion } from "@/components/panel/useVersion";
import { activarPlan, crearPlan, editarPlan, ordenarPlanes, type AjustesPlanes, type EstadoNuevoPlan, type Servicio, type Stock } from "./acciones";
import { Precios, resumenVariantes, type ListaPrecios } from "./Precios";
import { AjustesDelPlan, resumenAjustes, VistaPrevia } from "./Ajustes";
import { Servicios } from "./Servicios";
import { Productos, type Producto } from "./Productos";
import { Icono } from "@/components/ui/Icono";
import { HistorialPlan } from "./HistorialPlan";
import { duplicarPlan } from "./acciones2";
import { BorradorAutomatico } from "@/lib/app/BorradorAutomatico";
import { borrarBorradorDe } from "@/components/ui/BorradorDeEstado";

export type Plan = { plan_id: string; tipo: string; nombre: string; descripcion: string | null; activo: boolean; duracion_meses: number | null;
  cantidad_clases: number | null; validez_dias: number | null; max_ingresos_semana: number | null; hora_desde: string | null; hora_hasta: string | null;
  precio: number | null; proximo_precio: number | null; proximo_desde: string | null; socios_activos: number };
export type { Producto } from "./Productos";

/** PLA-1: una cuota cubre esos meses (la base ya lo calcula así). */
const DURACION: Record<string, string> = { "1": "Mensual", "3": "Trimestral", "6": "Semestral", "12": "Anual" };

const TIPO: Record<string, { emoji: string; titulo: string }> = {
  membresia: { emoji: "etiqueta", titulo: "Membresías" }, pase_diario: { emoji: "ticket", titulo: "Pases" }, pack: { emoji: "ticket", titulo: "Packs de clases" },
};

export type Actividad = { actividad_id: string; nombre: string; emoji: string | null; activa: boolean };

export type Matricula = { monto: number; anual: boolean };

function FilaPlan({ p, lista, fecha, hoy, actividades, incluye, matricula, ajustes, mover, d2 = false, esDueno = false, zona = "" }: {
  esDueno?: boolean; zona?: string; d2?: boolean; p: Plan; lista?: ListaPrecios; fecha: (d: string) => string; hoy: string; actividades: Actividad[]; incluye: string[]; matricula?: Matricula;
  ajustes: AjustesPlanes | null; mover: (id: string, delta: -1 | 1) => Promise<{ error?: string }>;
}) {
  const [abierto, setAbierto] = useState<null | "precio" | "editar" | "ajustes" | "vista" | "historial">(null);
  const aj = ajustes?.planes[p.plan_id];
  const [version, setVersion] = useVersion("planes", abierto === "editar" ? p.plan_id : null);
  const [datos, setDatos] = useState({ nombre: p.nombre, descripcion: p.descripcion ?? "", veces: p.max_ingresos_semana ? String(p.max_ingresos_semana) : "",
    desde: p.hora_desde?.slice(0, 5) ?? "", hasta: p.hora_hasta?.slice(0, 5) ?? "", actividades: incluye,
    matricula: matricula ? formatearNumero(Number(matricula.monto), 2) : "", matriculaAnual: matricula?.anual ?? false });
  const nombresIncluye = actividades.filter((a) => incluye.includes(a.actividad_id)).map((a) => a.nombre);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  const correr = (f: () => Promise<{ error?: string; version?: string }>) => empezar(async () => { const r = await f(); setError(r.error ?? null); if (r.version) setVersion(r.version); if (!r.error) setAbierto(null); });
  const detalle = [
    p.duracion_meses && p.duracion_meses > 1
      ? `${DURACION[p.duracion_meses] ?? `${p.duracion_meses} meses`}${p.precio != null ? ` (${formatearPesos(Math.round(p.precio / p.duracion_meses))} por mes)` : ""}` : null,
    p.cantidad_clases ? `${p.cantidad_clases} clases` : null,
    p.validez_dias ? `vence a los ${p.validez_dias} días` : null,
    p.max_ingresos_semana ? `${p.max_ingresos_semana} ${p.max_ingresos_semana === 1 ? "vez" : "veces"} por semana` : null,
    p.hora_desde && p.hora_hasta ? `de ${p.hora_desde.slice(0, 5)} a ${p.hora_hasta.slice(0, 5)}` : null,
    nombresIncluye.length ? `solo ${nombresIncluye.join(", ")}` : null,
    matricula ? `matrícula ${formatearPesos(matricula.monto)}${matricula.anual ? " cada año" : " al entrar"}` : null,
    ...resumenAjustes(p.tipo, aj, ajustes, ajustes?.sedes ?? []),
    p.socios_activos ? `${p.socios_activos} socios activos` : null,
  ].filter(Boolean).join(" · ");
  return (
    <li className={d2 ? `d2-pl-card ${p.activo ? "" : "apagada"}` : `tarjeta p-5 ${p.activo ? "" : "opacity-55"}`} data-plan={p.nombre}>
      {d2 && (
        <>
          <div className="d2-pl-cab"><b>{p.nombre}</b><span className="d2-mu">{p.activo ? `${p.socios_activos} socios` : "No se vende"}</span></div>
          <div className="d2-pl-precio"><b>{p.precio != null ? formatearPesos(p.precio) : "Sin precio"}</b><span>{p.tipo === "membresia" ? "por mes" : p.tipo === "pase_diario" ? "por día" : ""}</span></div>
          {lista?.hoy && lista.hoy.variantes.length > 0 && <p className="d2-mu" data-variantes>{resumenVariantes(lista.hoy)}</p>}
          <p className="d2-pl-chips" data-chips-plan>{detalle.split(" · ").filter((d) => d && !/socios activos/.test(d)).map((d) => <span key={d} className="d2-chip">{d}</span>)}</p>
          {p.proximo_precio != null && p.proximo_desde && <p className="d2-pl-prox"><Icono nombre="calendario" /> Desde el {fecha(p.proximo_desde)}: {formatearPesos(p.proximo_precio)}{lista?.proxima?.variantes.length ? ` (${resumenVariantes(lista.proxima)})` : ""}</p>}
        </>
      )}
      {!d2 && <div className="flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-lg">{p.nombre}{!p.activo && <span className="pildora ml-2 text-sm">No se vende</span>}</p>
          {detalle && <p className="texto-suave text-sm">{detalle}</p>}
          {p.descripcion && <p className="texto-tenue text-sm">{p.descripcion}</p>}
          {lista?.hoy && lista.hoy.variantes.length > 0 && <p className="text-sm mt-1" data-variantes>{resumenVariantes(lista.hoy)}</p>}
          {p.proximo_precio != null && p.proximo_desde && <p className="text-sm mt-1" style={{ color: "var(--acento)" }}><Icono nombre="calendario" /> Desde el {fecha(p.proximo_desde)}: {formatearPesos(p.proximo_precio)}{lista?.proxima?.variantes.length ? ` (${resumenVariantes(lista.proxima)})` : ""}</p>}
        </div>
        <p className="numero text-3xl">{p.precio != null ? formatearPesos(p.precio) : "Sin precio"}</p>
      </div>}
      {d2 && !abierto && (
        <div className="d2-pl-acc">
          <button type="button" className="d2-pildora d2-g d2-toque" onClick={() => setAbierto("editar")}><Icono nombre="lapiz" /> Editar</button>
          <button type="button" className="d2-pildora d2-toque d2-pl-pausar" disabled={ocupado} onClick={() => correr(() => activarPlan(p.plan_id, !p.activo))}>{p.activo ? "Pausar" : "Activar"}</button>
          <details className="d2-mas-fila d2-pl-mas" data-mas-plan><summary aria-label={`Más de ${p.nombre}`}><span aria-hidden>···</span></summary>
            <div>
              <button type="button" onClick={() => setAbierto("precio")}>Precios</button>
              {aj && ajustes && <button type="button" data-ajustes-abrir onClick={() => setAbierto("ajustes")}>Ajustes</button>}
              <button type="button" data-vista-abrir onClick={() => setAbierto("vista")}>Cómo lo ve el socio</button>
              <button type="button" data-detalle-plan onClick={() => setAbierto("historial")}>Historial y adelantado</button>
              <button type="button" data-duplicar-plan disabled={ocupado} onClick={() => correr(() => duplicarPlan(p.plan_id))}>Duplicar (queda pausado)</button>
              <button type="button" aria-label={`Subir ${p.nombre}`} disabled={ocupado} onClick={() => correr(() => mover(p.plan_id, -1))}>Subir en la lista</button>
              <button type="button" aria-label={`Bajar ${p.nombre}`} disabled={ocupado} onClick={() => correr(() => mover(p.plan_id, 1))}>Bajar en la lista</button>
            </div>
          </details>
        </div>
      )}
      {!d2 && !abierto && (
        <div className="flex flex-wrap gap-2 mt-4">
          <button type="button" className="boton boton-chico" onClick={() => setAbierto("precio")}><Icono nombre="plata" /> Precios</button>
          <button type="button" className="boton boton-chico" onClick={() => setAbierto("editar")}><Icono nombre="lapiz" /> Editar</button>
          {aj && ajustes && <button type="button" className="boton boton-chico" data-ajustes-abrir onClick={() => setAbierto("ajustes")}><Icono nombre="ajustes" /> Ajustes</button>}
          <button type="button" className="boton boton-chico" data-vista-abrir onClick={() => setAbierto("vista")}><Icono nombre="ojo" /> Cómo lo ve el socio</button>
          <button type="button" className="boton boton-chico" aria-label={`Subir ${p.nombre}`} disabled={ocupado} onClick={() => correr(() => mover(p.plan_id, -1))}><Icono nombre="arriba" /></button>
          <button type="button" className="boton boton-chico" aria-label={`Bajar ${p.nombre}`} disabled={ocupado} onClick={() => correr(() => mover(p.plan_id, 1))}><Icono nombre="abajo" /></button>
          <button type="button" className="boton boton-chico texto-suave" disabled={ocupado} onClick={() => correr(() => activarPlan(p.plan_id, !p.activo))}>{p.activo ? "Dejar de vender" : "Volver a vender"}</button>
        </div>
      )}
      {abierto === "historial" && <HistorialPlan planId={p.plan_id} tipo={p.tipo} puedeDescontar={esDueno} zona={zona} cerrar={() => setAbierto(null)} />}
      {abierto === "precio" && lista && <Precios lista={lista} hoy={hoy} fecha={fecha} cerrar={() => setAbierto(null)} />}
      {abierto === "ajustes" && aj && ajustes && <AjustesDelPlan planId={p.plan_id} tipo={p.tipo} a={aj} r={ajustes} cerrar={() => setAbierto(null)} />}
      {abierto === "vista" && <VistaPrevia nombre={p.nombre} descripcion={p.descripcion} precio={p.precio} cerrar={() => setAbierto(null)}
        detalle={[...detalle.split(" · ").filter((d) => d && !/socios activos/.test(d) && !/no se ve en la página/.test(d))]} />}
      {abierto === "editar" && (
        <form className="grid sm:grid-cols-2 gap-3 mt-4" onSubmit={(e) => {
          e.preventDefault();
          correr(() => editarPlan(p.plan_id, {
            nombre: datos.nombre, descripcion: datos.descripcion,
            ...(p.tipo === "membresia" ? { max_ingresos_semana: datos.veces, hora_desde: datos.desde, hora_hasta: datos.hasta } : {}),
          }, actividades.length ? datos.actividades : undefined,
          p.tipo === "membresia" ? { monto: datos.matricula, anual: datos.matriculaAnual } : undefined, version));
        }}>
          <label className="space-y-1"><span className="etiqueta">Nombre</span><input autoFocus required className="campo" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} /></label>
          {p.tipo === "membresia" && <label className="space-y-1"><span className="etiqueta">Veces por semana (vacío = libre)</span><input type="number" min={1} max={7} className="campo" value={datos.veces} onChange={(e) => setDatos({ ...datos, veces: e.target.value })} /></label>}
          {p.tipo === "membresia" && (
            <fieldset className="sm:col-span-2 space-y-1"><legend className="etiqueta mb-1">Horario en que puede entrar (vacío = todo el día)</legend>
              <div className="flex flex-wrap items-center gap-2">
                <span>De</span><input type="time" className="campo !w-36" aria-label="Horario desde" value={datos.desde} onChange={(e) => setDatos({ ...datos, desde: e.target.value })} />
                <span>a</span><input type="time" className="campo !w-36" aria-label="Horario hasta" value={datos.hasta} onChange={(e) => setDatos({ ...datos, hasta: e.target.value })} />
                {(datos.desde || datos.hasta) && <button type="button" className="boton boton-chico" onClick={() => setDatos({ ...datos, desde: "", hasta: "" })}>Todo el día</button>}
              </div>
            </fieldset>
          )}
          {actividades.length > 0 && (
            <fieldset className="sm:col-span-2 space-y-1"><legend className="etiqueta mb-1">Clases que puede reservar (ninguna tildada = todas)</legend>
              <div className="flex flex-wrap gap-2">
                {actividades.map((a) => {
                  const si = datos.actividades.includes(a.actividad_id);
                  return (
                    <label key={a.actividad_id} className={`boton !min-h-11 cursor-pointer ${si ? "!border-[var(--acento)]" : ""}`}>
                      <input type="checkbox" className="sr-only" checked={si} aria-label={a.nombre}
                        onChange={() => setDatos({ ...datos, actividades: si ? datos.actividades.filter((x) => x !== a.actividad_id) : [...datos.actividades, a.actividad_id] })} />
                      {si ? <><Icono nombre="ok" /> </> : null}<Icono nombre={a.emoji ?? ""} /> {a.nombre}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
          {p.tipo === "membresia" && (
            <fieldset className="sm:col-span-2 space-y-1"><legend className="etiqueta mb-1">Matrícula (vacío = sin matrícula)</legend>
              <div className="flex flex-wrap items-center gap-3">
                <input className="campo !w-40" inputMode="decimal" placeholder="$" aria-label="Matrícula" value={datos.matricula} onChange={(e) => setDatos({ ...datos, matricula: e.target.value })} />
                <label className="flex items-center gap-2 min-h-11"><input type="checkbox" className="w-5 h-5" checked={datos.matriculaAnual} onChange={(e) => setDatos({ ...datos, matriculaAnual: e.target.checked })} />Se vuelve a cobrar cada año</label>
              </div>
            </fieldset>
          )}
          <label className="space-y-1 sm:col-span-2"><span className="etiqueta">Descripción (se ve en la página)</span><input className="campo" value={datos.descripcion} onChange={(e) => setDatos({ ...datos, descripcion: e.target.value })} /></label>
          <p className="text-sm texto-tenue sm:col-span-2">El tipo y la duración no se cambian: cambiarían lo que ya se vendió. Para eso, un plan nuevo.</p>
          <div className="flex gap-2 sm:col-span-2"><button type="submit" className="boton boton-principal" disabled={ocupado}>Guardar</button><button type="button" className="boton" onClick={() => setAbierto(null)}>Cancelar</button></div>
        </form>
      )}
      {error && <p role="alert" className="pildora pildora-rojo mt-3"><Icono nombre="alerta" /> {error}</p>}
    </li>
  );
}

function NuevoPlan() {
  const [tipo, setTipo] = useState("membresia");
  const [meses, setMeses] = useState("1");
  const [abierto, setAbierto] = useState(false);
  // Creado: se cierra el formulario y el plan aparece en su lista.
  const [estado, accion, guardando] = useActionState(async (prev: EstadoNuevoPlan, f: FormData) => {
    const r = await crearPlan(prev, f);
    if (r.ok) { borrarBorradorDe("plan-nuevo"); setAbierto(false); setTipo("membresia"); setMeses("1"); }
    return r;
  }, {});
  // Regla 7: React 19 vacía el formulario después de cada envío; si falló, vuelve lo que se escribió (y lo elegido).
  const v = (c: string) => estado.valores?.[c];
  const errorEn = (c: string) => (estado.error && estado.campo === c ? estado.error : null);
  if (!abierto) return <button type="button" className="boton boton-principal" onClick={() => setAbierto(true)}><Icono nombre="mas" /> Nuevo plan</button>;
  return (
    <form key={estado.ok} action={accion} className="tarjeta p-5 grid sm:grid-cols-2 gap-3">
      <BorradorAutomatico clave="plan-nuevo" />
      <p className="titulo text-2xl sm:col-span-2"><Icono nombre="mas" /> Nuevo plan</p>
      <input type="hidden" name="tipo" value={tipo} />
      {tipo === "membresia" && <input type="hidden" name="duracion_meses" value={meses} />}
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        {Object.entries(TIPO).map(([k, v]) => (
          <label key={k} className={`boton !min-h-11 cursor-pointer ${tipo === k ? "!border-[var(--acento)]" : ""}`}>
            <input type="radio" value={k} checked={tipo === k} onChange={() => setTipo(k)} className="sr-only" /><Icono nombre={v.emoji} /> {v.titulo.replace(/s$/, "").replace("Packs", "Pack")}
          </label>
        ))}
      </div>
      <label className="space-y-1"><span className="etiqueta">Nombre</span><input name="nombre" required autoFocus className="campo" defaultValue={v("nombre")} placeholder={tipo === "pack" ? "Pack 8 clases" : tipo === "pase_diario" ? "Pase diario" : "Pase libre"} /></label>
      <label className="space-y-1"><span className="etiqueta">Precio</span><input name="precio" required inputMode="decimal" className="campo" placeholder="$" defaultValue={v("precio")} aria-invalid={errorEn("precio") ? true : undefined} aria-describedby={errorEn("precio") ? "error-precio" : undefined} />
        {errorEn("precio") && <span id="error-precio" role="alert" className="block text-sm" style={{ color: "var(--rojo)" }}>{errorEn("precio")}</span>}</label>
      {tipo === "membresia" && (
        <fieldset className="space-y-1 sm:col-span-2"><legend className="etiqueta mb-1">Cada cuánto paga</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(DURACION).map(([m, nombre]) => (
              <label key={m} className={`boton !min-h-11 cursor-pointer ${meses === m ? "!border-[var(--acento)]" : ""}`}>
                <input type="radio" value={m} checked={meses === m} onChange={() => setMeses(m)} className="sr-only" />{nombre}
              </label>
            ))}
          </div>
          {meses !== "1" && <p className="text-sm texto-tenue">El precio es el total de los {meses} meses; una cuota cubre los {meses}.</p>}
        </fieldset>
      )}
      {tipo === "membresia" && <label className="space-y-1"><span className="etiqueta">Veces por semana (vacío = libre)</span><input name="max_ingresos_semana" type="number" min={1} max={7} className="campo" defaultValue={v("max_ingresos_semana")} /></label>}
      {tipo === "membresia" && (
        <fieldset className="space-y-1"><legend className="etiqueta mb-1">Horario (vacío = todo el día)</legend>
          <div className="flex items-center gap-2"><input name="hora_desde" type="time" aria-label="Horario desde" className="campo" defaultValue={v("hora_desde")} /><span>a</span><input name="hora_hasta" type="time" aria-label="Horario hasta" className="campo" defaultValue={v("hora_hasta")} /></div>
        </fieldset>
      )}
      {tipo === "membresia" && (
        <fieldset className="space-y-1"><legend className="etiqueta mb-1">Matrícula (vacío = sin matrícula)</legend>
          <div className="flex flex-wrap items-center gap-3">
            <input name="matricula" inputMode="decimal" placeholder="$" aria-label="Matrícula" className="campo !w-40" defaultValue={v("matricula")} />
            <label className="flex items-center gap-2 min-h-11"><input type="checkbox" name="matricula_anual" className="w-5 h-5" defaultChecked={v("matricula_anual") === "on"} />Cada año</label>
          </div>
        </fieldset>
      )}
      {tipo === "pack" && <label className="space-y-1"><span className="etiqueta">Cantidad de clases</span><input name="cantidad_clases" type="number" min={1} required className="campo" defaultValue={v("cantidad_clases")} /></label>}
      {tipo === "pack" && <label className="space-y-1"><span className="etiqueta">Vence a los (días)</span><input name="validez_dias" type="number" min={1} defaultValue={v("validez_dias") ?? 60} className="campo" /></label>}
      <label className="space-y-1 sm:col-span-2"><span className="etiqueta">Descripción (se ve en la página)</span><input name="descripcion" className="campo" defaultValue={v("descripcion")} /></label>
      {estado.error && !estado.campo && <p role="alert" className="pildora pildora-rojo sm:col-span-2"><Icono nombre="alerta" /> {estado.error}</p>}
      <div className="flex gap-2 sm:col-span-2"><button type="submit" disabled={guardando} className="boton boton-principal"><Icono nombre="ok" /> Crear</button><button type="button" className="boton" onClick={() => setAbierto(false)}>Cerrar</button></div>
    </form>
  );
}

export function Editor({ planes, listas, productos, zona, actividades, incluyen, matriculas, stock, ajustes, servicios, d2 = false, parte = "membresias", esDueno = false }: {
  d2?: boolean; parte?: string; esDueno?: boolean;
  planes: Plan[]; listas: Record<string, ListaPrecios>; productos: Producto[]; zona: string; actividades: Actividad[]; incluyen: Record<string, string[]>;
  matriculas: Record<string, Matricula>; stock: Record<string, Stock>; ajustes: AjustesPlanes | null; servicios: Servicio[];
}) {
  // VD-17: subir o bajar un plan dentro de su grupo (mismo tipo y mismo estado); se manda la lista entera en su orden nuevo.
  const mover = async (id: string, delta: -1 | 1) => {
    const yo = planes.find((p) => p.plan_id === id);
    if (!yo) return { error: "Ese plan ya no está" };
    const grupo = planes.filter((p) => p.tipo === yo.tipo && p.activo === yo.activo).map((p) => p.plan_id);
    const i = grupo.indexOf(id), j = i + delta;
    if (j < 0 || j >= grupo.length) return {};
    [grupo[i], grupo[j]] = [grupo[j], grupo[i]];
    let k = 0;
    return ordenarPlanes(planes.map((p) => (p.tipo === yo.tipo && p.activo === yo.activo ? grupo[k++] : p.plan_id)));
  };
  const fecha = (d: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "2-digit", month: "2-digit" }).format(new Date(d));
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date());
  if (d2) {
    const mostrar = parte === "pases" ? planes.filter((p) => p.tipo !== "membresia") : planes.filter((p) => p.tipo === "membresia");
    return (
      <div className="d2-pl-contenido" data-planes-d2>
        {(parte === "membresias" || parte === "pases") && (
          <>
            <NuevoPlan />
            {planes.length === 0 && <p className="d2-mu">Todavía no hay planes. Creá el primero: sin planes no se puede cobrar una cuota ni dar de alta con plan.</p>}
            {planes.length > 0 && mostrar.length === 0 && <p className="d2-mu">No hay {parte === "pases" ? "pases ni packs" : "membresías"} cargados.</p>}
            <ul className="d2-pl-grid">{mostrar.map((p) => <FilaPlan key={p.plan_id} d2 esDueno={esDueno} zona={zona} p={p} lista={listas[p.plan_id]} fecha={fecha} hoy={hoy} actividades={actividades} incluye={incluyen[p.plan_id] ?? []} matricula={matriculas[p.plan_id]} ajustes={ajustes} mover={mover} />)}</ul>
          </>
        )}
        {parte === "productos" && <div className="space-y-12"><Productos productos={productos} stock={stock} /><Servicios servicios={servicios} /></div>}
      </div>
    );
  }
  return (
    <div className="space-y-12">
      <NuevoPlan />
      {planes.length === 0 && <p className="texto-tenue">Todavía no hay planes. Creá el primero: sin planes no se puede cobrar una cuota ni dar de alta con plan.</p>}
      {Object.entries(TIPO).map(([k, v]) => {
        const lista = planes.filter((p) => p.tipo === k);
        if (!lista.length) return null;
        return (
          <section key={k}>
            <h2 className="titulo text-3xl mb-4"><Icono nombre={v.emoji} /> {v.titulo}</h2>
            <ul className="space-y-2">{lista.map((p) => <FilaPlan key={p.plan_id} p={p} lista={listas[p.plan_id]} fecha={fecha} hoy={hoy} actividades={actividades} incluye={incluyen[p.plan_id] ?? []} matricula={matriculas[p.plan_id]} ajustes={ajustes} mover={mover} />)}</ul>
          </section>
        );
      })}
      <Servicios servicios={servicios} />
      <Productos productos={productos} stock={stock} />
    </div>
  );
}
