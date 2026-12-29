// Ítem 9 (2/12): Caja en pestañas — Hoy (el turno de ahora), Turnos anteriores, Cierre del día y Registro. Links comunes del servidor
// (sin JS en el navegador); la pestaña vive en la dirección, así andan Atrás y los links. La recepción solo ve Hoy (arqueo ciego).
import Link from "@/components/Enlace";
import { Icono } from "@/components/ui/Icono";

const PESTANAS = [
  ["hoy", "/panel/caja", "plata", "Hoy"], ["historial", "/panel/caja/historial", "grilla", "Turnos anteriores"],
  ["reporte", "/panel/caja/reporte", "lista", "Cierre del día"], ["registro", "/panel/caja/registro", "buscar", "Registro"],
] as const;

/** Caja nueva (llave caja_2): Cobrar y vender y Planilla primero; la recepción ve esas dos (carga, sin totales). */
const NUEVAS = [["hoy", "/panel/caja", "plata", "Cobrar y vender"], ["planilla", "/panel/caja/planilla", "grilla", "Planilla"]] as const;
/** Diseño 2 (caja-planilla.png): tres pestañas; lo demás (turnos anteriores, cierre del día, registro) en «Más». */
const D2_MAS = [["historial", "/panel/caja/historial", "Turnos anteriores"], ["reporte", "/panel/caja/reporte", "Cierre del día"], ["registro", "/panel/caja/registro", "Registro"]] as const;

type Clave = (typeof PESTANAS)[number][0] | "planilla" | "numeros" | "mes";

export function PestanasCaja({ activa, sede, ve, nueva = false, d2 = false }: { activa: Clave; sede?: string; ve: boolean; nueva?: boolean; d2?: boolean }) {
  if (!ve && !nueva) return null;
  const q = sede ? `?sede=${sede}` : "";
  if (d2 && nueva) {
    // Molde caja-simple: Cobrar y vender · Lo de hoy · El mes. La Planilla se abre desde «Lo de hoy»; la recepción (sin totales) solo tiene la planilla de carga.
    const tres = (ve
      ? [["hoy", "/panel/caja", "Cobrar y vender"], ["numeros", "/panel/caja/numeros", "Lo de hoy"], ["mes", "/panel/caja/numeros?periodo=mes", "El mes"]]
      : [["hoy", "/panel/caja", "Cobrar y vender"], ["planilla", "/panel/caja/planilla", "Planilla"]]) as readonly (readonly [Clave, string, string])[];
    const marcada = (clave: Clave) => activa === clave || (clave === "numeros" && activa === "planilla");
    const juntar = (ruta: string) => (q ? `${ruta}${ruta.includes("?") ? "&" : "?"}sede=${sede}` : ruta);
    return (
      <nav className="d2-tabsc" aria-label="Caja" data-pestanas-caja>
        {tres.map(([clave, ruta, texto]) => (
          <Link key={clave} href={juntar(ruta)} aria-current={marcada(clave) ? "page" : undefined} data-pestana-caja={clave}>{texto}</Link>
        ))}
        {ve && (
          <details className="d2-tabsc-mas" data-pestana-caja="mas">
            <summary aria-label="Más de la caja">⋯</summary>
            <div>{D2_MAS.map(([clave, ruta, texto]) => <Link key={clave} href={`${ruta}${q}`} aria-current={activa === clave ? "page" : undefined} data-pestana-caja={clave}>{texto}</Link>)}</div>
          </details>
        )}
      </nav>
    );
  }
  const lista = nueva ? [...NUEVAS, ...(ve ? [["numeros", "/panel/caja/numeros", "lista", "Números"] as const, ...PESTANAS.slice(1)] : [])] : PESTANAS;
  return (
    <nav className="pestanas mb-5" aria-label="Caja" data-pestanas-caja>
      {lista.map(([clave, ruta, icono, texto]) => (
        <Link key={clave} href={`${ruta}${q}`} className="pestana" aria-current={activa === clave ? "page" : undefined} data-pestana-caja={clave}>
          <Icono nombre={icono} /> {texto}
        </Link>
      ))}
    </nav>
  );
}
