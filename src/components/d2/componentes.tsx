// Diseño 2 · componentes reutilizables (Inicio, Entrada y lo que venga: Caja, Socios…). Sin estado: sirven en servidor y en cliente.
// Los valores salen de d2.css (copiados del molde); acá no hay ningún color ni medida.
import type { ReactNode } from "react";
import Link from "@/components/Enlace";
import "./d2.css";

export type TonoEtiqueta = "verde" | "amarillo" | "rojo" | "azul" | "nuevo";
/** Las etiquetas de estado de la puerta. El tono sale del resultado que ya calculó la base; acá solo se elige cómo se ve. */
export const ETIQUETAS = {
  al_dia: { texto: "AL DÍA", tono: "verde" }, vence: { texto: "VENCE MAÑANA", tono: "amarillo" }, no_paso: { texto: "NO PASÓ", tono: "rojo" },
  pase_diario: { texto: "PASE DIARIO", tono: "azul" }, dejo_pasar: { texto: "DEJÓ PASAR", tono: "amarillo" }, nuevo: { texto: "NUEVO", tono: "nuevo" },
} as const satisfies Record<string, { texto: string; tono: TonoEtiqueta }>;
export type ClaveEtiqueta = keyof typeof ETIQUETAS;

export function EtiquetaEstado({ clave, texto }: { clave: ClaveEtiqueta; texto?: string }) {
  const e = ETIQUETAS[clave];
  return <span className="d2-etq" data-tono={e.tono} data-etiqueta={clave}>{texto ?? e.texto}</span>;
}

export function TarjetaNumero({ etiqueta, valor, sub, tono, atencion = false, href, color, clave }: { etiqueta: ReactNode; valor: ReactNode; sub?: ReactNode; tono?: "verde" | "amarillo" | "rojo"; atencion?: boolean; href?: string; color?: string; clave?: string }) {
  const cuerpo = (
    <>
      <div className="d2-l">{etiqueta}</div>
      <div className="d2-v" style={{ color: color ?? (tono ? `var(--d2-${tono === "verde" ? "ve" : tono === "rojo" ? "ro" : "am"})` : undefined) }}>{valor}</div>
      {sub != null && <div className="d2-s">{sub}</div>}
    </>
  );
  const clase = `d2-numero d2-toque ${atencion ? "d2-am" : ""}`;
  return href ? <Link href={href} className={clase} data-tarjeta-numero data-numero={clave}>{cuerpo}</Link> : <div className={clase} data-tarjeta-numero data-numero={clave}>{cuerpo}</div>;
}

export function ChipConNumero({ children, n, activo, onClick }: { children: ReactNode; n?: number; activo?: boolean; onClick?: () => void }) {
  return <button type="button" className="d2-chip d2-toque" aria-pressed={!!activo} onClick={onClick}>{children}{n != null && <em>{n}</em>}</button>;
}

/** variante: "p" = principal (acento), "g" = gris, "borde" = solo borde. */
export function BotonPildora({ children, variante = "borde", onClick, href, disabled, tipo = "button", ...resto }: { children: ReactNode; variante?: "p" | "g" | "borde" | "editar"; onClick?: () => void; href?: string; disabled?: boolean; tipo?: "button" | "submit" } & Record<`data-${string}`, string | undefined>) {
  const clase = `d2-pildora d2-toque ${variante === "p" ? "d2-p" : variante === "g" ? "d2-g" : variante === "editar" ? "d2-editar" : ""}`;
  if (href) return <Link href={href} className={clase} {...resto}>{children}</Link>;
  return <button type={tipo} className={clase} onClick={onClick} disabled={disabled} {...resto}>{children}</button>;
}

/** Una fila de "Para hacer hoy": tilde, ícono, quién y por qué, monto y el botón directo. */
export function FilaTarea({ icono, nombre, motivo, monto, accion, hecha = false, dato }: { dato?: string; icono: ReactNode; nombre: ReactNode; motivo?: ReactNode; monto?: ReactNode; accion?: ReactNode; hecha?: boolean }) {
  return (
    <div className="d2-fila" data-fila-tarea data-hacer={dato} data-hecha={hecha ? "si" : "no"}>
      <span className="d2-cb" aria-hidden />
      <span aria-hidden>{icono}</span>
      <span className="d2-tx"><b>{nombre}</b> {motivo != null && <span>{motivo}</span>}</span>
      <span className="d2-m">{monto ?? "—"}</span>
      {accion}
    </div>
  );
}

/** El bloque con título (Big Shoulders) y su contenido. */
export function Seccion({ titulo, aparte, derecha, children, crece = false }: { titulo: ReactNode; aparte?: ReactNode; derecha?: ReactNode; children: ReactNode; crece?: boolean }) {
  return (
    <section className="d2-caja" style={crece ? { flex: 1 } : undefined} data-seccion-d2>
      <div className="d2-tt"><h2>{titulo}{aparte}</h2>{derecha != null && <span>{derecha}</span>}</div>
      {children}
    </section>
  );
}
