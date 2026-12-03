// Ítem 9 (2/12): Caja en pestañas — Hoy (el turno de ahora), Turnos anteriores, Cierre del día y Registro. Links comunes del servidor
// (sin JS en el navegador); la pestaña vive en la dirección, así andan Atrás y los links. La recepción solo ve Hoy (arqueo ciego).
import Link from "next/link";
import { Icono } from "@/components/ui/Icono";

const PESTANAS = [
  ["hoy", "/panel/caja", "plata", "Hoy"], ["historial", "/panel/caja/historial", "grilla", "Turnos anteriores"],
  ["reporte", "/panel/caja/reporte", "lista", "Cierre del día"], ["registro", "/panel/caja/registro", "buscar", "Registro"],
] as const;

export function PestanasCaja({ activa, sede, ve }: { activa: (typeof PESTANAS)[number][0]; sede?: string; ve: boolean }) {
  if (!ve) return null;
  return (
    <nav className="pestanas mb-5" aria-label="Caja" data-pestanas-caja>
      {PESTANAS.map(([clave, ruta, icono, texto]) => (
        <Link key={clave} href={`${ruta}${sede ? `?sede=${sede}` : ""}`} className="pestana" aria-current={activa === clave ? "page" : undefined} data-pestana-caja={clave}>
          <Icono nombre={icono} /> {texto}
        </Link>
      ))}
    </nav>
  );
}
