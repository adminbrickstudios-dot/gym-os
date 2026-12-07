// Ítem 9 (2/12) · Registro de caja: cada movimiento (cobro, ingreso, retiro, apertura y cierre) con quién, qué, cuánto, cuándo y de qué
// socio. Filtros por días, qué y quién, en la dirección (GET, sin JS). Lo arma la base (registro_caja); dueño y encargado.
import type { Metadata } from "next";
import { Encabezado } from "@/components/panel/Marco";
import { NombreSocio } from "@/components/panel/NombreSocio";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, exigirSeccion, lectura, rpcLote } from "@/lib/panel/servidor";
import { fechaHoraHumana, formatearPesos } from "@/lib/formato";
import { Vacio } from "@/components/ui/Vacio";
import { PestanasCaja } from "../PestanasCaja";

export const metadata: Metadata = { title: "Registro de caja" };

type Mov = { en: string; que: string; medio: string; monto: number; estado: string | null; quien_id: string | null; quien: string | null; caja: string | null;
  socio_id: string | null; socio: string | null; detalle: string | null };
const QUE: Record<string, string> = { cobro: "Cobro", ingreso: "Ingreso", retiro: "Retiro", apertura: "Apertura", cierre: "Cierre" };
const MEDIO: Record<string, string> = { efectivo: "Efectivo", transferencia: "Transferencia", debito: "Débito", credito: "Crédito", mercadopago: "Mercado Pago", cuenta_corriente: "A cuenta" };
const fecha = (x?: string) => (/^\d{4}-\d{2}-\d{2}$/.test(x ?? "") ? x! : null);

export default async function RegistroCaja({ searchParams }: { searchParams: Promise<{ desde?: string; hasta?: string; que?: string; quien?: string; sede?: string }> }) {
  const sp = await searchParams;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirSeccion(panel, "caja");
    exigirRol(panel, ["dueno", "encargado"]);
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria }).format(new Date());
    const desde = fecha(sp.desde) ?? hoy, hasta = fecha(sp.hasta) ?? hoy;
    const que = sp.que && QUE[sp.que] ? sp.que : null;
    const quien = /^[0-9a-f-]{36}$/.test(sp.quien ?? "") ? sp.quien! : null;
    const [movs, todos] = await rpcLote(
      lectura<Mov[]>("registro_caja", { p_gimnasio_id: panel.gimnasio.id, p_desde: desde, p_hasta: hasta, p_que: que, p_quien: quien }),
      lectura<Mov[]>("registro_caja", { p_gimnasio_id: panel.gimnasio.id, p_desde: desde, p_hasta: hasta, p_que: null, p_quien: null }),
    );
    const personas = [...new Map(todos.filter((m) => m.quien_id && m.quien).map((m) => [m.quien_id!, m.quien!])).entries()];
    return (
      <>
        <Encabezado icono="buscar" titulo="Registro de caja" volver={{ href: "/panel/caja", texto: "Caja" }} volverAlOrigen
          bajada="Cada movimiento con quién, qué, cuánto, cuándo y de qué socio." />
        <PestanasCaja activa="registro" sede={sp.sede} ve />
        <form className="tarjeta p-4 mb-5 grid gap-3 sm:grid-cols-5 items-end" data-filtros-registro>
          <label className="space-y-1"><span className="etiqueta">Desde</span><input type="date" name="desde" defaultValue={desde} className="campo" /></label>
          <label className="space-y-1"><span className="etiqueta">Hasta</span><input type="date" name="hasta" defaultValue={hasta} className="campo" /></label>
          <label className="space-y-1"><span className="etiqueta">Qué</span>
            <select name="que" defaultValue={que ?? ""} className="campo"><option value="">Todo</option>{Object.entries(QUE).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <label className="space-y-1"><span className="etiqueta">Quién</span>
            <select name="quien" defaultValue={quien ?? ""} className="campo"><option value="">Todos</option>{personas.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></label>
          <button className="boton boton-principal">Filtrar</button>
          <a className="boton sm:col-span-5 justify-self-start" download data-exportar-registro
            href={`/panel/caja/registro/exportar?${new URLSearchParams({ desde, hasta, ...(que ? { que } : {}), ...(quien ? { quien } : {}) })}`}>Exportar lo filtrado</a>
        </form>
        {movs.length === 0 ? <Vacio icono="buscar" titulo="Nada en esos días">Probá con otras fechas o sacá el filtro.</Vacio> : (
          <ul className="space-y-2" data-registro={movs.length}>
            {movs.map((m, i) => (
              <li key={`${m.en}-${i}`} className="tarjeta px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1" data-movimiento={m.que}>
                <span className="texto-suave text-sm w-28 flex-none tabular-nums">{fechaHoraHumana(m.en, panel.gimnasio.zona_horaria)}</span>
                <span className="pildora flex-none">{QUE[m.que] ?? m.que}{m.que === "cobro" && MEDIO[m.medio] ? ` · ${MEDIO[m.medio]}` : ""}{m.estado === "sin_contar" ? " · sin contar" : m.estado === "sola" ? " · sola" : ""}</span>
                <span className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">
                  {m.socio_id && m.socio ? <NombreSocio id={m.socio_id}>{m.socio}</NombreSocio> : null}
                  {m.detalle ? <span className="texto-suave">{m.socio ? " · " : ""}{m.detalle}</span> : null}
                  <span className="block text-sm texto-tenue">{m.quien ?? "El sistema"}{m.caja ? ` · ${m.caja}` : ""}</span>
                </span>
                <span className={`numero text-xl ${m.que === "retiro" ? "texto-suave" : ""}`}>{m.que === "retiro" ? "−" : ""}{formatearPesos(m.monto)}</span>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  });
}
