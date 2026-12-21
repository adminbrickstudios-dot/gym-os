"use client";
// Etapa 3 · B.1: la tabla de movimientos. Se ordena, se filtra por tipo, se busca y suma lo que se ve. Sin viajes: todo sobre las filas que ya vinieron.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Notas } from "@/components/panel/Notas";
import { formatearPesos } from "@/lib/formato";
import { Icono } from "@/components/ui/Icono";
import { MEDIOS_PLANILLA, TIPOS, type Fila } from "./tipos";

/** Diseño 2: el ícono del concepto en cada renglón (el molde lo muestra antes del texto). */
const ICONO_TIPO: Record<string, string> = { cuota: "calendario", pase: "ticket", pack: "ticket", producto: "carrito", matricula: "estrella", adicional: "mas", otro: "lista", retiro: "menos", ingreso: "mas" };

const sinTildes = (s: string) => s.toLocaleLowerCase("es").normalize("NFD").replace(/[̀-ͯ]/g, "");
const COLUMNAS = [["en", "Hora"], ["tipo", "Tipo"], ["concepto", "Concepto"], ["socio", "Socio"], ["medio", "Medio"], ["monto", "Monto"], ["quien", "Quién"]] as const;
type Columna = (typeof COLUMNAS)[number][0];

export function Tabla({ filas, zona, variosDias, d2 = false }: { filas: Fila[]; zona: string; variosDias: boolean; d2?: boolean }) {
  const router = useRouter();
  const [anotando, setAnotando] = useState<string | null>(null);
  const [tipo, setTipo] = useState("");
  const [texto, setTexto] = useState("");
  const [orden, setOrden] = useState<{ col: Columna; asc: boolean }>({ col: "en", asc: false });
  const hora = useMemo(() => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...(variosDias ? { day: "2-digit", month: "2-digit" } : {}) }), [zona, variosDias]);
  const vistas = useMemo(() => {
    const q = sinTildes(texto.trim());
    return filas
      .filter((f) => (!tipo || f.tipo === tipo) && (!q || sinTildes(`${f.concepto} ${f.notas.join(" ")} ${f.socio ?? ""} ${f.quien ?? ""} ${MEDIOS_PLANILLA[f.medio ?? ""] ?? ""}`).includes(q)))
      .sort((a, b) => {
        const x = a[orden.col] ?? "", y = b[orden.col] ?? "";
        const n = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "es");
        return orden.asc ? n : -n;
      });
  }, [filas, tipo, texto, orden]);
  const suman = vistas.filter((f) => f.cuenta);
  const entro = suman.reduce((n, f) => n + (f.monto > 0 ? Number(f.monto) : 0), 0);
  const salio = suman.reduce((n, f) => n + (f.monto < 0 ? -Number(f.monto) : 0), 0);
  const tipos = [...new Set(filas.map((f) => f.tipo))];
  const cuantos = (t: string) => filas.filter((f) => f.tipo === t).length;
  const anuladas = filas.filter((f) => f.anulada).length;

  return (
    <section className={d2 ? "cja-planilla cja-planilla-d2" : "cja-planilla"} data-planilla>
      <div className="flex flex-wrap gap-2">
        <input className="campo !min-h-11 flex-1 min-w-40" type="search" aria-label="Buscar en la planilla" placeholder="Buscar concepto, socio o quién…" value={texto} onChange={(e) => setTexto(e.target.value)} />
        {d2 ? (
          <div className="d2-chips" role="group" aria-label="Filtrar por tipo" data-filtros-planilla>
            <button type="button" className="d2-chip" aria-pressed={tipo === ""} onClick={() => setTipo("")}>Todo <em>{filas.length}</em></button>
            {tipos.map((x) => <button key={x} type="button" className="d2-chip" aria-pressed={tipo === x} onClick={() => setTipo(tipo === x ? "" : x)}>{TIPOS[x] ?? x} <em>{cuantos(x)}</em></button>)}
            {anuladas > 0 && <span className="d2-chip" data-anuladas>Anulados <em>{anuladas}</em></span>}
          </div>
        ) : null}
        <select hidden={d2} className="campo !min-h-11 !w-auto" aria-label="Filtrar por tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todo</option>
          {tipos.map((x) => <option key={x} value={x}>{TIPOS[x] ?? x}</option>)}
        </select>
        {/* B.5: el PDF es la impresión del navegador ("Guardar como PDF"): sale lo que se ve, ya filtrado y ordenado. */}
        <button type="button" className="boton !min-h-11" data-pdf-planilla onClick={() => window.print()}>PDF / imprimir</button>
      </div>
      <div className="cja-tabla">
        <table>
          <thead>
            <tr>{COLUMNAS.map(([col, titulo]) => (
              <th key={col} aria-sort={orden.col === col ? (orden.asc ? "ascending" : "descending") : "none"} data-col={col}>
                <button type="button" onClick={() => setOrden((o) => ({ col, asc: o.col === col ? !o.asc : col !== "en" && col !== "monto" }))}>{titulo}{orden.col === col ? (orden.asc ? " ↑" : " ↓") : ""}</button>
              </th>
            ))}</tr>
          </thead>
          <tbody>
            {vistas.map((f) => (
              <tr key={f.id} data-fila={f.tipo} data-anulada={f.anulada || undefined}>
                <td data-col="en">{hora.format(new Date(f.en))}</td>
                <td data-col="tipo">{d2 ? <span className="d2-tp" data-tp={f.tipo}>{TIPOS[f.tipo] ?? f.tipo}</span> : TIPOS[f.tipo] ?? f.tipo}</td>
                <td data-col="concepto">{d2 && <span className="d2-ic" data-ic-concepto={f.tipo} aria-hidden><Icono nombre={ICONO_TIPO[f.tipo] ?? "lista"} /></span>}{f.concepto}{f.anulada && <span className="pildora pildora-rojo ml-2">Anulada</span>}{f.pendiente && <span className="pildora pildora-azul ml-2">Por aprobar</span>}
                  {f.notas.map((n, i) => <span key={i} className="cja-nota" data-nota-fila>{n}</span>)}
                  {anotando === f.id
                    ? <Notas abierta sobre={f.venta_id ? "venta" : "movimiento_caja"} id={f.venta_id ?? f.id} alCambiar={() => router.refresh()} />
                    : d2
                      ? <details className="d2-mas-fila" data-mas-fila><summary aria-label="Más sobre este movimiento"><span aria-hidden>···</span></summary><div><button type="button" data-anotar onClick={(e) => { (e.currentTarget.closest("details") as HTMLDetailsElement).open = false; setAnotando(f.id); }}>Anotar una nota</button></div></details>
                      : <button type="button" className="cja-anotar" onClick={() => setAnotando(f.id)} data-anotar>Nota</button>}
                </td>
                <td data-col="socio">{f.socio}</td>
                <td data-col="medio">{f.medio ? MEDIOS_PLANILLA[f.medio] ?? f.medio : "A cuenta"}</td>
                <td data-col="monto" className="numero">{formatearPesos(f.monto)}</td>
                <td data-col="quien">{f.quien}</td>
              </tr>
            ))}
            {vistas.length === 0 && <tr><td colSpan={7} className="texto-suave">No hay movimientos con ese filtro.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="cja-totales" data-totales>
        <span>{vistas.length} {vistas.length === 1 ? "renglón" : "renglones"}</span>
        <span>Entró <b data-entro={entro}>{formatearPesos(entro)}</b></span>
        <span>Salió <b data-salio={salio}>{formatearPesos(salio)}</b></span>
        <span>Quedó <b>{formatearPesos(entro - salio)}</b></span>
      </p>
    </section>
  );
}
