import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SelectorSede } from "@/components/panel/SelectorSede";
import { fechaHoraHumana, formatearPesos } from "@/lib/formato";
import { Pendiente } from "../../transferencias/Pendiente";
import { intentar } from "@/lib/panel/intentar";
import { llavePrendida } from "@/lib/panel/llaves";
import { sedeActiva } from "@/lib/panel/sede";
import { contextoPanel, exigirRol, exigirSeccion, lectura, rpcLectura, rpcLote } from "@/lib/panel/servidor";
import type { Resumen } from "../acciones";
import { disenoDos } from "@/lib/panel/diseno2";
import { PestanasCaja } from "../PestanasCaja";
import { ReabrirCaja } from "../ReabrirCaja";
import { MEDIOS_PLANILLA, TIPOS, type Planilla } from "../planilla/tipos";
import { Tabla } from "../planilla/Tabla";
import { Icono } from "@/components/ui/Icono";
import type { OperadorActual } from "@/components/panel/BotonPin";
import type { PlataEnJuegoDatos } from "@/components/panel/organizacion/PlataEnJuego";
import "@/components/d2/d2.css";

export const metadata: Metadata = { title: "Números de la caja" };

type Par = { clave: string; monto: number };
type Numeros = {
  desde: string; hasta: string; primer_anio: number | null; entro: number; salio: number;
  antes: { desde: string; hasta: string; entro: number; salio: number };
  por_medio: Par[]; por_tipo: Par[]; paso: "hora" | "dia" | "mes"; serie: Par[];
};
type Turno = { turno_id: string; caja: string; abierto_en: string; cerrado_en: string | null; abierto_por: string | null; cerrado_por: string | null; diferencia: number | null };
type PorAprobar = { pago_id: string; socio_id: string; socio: string; monto: number; descripcion: string | null; informado_en: string };

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const dm = (f: string) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;

function Barras({ titulo, filas, nombre, datos }: { titulo: string; filas: Par[]; nombre: (clave: string) => string; datos: string }) {
  if (filas.length === 0) return null;
  const tope = Math.max(...filas.map((f) => Number(f.monto)), 1);
  return (
    <section className="cja-bloque" data-barras={datos}>
      <h2>{titulo}</h2>
      <ul>{filas.map((f) => (
        <li key={f.clave} data-barra={f.clave}>
          <span>{nombre(f.clave)}</span><i aria-hidden><i style={{ width: `${Math.max((100 * Number(f.monto)) / tope, 1)}%` }} /></i><b>{formatearPesos(f.monto)}</b>
        </li>
      ))}</ul>
    </section>
  );
}

/** Etapa 3 · C: Entró, salió y en el cajón, por medio y por tipo, en el tiempo y contra el período anterior (llave caja_2, dueño y encargado). */
export default async function PaginaNumeros({ searchParams }: { searchParams: Promise<{ sede?: string; desde?: string; hasta?: string; periodo?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "caja");
    exigirRol(panel, ["dueno", "encargado"]);
    if (!(await llavePrendida("caja_2"))) redirect("/panel/caja");
    const { sede, puedeCambiar } = sedeActiva(panel, sp.sede);
    const zona = panel.gimnasio.zona_horaria;
    const diaDe = (m: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date(m));
    const hoy = diaDe(new Date());
    const hasta = sp.hasta && FECHA.test(sp.hasta) && sp.hasta <= hoy ? sp.hasta : hoy;
    const desde = sp.desde && FECHA.test(sp.desde) && sp.desde <= hasta ? sp.desde : sp.periodo === "mes" && !sp.desde ? `${hoy.slice(0, 7)}-01` : hasta;
    const antes = (dias: number) => new Date(Date.parse(`${hoy}T12:00:00Z`) - dias * 86_400_000).toISOString().slice(0, 10);
    const g = { p_gimnasio_id: panel.gimnasio.id };
    const [n, turnos, porAprobar, cajas] = await rpcLote(
      lectura<Numeros>("numeros_caja", { p_sede_id: sede.id, p_desde: desde, p_hasta: hasta }),
      lectura<Turno[]>("historial_caja", { p_sede_id: sede.id, p_limite: 60 }),
      lectura<PorAprobar[] | null>("pagos_por_aprobar", g, true),
      lectura<{ activa: boolean; turno_id: string | null }[]>("cajas_sede", { p_sede_id: sede.id }),
    );
    // En el cajón: lo que tendría que haber ahora en las cajas abiertas de la sede (no depende del período).
    const abiertas = cajas.filter((c) => c.activa && c.turno_id);
    const resumenes = await Promise.all(abiertas.map((c) => rpcLectura<Resumen>("resumen_caja", { p_turno_id: c.turno_id })));
    const enCajon = abiertas.length ? resumenes.reduce((s, r) => s + Number(r.esperado), 0) : null;
    const delPeriodo = turnos.filter((t) => diaDe(t.abierto_en) >= desde && diaDe(t.abierto_en) <= hasta);
    const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
    const vaA = (d: string, h: string) => `/panel/caja/numeros?desde=${d}&hasta=${h}${sp.sede ? `&sede=${sp.sede}` : ""}`;
    const primero = n.primer_anio ?? Number(hoy.slice(0, 4));
    const anios = Array.from({ length: Number(hoy.slice(0, 4)) - primero + 1 }, (_, i) => String(Number(hoy.slice(0, 4)) - i));
    const atajos: [string, string, string][] = [["Hoy", hoy, hoy], ["7 días", antes(6), hoy], ["30 días", antes(29), hoy], ["Este mes", `${hoy.slice(0, 7)}-01`, hoy],
      ...anios.map((a): [string, string, string] => [a, `${a}-01-01`, a === hoy.slice(0, 4) ? hoy : `${a}-12-31`])];
    const contra = (ahora: number, previo: number) => previo > 0 ? `${ahora >= previo ? "+" : "−"}${Math.round((100 * Math.abs(ahora - previo)) / previo)} % contra ${formatearPesos(previo)}` : "Sin datos antes";

    if (await disenoDos()) {
      const [pl, juego, cs, operador] = await rpcLote(
        lectura<Planilla>("planilla_caja", { p_sede_id: sede.id, p_desde: desde, p_hasta: hasta }),
        lectura<PlataEnJuegoDatos | null>("plata_en_juego", g, true),
        lectura<{ caja_id: string; nombre: string; activa: boolean; turno_id: string | null; abierta_en: string | null; abierta_por: string | null }[]>("cajas_sede", { p_sede_id: sede.id }),
        lectura<OperadorActual>("operador_actual", g),
      );
      const actual = cs.find((c) => c.activa && c.turno_id);
      const resumen = actual ? resumenes[abiertas.findIndex((c) => c.turno_id === actual.turno_id)] : null;
      const cuentan = pl.filas.filter((f) => f.cuenta && !f.anulada);
      const cobros = cuentan.filter((f) => f.monto > 0);
      const salidas = cuentan.filter((f) => f.monto < 0);
      const anulado = pl.filas.filter((f) => f.anulada).reduce((n, f) => n + Math.abs(Number(f.monto)), 0);
      const porTipo = new Map<string, number>(); for (const f of cobros) porTipo.set(f.tipo, (porTipo.get(f.tipo) ?? 0) + Number(f.monto));
      const q = sp.sede ? `&sede=${sp.sede}` : "";
      const hoyMes = `${hoy.slice(0, 7)}-01`;
      const modo = desde === hasta ? "dia" : desde === antes(6) ? "semana" : desde === hoyMes ? "mes" : "otro";
      const fp = juego ? Number(juego.vencen_hoy.monto) + Number(juego.deben.monto) : null;
      const horaTxt = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
      const periodo = desde === hasta ? (desde === hoy ? "hoy" : "ese día") : "del período";
      const diasAtras = (d: string) => Math.round((Date.parse(`${hoy}T12:00:00Z`) - Date.parse(`${d}T12:00:00Z`)) / 86_400_000);
      const diaTxt = (d: string) => new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", weekday: "short", day: "2-digit", month: "2-digit" }).format(new Date(`${d}T12:00:00Z`)).replace(",", "");
      return (
        <div className="d2 cja d2-plan-caja" data-d2-pagina data-numeros-d2>
          <header className="d2-cab">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <h1 className="d2-titulo">Caja <Icono nombre="plata" /></h1>
              <PestanasCaja activa={modo === "mes" ? "mes" : "numeros"} sede={sp.sede} ve nueva d2 />
              {modo === "dia" && (
                <span className="d2-dia" data-dia-d2>
                  <Link href={vaA(antes(diasAtras(desde) + 1), antes(diasAtras(desde) + 1))} aria-label="Día anterior" data-dia-anterior>‹</Link>
                  <b>{desde === hoy ? "Hoy · " : ""}{diaTxt(desde)}</b>
                  {desde < hoy ? <Link href={vaA(antes(diasAtras(desde) - 1), antes(diasAtras(desde) - 1))} aria-label="Día siguiente" data-dia-siguiente>›</Link> : <span aria-hidden className="d2-dia-off">›</span>}
                </span>
              )}
            </div>
            <div className="d2-der">
              <nav className="d2-seg" aria-label="Período" data-periodo-d2>
                <Link href={vaA(hoy, hoy)} aria-current={modo === "dia" ? "true" : undefined}>Día</Link>
                <Link href={vaA(antes(6), hoy)} aria-current={modo === "semana" ? "true" : undefined}>Semana</Link>
                <Link href={vaA(hoyMes, hoy)} aria-current={modo === "mes" ? "true" : undefined}>Mes</Link>
              </nav>
              <Link className="d2-pill d2-toque" data-como-va href={`/panel/caja/reporte${sp.sede ? `?sede=${sp.sede}` : ""}`}>Cómo va</Link>
              <Link className="d2-pill d2-toque" data-abrir-planilla href={`/panel/caja/planilla?desde=${desde}&hasta=${hasta}${q}`}>Planilla</Link>
              <a className="d2-pill d2-toque" data-exportar href={`/panel/caja/planilla/exportar?desde=${desde}&hasta=${hasta}${q}`} download>Excel</a>
            </div>
          </header>
          {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/caja/numeros" />}
          {actual && (
            <div className="d2-turno" data-turno-d2>
              <span><i className="cja-punto" aria-hidden /> <b>{actual.nombre} · {sede.nombre}</b>{actual.abierta_en ? <small> abrió {horaTxt(actual.abierta_en)}{resumen ? ` con ${formatearPesos(Number(resumen.monto_inicial))}` : ""}{actual.abierta_por ? ` · ${actual.abierta_por}` : ""}</small> : null}</span>
              <div><Link href={`/panel/caja${sp.sede ? `?sede=${sp.sede}` : ""}`} className="d2-pildora d2-p d2-toque"><Icono nombre="plata" /> Cobrar</Link>
                <Link href={`/panel/caja${sp.sede ? `?sede=${sp.sede}` : ""}`} className="d2-pildora d2-g d2-toque" data-turno-vender><Icono nombre="carrito" /> Vender</Link>
                <Link href={`/panel/caja?accion=plata${q}`} className="d2-pildora d2-g d2-toque" data-turno-plata>± Plata</Link>
                {operador.hay_pines && <Link href={`/panel/pin?volver=${encodeURIComponent("/panel/caja/numeros")}`} className="d2-pildora d2-g d2-toque" data-turno-cambiar><Icono nombre="persona" /> Cambiar</Link>}
                <Link href={`/panel/caja?accion=cerrar${q}`} className="d2-pildora d2-g d2-toque"><Icono nombre="candado" sistema /> Contar y cerrar</Link></div>
            </div>
          )}
          <div className="d2-num3">
            <section className="d2-bigcard" data-entro={n.entro}><h2><Icono nombre="plata" /> Entró {periodo}</h2><em>{cobros.length} cobros</em><b className="d2-v" data-tn="verde">{formatearPesos(n.entro)}</b>
              <ul>{n.por_medio.map((m) => <li key={m.clave}><span>{MEDIOS_PLANILLA[m.clave] ?? m.clave}</span><b>{formatearPesos(m.monto)}</b></li>)}</ul>
              <p className="d2-chips">{[...porTipo].map(([t, v]) => <span key={t} className="d2-chip">{TIPOS[t] ?? t} <em>{formatearPesos(v)}</em></span>)}</p></section>
            <section className="d2-bigcard" data-salio={n.salio}><h2>Salió {periodo}</h2><em>{salidas.length}</em><b className="d2-v" data-tn="rojo">{n.salio > 0 ? "−" : ""}{formatearPesos(n.salio)}</b>
              <ul>{salidas.slice(0, 4).map((f) => <li key={f.id}><span>{f.concepto}{f.quien ? ` · ${f.quien}` : ""}</span><b>{formatearPesos(Math.abs(Number(f.monto)))}</b></li>)}</ul>
              {anulado > 0 && <p className="d2-ln"><span>Anulado {periodo} (no suma)</span><b>{formatearPesos(anulado)}</b></p>}</section>
            <section className="d2-bigcard d2-bigcard-verde" data-en-el-cajon={enCajon ?? ""}><h2>En el cajón tiene que haber</h2><b className="d2-v">{enCajon == null ? "Cerrada" : formatearPesos(enCajon)}</b>
              {resumen && <ul><li><span>Arrancó con</span><b>{formatearPesos(Number(resumen.monto_inicial))}</b></li><li><span>+ efectivo que entró</span><b>{formatearPesos(Number(resumen.efectivo) + Number(resumen.ingresos))}</b></li><li><span>− efectivo que salió</span><b>{formatearPesos(Number(resumen.retiros))}</b></li></ul>}</section>
          </div>
          <div className="d2-planilla-g">
            <div className="d2-planilla-izq"><h2 className="d2-h2">Movimientos</h2><Tabla d2 filas={pl.filas} zona={zona} variosDias={desde !== hasta} /></div>
            <aside className="d2-planilla-der">
              {porAprobar && porAprobar.length > 0 && (
                <section className="d2-caja-bloque" data-por-aprobar={porAprobar.length}><h2>Para aprobar · {porAprobar.length}</h2>
                  <ul className="space-y-2">{porAprobar.slice(0, 4).map((x) => <Pendiente key={x.pago_id} p={x} cuando={fechaHoraHumana(x.informado_en, zona)} />)}</ul>
                  {porAprobar.length > 4 && <Link href="/panel/transferencias" className="d2-mu underline">Ver las {porAprobar.length}</Link>}</section>
              )}
              {juego && fp != null && fp > 0 && (
                <section className="d2-caja-bloque" data-falta-cobrar><h2>Falta cobrar hoy</h2><b className="d2-v2">{formatearPesos(fp)}</b>
                  <p className="d2-mu"><span>{juego.vencen_hoy.cantidad} vencen · {juego.deben.cantidad} deben</span><Link href="/panel/hoy/lista" className="d2-pildora d2-p d2-toque">Ver</Link></p></section>
              )}
              {delPeriodo.length > 0 && (
                <section className="d2-caja-bloque" data-turnos={delPeriodo.length}><h2>Turnos {desde === hasta ? "de hoy" : "del período"}</h2>
                  <ul>{delPeriodo.map((t) => { const dif = t.diferencia == null ? null : Number(t.diferencia); return (
                    <li key={t.turno_id} className="d2-ln"><span>{desde === hasta ? "" : `${dm(diaDe(t.abierto_en))} · `}{t.abierto_por ?? t.caja} · {t.caja}</span>
                      <b data-tn={!t.cerrado_en ? "gris" : dif === 0 ? "verde" : "amarillo"}>{!t.cerrado_en ? "Abierto" : dif == null ? "Sin contar" : dif === 0 ? <>Cuadró <Icono nombre="ok" /></> : dif > 0 ? `Sobraron ${formatearPesos(dif)}` : `Faltaron ${formatearPesos(-dif)}`}</b></li>); })}</ul></section>
              )}
            </aside>
          </div>
        </div>
      );
    }
    return (
      <div className="d2 cja" data-d2-pagina>
        <header className="d2-cab">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h1 className="d2-titulo">Caja</h1>
            <PestanasCaja activa="numeros" sede={sp.sede} ve nueva d2={await disenoDos()} />
          </div>
        </header>
        {puedeCambiar && <SelectorSede sedes={panel.sedes} actual={sede.id} ruta="/panel/caja/numeros" />}
        <form className="flex flex-wrap items-end gap-2" action="/panel/caja/numeros" data-periodo>
          {atajos.map(([t, d, h]) => <Link key={t} href={vaA(d, h)} className="pestana" aria-current={desde === d && hasta === h ? "page" : undefined}>{t}</Link>)}
          {sp.sede && <input type="hidden" name="sede" value={sp.sede} />}
          <label className="text-sm">Desde <input type="date" name="desde" defaultValue={desde} max={hoy} className="campo !min-h-11 !w-auto" /></label>
          <label className="text-sm">Hasta <input type="date" name="hasta" defaultValue={hasta} max={hoy} className="campo !min-h-11 !w-auto" /></label>
          <button type="submit" className="boton !min-h-11">Ver</button>
        </form>

        <div className="cja-grandes">
          <section className="cja-bloque" data-entro={n.entro}><h2>Entró</h2><b>{formatearPesos(n.entro)}</b><small>{contra(Number(n.entro), Number(n.antes.entro))} ({dm(n.antes.desde)} a {dm(n.antes.hasta)})</small></section>
          <section className="cja-bloque" data-salio={n.salio}><h2>Salió</h2><b>{formatearPesos(n.salio)}</b><small>{contra(Number(n.salio), Number(n.antes.salio))}</small></section>
          <section className="cja-bloque" data-en-el-cajon={enCajon ?? ""}><h2>En el cajón</h2><b>{enCajon == null ? "Cerrada" : formatearPesos(enCajon)}</b><small>Ahora. En el período quedó {formatearPesos(Number(n.entro) - Number(n.salio))}</small></section>
        </div>

        {porAprobar && porAprobar.length > 0 && (
          <section className="cja-bloque" data-por-aprobar={porAprobar.length}>
            <h2>Transferencias para aprobar · {porAprobar.length}</h2>
            {/* El comprobante se ve y se aprueba acá mismo: es la misma tarjeta de Transferencias. */}
            <ul className="cja-aprobar">{porAprobar.slice(0, 10).map((x) => <Pendiente key={x.pago_id} p={x} cuando={fechaHoraHumana(x.informado_en, zona)} />)}</ul>
            {porAprobar.length > 10 && <Link href="/panel/transferencias" className="boton !min-h-11 self-start">Ver las {porAprobar.length}</Link>}
          </section>
        )}

        <Barras datos="serie" titulo={n.paso === "hora" ? "Por hora" : n.paso === "dia" ? "Por día" : "Por mes"} filas={n.serie}
          nombre={(k) => (n.paso === "hora" ? `${k} h` : n.paso === "dia" ? dm(k) : `${MESES[Number(k.slice(5, 7)) - 1]} ${k.slice(0, 4)}`)} />
        <div className="cja-dos">
          <Barras datos="medio" titulo="Por medio" filas={n.por_medio} nombre={(k) => MEDIOS_PLANILLA[k] ?? k} />
          <Barras datos="tipo" titulo="Por tipo" filas={n.por_tipo} nombre={(k) => TIPOS[k] ?? k} />
        </div>

        {delPeriodo.length > 0 && (
          <section className="cja-bloque" data-turnos={delPeriodo.length}>
            <h2>Turnos del período</h2>
            <ul>{delPeriodo.map((t) => {
              const dif = t.diferencia == null ? null : Number(t.diferencia);
              return (
                <li key={t.turno_id}>
                  <span>{desde === hasta ? "" : `${dm(diaDe(t.abierto_en))} · `}{t.caja} · {hora(t.abierto_en)}{t.cerrado_en ? ` a ${hora(t.cerrado_en)}` : ""}{t.abierto_por ? ` · ${t.abierto_por}` : ""}</span>
                  {t.cerrado_en && <ReabrirCaja turnoId={t.turno_id} />}
                  <span className={`pildora ${!t.cerrado_en ? "pildora-azul" : dif == null || dif !== 0 ? "pildora-amarillo" : "pildora-verde"}`}>
                    {!t.cerrado_en ? "Abierta" : dif == null ? "Sin contar" : dif === 0 ? "Justo" : dif > 0 ? `Sobraron ${formatearPesos(dif)}` : `Faltaron ${formatearPesos(-dif)}`}
                  </span>
                </li>
              );
            })}</ul>
          </section>
        )}
      </div>
    );
  });
}
