"use client";
// Etapa 3 · B.4: pegar desde Excel o subir .xlsx/.csv. Cada fila se lee como una línea de carga rápida: primero se revisa (con las
// filas con error marcadas), después se confirma, y la importación entera se puede deshacer. Se carga como hecho ahora, en el turno abierto.
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PreciosVenta } from "@/app/panel/vender/tipos";
import { entenderCarga } from "@/lib/caja-carga-rapida";
import { celda, leerCsv } from "@/lib/importar";
import { preparador, type Deshacer, type Listo } from "./preparar";

const MAXIMO = 200;
type Fila = { texto: string; clave: string; listo?: Listo; error?: string; hecho?: boolean; deshacer?: Deshacer };

export function CargaMasiva({ sedeId, turnoId, productos }: { sedeId: string; turnoId: string | null; productos: PreciosVenta["productos"] }) {
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const preparar = preparador({ sedeId, turnoId, productos, puedeAnular: true });
  const catalogo = productos.map((p) => ({ id: p.producto_id, nombre: p.nombre }));
  const cargado = !!filas?.some((f) => f.hecho);
  const listas = filas?.filter((f) => f.listo && !f.hecho).length ?? 0;

  const revisar = async (lineas: string[]) => {
    setAviso(null); setFilas(null);
    const utiles = lineas.map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
    if (!utiles.length) { setAviso("No hay filas para revisar."); return; }
    if (utiles.length > MAXIMO) { setAviso(`Son ${utiles.length} filas: cargá de a ${MAXIMO}.`); return; }
    setOcupado(true);
    const salida: Fila[] = [];
    for (const linea of utiles) {
      const fila: Fila = { texto: linea, clave: crypto.randomUUID() };
      const v = entenderCarga(linea, catalogo);
      if (!v.entendido) fila.error = v.error;
      else {
        const r = await preparar(v.entendido).catch(() => ({ error: "Se cortó la conexión." }));
        if ("error" in r) fila.error = r.error; else fila.listo = r;
      }
      salida.push(fila);
    }
    setFilas(salida); setOcupado(false);
  };

  const archivo = async (f: File) => {
    try {
      let datos: unknown[][];
      if (/\.xlsx$/i.test(f.name)) {
        const { default: leerExcel } = await import("read-excel-file");
        datos = (await leerExcel(f)) as unknown[][];
      } else datos = leerCsv(await f.text());
      await revisar(datos.map((d) => d.map(celda).join(" ")));
    } catch { setAviso("No se pudo leer el archivo. Probá guardarlo como CSV o pegá las filas."); }
  };

  const confirmar = async () => {
    if (!filas) return;
    setOcupado(true); setAviso(null);
    const salida = [...filas];
    for (let i = 0; i < salida.length; i++) {
      const f = salida[i];
      if (!f.listo || f.hecho) continue;
      // La clave de la fila es la misma si se repite: la base no cobra dos veces.
      const r = await f.listo.hacer(f.clave).catch(() => ({ error: "Se cortó la conexión: mirá la planilla antes de repetir.", deshacer: undefined }));
      salida[i] = r.error ? { ...f, listo: undefined, error: r.error } : { ...f, hecho: true, deshacer: r.deshacer };
      setFilas([...salida]);
    }
    setOcupado(false); router.refresh();
  };

  const deshacerTodo = async () => {
    if (!filas) return;
    setOcupado(true); setAviso(null);
    const salida = [...filas];
    let fallas = 0;
    for (let i = salida.length - 1; i >= 0; i--) {
      const f = salida[i];
      if (!f.deshacer) continue;
      const r = await f.deshacer.hacer().catch(() => ({ error: "Se cortó la conexión." }));
      if (r.error) { fallas++; salida[i] = { ...f, error: r.error }; } else salida[i] = { ...f, hecho: false, listo: undefined, deshacer: undefined, error: "Deshecha" };
      setFilas([...salida]);
    }
    setOcupado(false);
    setAviso(fallas ? `${fallas} no se pudieron deshacer: miralas en la planilla.` : "Importación deshecha.");
    router.refresh();
  };

  return (
    <details className="cja-masiva" data-carga-masiva>
      <summary className="boton-texto min-h-11 cursor-pointer">Cargar muchas de una vez</summary>
      <div className="space-y-3 mt-2">
        <textarea className="campo" rows={5} aria-label="Filas para cargar" placeholder={"Pegá desde Excel, una por fila:\nagua 2 efectivo\ngasto limpieza 8500\nagua 1 transferencia"}
          value={texto} onChange={(e) => { setTexto(e.target.value); if (!cargado) setFilas(null); }} />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="boton !min-h-11" disabled={ocupado || !texto.trim()} onClick={() => revisar(texto.split("\n"))}>Ver antes de cargar</button>
          <label className="boton-texto cursor-pointer">o subí un .xlsx o .csv
            <input type="file" accept=".xlsx,.csv,.txt" className="sr-only" disabled={ocupado} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void archivo(f); }} />
          </label>
        </div>
        {aviso && <p role="status" className="pildora whitespace-normal" data-masiva-aviso>{aviso}</p>}
        {filas && (
          <>
            <ul className="cja-previa">
              {filas.map((f) => (
                <li key={f.clave} data-fila-masiva={f.error ? "error" : f.hecho ? "hecha" : "lista"}>
                  <span>{f.listo?.resumen ?? f.texto}</span>
                  <b>{f.error ?? (f.hecho ? "Cargada" : "Lista")}</b>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              {listas > 0 && <button type="button" className="boton boton-principal !min-h-11" disabled={ocupado} onClick={confirmar} data-masiva-confirmar>{ocupado ? "Un momento…" : `Confirmar ${listas}`}</button>}
              {cargado && <button type="button" className="boton !min-h-11" disabled={ocupado} onClick={deshacerTodo} data-masiva-deshacer>Deshacer la importación</button>}
            </div>
          </>
        )}
      </div>
    </details>
  );
}
