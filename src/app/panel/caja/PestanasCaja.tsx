// Ítem 9 (2/12): Caja en pestañas — Hoy (el turno de ahora), Turnos anteriores, Cierre del día y Registro. Links comunes del servidor
// (sin JS en el navegador); la pestaña vive en la dirección, así andan Atrás y los links. La recepción solo ve Hoy (arqueo ciego).
import Link from "next/link";
import { Icono } from "@/components/ui/Icono";

const PESTANAS = [
  ["hoy", "/panel/caja", "plata", "Hoy"], ["historial", "/panel/caja/historial", "grilla", "Turnos anteriores"],
  ["reporte", "/panel/caja/reporte", "lista", "Cierre del día"], ["registro", "/panel/caja/registro", "buscar", "Registro"],
] as const;

/** Caja nueva (llave caja_2): Cobrar y vender y Planilla primero; la recepción ve esas dos (carga, sin totales). */
const NUEVAS = [["hoy", "/panel/caja", "plata", "Cobrar y vender"], ["planilla", "/panel/caja/planilla", "grilla", "Planilla"]] as const;

export function PestanasCaja({ activa, sede, ve, nueva = false }: { activa: (typeof PESTANAS)[number][0] | "planilla" | "numeros"; sede?: string; ve: boolean; nueva?: boolean }) {
  if (!ve && !nueva) return null;
  const lista = nueva ? [...NUEVAS, ...(ve ? [["numeros", "/panel/caja/numeros", "lista", "Números"] as const, ...PESTANAS.slice(1)] : [])] : PESTANAS;
  return (
    <nav className="pestanas mb-5" aria-label="Caja" data-pestanas-caja>
      {lista.map(([clave, ruta, icono, texto]) => (
        <Link key={clave} href={`${ruta}${sede ? `?sede=${sede}` : ""}`} className="pestana" aria-current={activa === clave ? "page" : undefined} data-pestana-caja={clave}>
          <Icono nombre={icono} /> {texto}
        </Link>
      ))}
    </nav>
  );
}
