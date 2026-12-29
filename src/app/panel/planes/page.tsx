import type { Metadata } from "next";
import Link from "@/components/Enlace";
import { intentar } from "@/lib/panel/intentar";
import { contextoPanel, exigirRol, fijo, lectura, lecturaPorCada, rpcLote } from "@/lib/panel/servidor";
import { Aumento } from "./aumento/Aumento";
import type { AumentoHecho } from "./acciones";
import "@/components/d2/d2.css";
import { Editor, type Actividad, type Matricula, type Plan, type Producto } from "./Editor";
import type { ListaPrecios } from "./Precios";
import type { AjustesPlanes, Convenio, Servicio, Stock } from "./acciones";
import { Convenios } from "./Convenios";
import { PlanesPrivados, type DatosPlanesPrivados } from "./PlanesPrivados";
import { Icono } from "@/components/ui/Icono";
import { MenuLista } from "@/components/d2/MenuLista";

export const metadata: Metadata = { title: "Planes y precios" };

export default async function Planes({ searchParams }: { searchParams: Promise<{ privado_para?: string; parte?: string }> }) {
  const sp = await searchParams;
  const para = /^[0-9a-f-]{36}$/.test(sp.privado_para ?? "") ? sp.privado_para! : null;
  return intentar(async () => {
    const panel = await contextoPanel();
    exigirRol(panel, ["dueno", "encargado"]);
    // Qué clases incluye cada plan (PLA-2): solo si el gimnasio usa clases.
    const conClases = !panel.secciones_apagadas.includes("clases");
    // E8: todo en UN viaje a la base (lote_lecturas). La lista de precios de cada plan (general, por medio y por día: PLA-5) sale en el mismo viaje, una por plan.
    const [planes, productos, matriculas, stock, convenios, ajustes, servicios, listas, actividadesTodas, incluyen, privados, cfgAumento, hechosAumento] = await rpcLote(
      lectura<Plan[]>("planes_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<Producto[]>("productos_mostrador", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<Record<string, Matricula>>("matriculas_planes", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<Record<string, Stock>>("stock_productos", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<Convenio[]>("convenios_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<AjustesPlanes>("ajustes_planes", { p_gimnasio_id: panel.gimnasio.id }),
      lectura<Servicio[]>("servicios_gimnasio", { p_gimnasio_id: panel.gimnasio.id }),
      lecturaPorCada<ListaPrecios>("lista_precios_plan", 0, "plan_id", "p_plan_id"),
      conClases ? lectura<Actividad[]>("actividades_gimnasio", { p_gimnasio_id: panel.gimnasio.id }) : fijo<Actividad[]>([]),
      conClases ? lectura<Record<string, string[]>>("actividades_por_plan", { p_gimnasio_id: panel.gimnasio.id }) : fijo<Record<string, string[]>>({}),
      // Ítem 11: los planes privados (con la llave algo_especial; tolerante: contra una base sin la función, no se muestra).
      lectura<DatosPlanesPrivados | null>("planes_privados", { p_gimnasio_id: panel.gimnasio.id, p_socio_id: para }, true),
      // «Subir precios» (solo en Membresías y Pases): en el mismo viaje, no uno aparte.
      sp.parte === "productos" ? fijo<{ aviso_dias: number } | null>(null) : lectura<{ aviso_dias: number } | null>("config_aumento", { p_gimnasio_id: panel.gimnasio.id }, true),
      sp.parte === "productos" ? fijo<AumentoHecho[] | null>(null) : lectura<AumentoHecho[] | null>("aumentos_hechos", { p_gimnasio_id: panel.gimnasio.id }, true),
    );
    const actividades = actividadesTodas.filter((a) => a.activa);
    // Diseño 2 (molde planes-referencia): partes arriba con su cuenta, los planes en tarjetas y «Subir precios» al costado.
    const parte = ["membresias", "pases", "productos"].includes(sp.parte ?? "") ? sp.parte! : "membresias";
    const conPrecio = planes.filter((x) => x.activo && x.precio != null);
    const aumento = conPrecio.length > 0 && parte !== "productos" && cfgAumento && hechosAumento ? ([cfgAumento, hechosAumento] as const) : null;
    const zona = panel.gimnasio.zona_horaria;
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date());
    const sugerido = (() => { if (!aumento) return hoy; const [a, m, d] = hoy.split("-").map(Number); const piso = new Date(Date.UTC(a, m - 1, d + aumento[0].aviso_dias));
      return new Date(Date.UTC(piso.getUTCFullYear(), piso.getUTCMonth() + (piso.getUTCDate() > 1 ? 1 : 0), 1)).toISOString().slice(0, 10); })();
    const partes = [["membresias", "Membresías", planes.filter((x) => x.tipo === "membresia").length], ["pases", "Pases y packs", planes.filter((x) => x.tipo !== "membresia").length], ["productos", "Productos", productos.length]] as const;
    return (
      <div className="d2 d2-planes" data-d2-pagina data-planes-pagina>
        <header className="d2-cab">
          <div className="flex flex-wrap items-center gap-3 min-w-0"><h1 className="d2-titulo">Planes y precios <Icono nombre="etiqueta" /></h1></div>
          <div className="d2-der">
            <Link href="/panel/cupones" className="d2-pildora d2-g d2-toque" data-ir-cupones><Icono nombre="etiqueta" /> Promos y cupones</Link>
            {conPrecio.length > 0 && <Link href="/panel/planes/aumento" className="d2-pildora d2-g d2-toque"><Icono nombre="tendencia" /> Subir precios</Link>}
            {["dueno", "encargado"].includes(panel.yo.rol) && <MenuLista tipo="planes" />}
          </div>
        </header>
        <nav className="d2-chips d2-pl-partes" aria-label="Partes de planes y precios" data-pestanas-planes>
          {partes.map(([k, t, n]) => <Link key={k} href={k === "membresias" ? "/panel/planes" : `/panel/planes?parte=${k}`} className="d2-chip" aria-current={parte === k ? "page" : undefined}>{t} <em>{n}</em></Link>)}
          <Link href="/panel/cupones" className="d2-chip">Promos</Link>
        </nav>
        <div className={aumento ? "d2-pl-pos" : ""}>
          <Editor d2 parte={parte} planes={planes} listas={listas} actividades={actividades} incluyen={incluyen} matriculas={matriculas} stock={stock} productos={productos} ajustes={ajustes} servicios={servicios} zona={zona} esDueno={panel.yo.rol === "dueno"} />
          {aumento && <aside className="d2-pl-lado" data-subir-precios><h2 className="d2-h2">Subir precios <Icono nombre="tendencia" /></h2>
            <Aumento planes={planes.filter((x) => x.activo)} hoy={hoy} sugerido={sugerido} zona={zona} gimnasio={panel.gimnasio.nombre} avisoDias={aumento[0].aviso_dias} esDueno={panel.yo.rol === "dueno"} hechos={aumento[1]} /></aside>}
        </div>
        {privados && <PlanesPrivados datos={privados} puede={panel.yo.rol === "dueno"} />}
        <Convenios convenios={convenios} />
      </div>
    );
  });
}
