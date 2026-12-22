"use client";
// Etapa 19 · UN componente para todas las listas (Planes, Productos, Rutinas, Clases, Interesados): el menú «⋯» con
// Exportar (CSV, Excel, PDF), Elegir varios (archivar en lote y exportar los elegidos), Papelera de 30 días (Restaurar) e
// Importar con vista previa (filas malas en rojo con su motivo, nada se guarda hasta Confirmar, se puede deshacer).
import { useRef, useState, useTransition } from "react";
import { archivarLote, cargarLista, confirmarImportar, restaurarLote, vistaPreviaImportar, type FilaVista } from "@/app/panel/lista/acciones";
import { CAMPOS_IMPORTAR, TIPOS_LISTA, type ListaGimnasio, type TipoLista } from "@/app/panel/lista/tipos";
import { HojaD2 } from "@/components/d2/HojaD2";
import { Icono } from "@/components/ui/Icono";
import { leerCsv } from "@/lib/importar";

type Vista = "menu" | "elegir" | "papelera" | "importar";
const enlace = (tipo: TipoLista, formato: string, ids: string[] = [], papelera = false) =>
  `/panel/lista/exportar?tipo=${tipo}&formato=${formato}${papelera ? "&papelera=1" : ""}${ids.length ? `&ids=${ids.join(",")}` : ""}`;

export function MenuLista({ tipo }: { tipo: TipoLista }) {
  const def = TIPOS_LISTA[tipo];
  const [vista, setVista] = useState<Vista>("menu");
  const [lista, setLista] = useState<ListaGimnasio | null>(null);
  const [elegidos, setElegidos] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  // Importar
  const [filas, setFilas] = useState<Record<string, string>[]>([]);
  const [previa, setPrevia] = useState<FilaVista[] | null>(null);
  const [hechos, setHechos] = useState<string[] | null>(null);
  const archivo = useRef<HTMLInputElement>(null);

  const abrir = (v: Vista) => {
    setVista(v); setAviso(null); setError(null); setElegidos(new Set()); setLista(null); setPrevia(null); setHechos(null);
    if (v === "elegir" || v === "papelera") empezar(async () => { const r = await cargarLista(tipo, v === "papelera"); if (r.error) setError(r.error); else setLista(r.lista ?? null); });
  };
  const alternar = (id: string) => setElegidos((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const todos = lista ? lista.filas.length > 0 && elegidos.size === lista.filas.length : false;
  const hacer = (fn: typeof archivarLote, textoOk: (n: number) => string) => {
    const ids = [...elegidos];
    empezar(async () => {
      const r = await fn(tipo, ids);
      if (r.error) { setError(r.error); return; }
      setError(null); setAviso(textoOk(r.n ?? ids.length)); setElegidos(new Set());
      const l = await cargarLista(tipo, vista === "papelera");
      if (!l.error) setLista(l.lista ?? null);
    });
  };

  const leerArchivo = async (f: File) => {
    setError(null); setPrevia(null); setHechos(null); setAviso(null);
    let crudas: string[][];
    try {
      if (/\.xlsx$/i.test(f.name)) {
        const { default: leerExcel } = await import("read-excel-file");
        crudas = ((await leerExcel(f)) as unknown[][]).map((fila) => fila.map((c) => (c instanceof Date ? c.toISOString().slice(0, 10) : String(c ?? ""))));
      } else crudas = leerCsv(await f.text());
    } catch { setError("No se pudo leer el archivo. Guardalo como .xlsx o como CSV."); return; }
    if (crudas.length < 2) { setError("El archivo no tiene filas. Guardalo como Excel o CSV, con los títulos en la primera fila."); return; }
    const campos = CAMPOS_IMPORTAR[tipo as "interesados" | "productos"];
    const titulos = crudas[0].map((t) => t.trim().toLowerCase());
    const col = campos.map((c) => titulos.findIndex((t) => c.sinonimos.includes(t)));
    if (col[0] < 0) { setError(`No encontré la columna «${campos[0].etiqueta}». Los títulos que entiendo: ${campos.map((c) => c.etiqueta).join(", ")}.`); return; }
    const armadas = crudas.slice(1).map((r) => Object.fromEntries(campos.map((c, i) => [c.clave, col[i] >= 0 ? (r[col[i]] ?? "").trim() : ""])));
    setFilas(armadas);
    empezar(async () => { const r = await vistaPreviaImportar(tipo, armadas); if (r.error) setError(r.error); else setPrevia(r.vista ?? null); });
  };
  const buenas = previa?.filter((x) => x.ok).length ?? 0;
  const confirmar = () => empezar(async () => {
    const r = await confirmarImportar(tipo, filas);
    if (r.error) { setError(r.error); return; }
    setError(null); setHechos(r.ids ?? []); setPrevia(null);
    setAviso(`Importadas ${r.importadas}${r.omitidas ? ` · ${r.omitidas} omitidas por estar mal` : ""}.`);
  });
  const deshacer = () => empezar(async () => {
    const r = await archivarLote(tipo, hechos ?? []);
    if (r.error) { setError(r.error); return; }
    setError(null); setHechos(null); setAviso("Importación deshecha: lo importado quedó en la papelera.");
  });

  const pastillas = "d2-pildora d2-toque";
  return (
    <HojaD2 etiqueta={<><Icono nombre="mas" /> Más</>} titulo={`${def.nombre}: más opciones`} datos={{ "data-menu-lista": tipo }}>
      <div className="space-y-4" data-menu-lista-cuerpo>
        {vista !== "menu" && <button type="button" className={pastillas} data-lista-volver onClick={() => abrir("menu")}>← Volver</button>}
        {aviso && <p className="d2-mu" role="status" data-lista-aviso>{aviso}</p>}
        {error && <p className="mensaje mensaje-error" role="alert" data-lista-error>{error}</p>}

        {vista === "menu" && (
          <div className="grid gap-3">
            <div>
              <p className="d2-etq-t">Exportar</p>
              <div className="flex flex-wrap gap-2">
                <a className={pastillas} href={enlace(tipo, "csv")} data-exportar="csv" download>CSV</a>
                <a className={pastillas} href={enlace(tipo, "xlsx")} data-exportar="xlsx" download>Excel (.xlsx)</a>
                <a className={pastillas} href={enlace(tipo, "pdf")} data-exportar="pdf" download>PDF</a>
              </div>
            </div>
            <button type="button" className={pastillas} data-lista-abrir="elegir" onClick={() => abrir("elegir")}>Elegir varios</button>
            <button type="button" className={pastillas} data-lista-abrir="papelera" onClick={() => abrir("papelera")}>Papelera (30 días)</button>
            {def.importable && <button type="button" className={pastillas} data-lista-abrir="importar" onClick={() => abrir("importar")}>Importar desde un archivo</button>}
          </div>
        )}

        {(vista === "elegir" || vista === "papelera") && (
          <div className="space-y-3" data-lista-vista={vista}>
            <p className="d2-mu">{vista === "elegir" ? `Elegí ${def.nombre.toLowerCase()} para archivarlos juntos o exportarlos. Lo archivado va a la papelera 30 días.` : "Lo archivado en los últimos 30 días. Después sigue archivado, pero ya no se restaura desde acá."}</p>
            {!lista ? <p className="d2-mu">Cargando…</p> : lista.filas.length === 0 ? <p className="d2-mu" data-lista-vacia>{vista === "papelera" ? "La papelera está vacía." : "No hay nada para elegir."}</p> : (
              <>
                <label className="flex items-center gap-2"><input type="checkbox" checked={todos} data-lista-todos onChange={() => setElegidos(todos ? new Set() : new Set(lista.filas.map((f) => f.id)))} /> Elegir todos ({lista.filas.length})</label>
                <ul className="space-y-1 max-h-[40vh] overflow-auto" data-lista-filas>
                  {lista.filas.map((f) => (
                    <li key={f.id}><label className="flex items-center gap-2 d2-toque"><input type="checkbox" checked={elegidos.has(f.id)} data-lista-fila={f.id} onChange={() => alternar(f.id)} /> <span>{f.celdas.slice(0, 2).filter((c) => c != null && c !== "").join(" · ")}</span>{vista === "papelera" && <span className="d2-mu">archivado el {f.celdas[f.celdas.length - 1]}</span>}</label></li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  {vista === "elegir"
                    ? <button type="button" className="d2-pildora d2-p d2-toque" disabled={ocupado || elegidos.size === 0} data-lista-archivar onClick={() => hacer(archivarLote, (n) => `${n} a la papelera.`)}>Archivar {elegidos.size || ""}</button>
                    : <button type="button" className="d2-pildora d2-p d2-toque" disabled={ocupado || elegidos.size === 0} data-lista-restaurar onClick={() => hacer(restaurarLote, (n) => `${n} restaurados.`)}>Restaurar {elegidos.size || ""}</button>}
                  {elegidos.size > 0 && (["csv", "xlsx", "pdf"] as const).map((f) => <a key={f} className={pastillas} href={enlace(tipo, f, [...elegidos], vista === "papelera")} download>Exportar {f.toUpperCase()}</a>)}
                </div>
              </>
            )}
          </div>
        )}

        {vista === "importar" && (
          <div className="space-y-3" data-lista-vista="importar">
            <p className="d2-mu">Subí un archivo Excel (.xlsx) o CSV con los títulos en la primera fila ({CAMPOS_IMPORTAR[tipo as "interesados" | "productos"].map((c) => c.etiqueta).join(", ")}). Antes de guardar ves cada fila; las que están mal van en rojo con su motivo y no se importan.</p>
            <input ref={archivo} type="file" accept=".xlsx,.csv,text/csv" data-importar-archivo onChange={(e) => { const f = e.target.files?.[0]; if (f) void leerArchivo(f); }} />
            {previa && (
              <>
                <p data-importar-resumen>{buenas} de {previa.length} filas están bien{previa.length - buenas > 0 ? ` · ${previa.length - buenas} con problemas (no se importan)` : ""}.</p>
                <ul className="space-y-1 max-h-[36vh] overflow-auto" data-importar-filas>
                  {previa.map((x) => (
                    <li key={x.fila} data-fila-ok={x.ok ? "si" : "no"} style={x.ok ? undefined : { color: "var(--d2-rojo-apoyo)" }}>Fila {x.fila}: {x.ok ? String(x.valores?.nombre ?? "") : x.motivo}</li>
                  ))}
                </ul>
                <button type="button" className="d2-pildora d2-p d2-toque" disabled={ocupado || buenas === 0} data-importar-confirmar onClick={confirmar}>Confirmar: importar {buenas}</button>
              </>
            )}
            {hechos && hechos.length > 0 && <button type="button" className={pastillas} disabled={ocupado} data-importar-deshacer onClick={deshacer}>Deshacer esta importación</button>}
          </div>
        )}
      </div>
    </HojaD2>
  );
}
