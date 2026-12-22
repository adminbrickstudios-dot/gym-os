// Una tabla en PDF, sin librerías: A4 apaisado, Helvetica, el título y los renglones en páginas. Función pura.
// Pensado para listas de nombres, precios y fechas (los textos largos se cortan con «…»); acentos y ñ salen bien (WinAnsi).
const ANCHO = 842, ALTO = 595, MARGEN = 36, TAMANO = 9, INTERLINEA = 13;
const POR_PAGINA = Math.floor((ALTO - MARGEN * 2 - 40) / INTERLINEA);

const latin1 = (s: string) => {
  let o = "";
  for (const ch of s.normalize("NFC")) o += ch.charCodeAt(0) <= 255 ? ch : "?";
  return o;
};
const esc = (s: string) => latin1(s).replace(/[\\()]/g, (c) => `\\${c}`).replace(/[\r\n\t]+/g, " ");
const corto = (s: string, max: number) => (s.length > max ? s.slice(0, Math.max(1, max - 3)) + "..." : s);

export function aPdf(titulo: string, titulos: string[], filas: (string | number | null | undefined)[][]): Uint8Array {
  const columnas = Math.max(1, titulos.length);
  const util = ANCHO - MARGEN * 2;
  const ancho = util / columnas;
  const letras = Math.max(4, Math.floor(ancho / (TAMANO * 0.52)));
  const texto = (v: string | number | null | undefined) => (v == null ? "" : String(v));
  const paginas: string[][] = [];
  const todas = [titulos.map(String), ...filas.map((f) => titulos.map((_, i) => texto(f[i])))];
  for (let i = 0; i < todas.length; i += POR_PAGINA) paginas.push(todas.slice(i, i + POR_PAGINA).map((f) => f.map((c) => corto(c, letras))).map((f) => f.join("\u0001")));
  if (paginas.length === 0) paginas.push([]);
  const objetos: string[] = [];
  const nuevo = (cuerpo: string) => { objetos.push(cuerpo); return objetos.length; };
  const catalogo = nuevo("");     // 1
  const arbol = nuevo("");        // 2
  const fuente = nuevo("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");   // 3
  const negrita = nuevo("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");   // 4
  const hijos: number[] = [];
  paginas.forEach((renglones, n) => {
    let s = `BT /F2 12 Tf ${MARGEN} ${ALTO - MARGEN} Td (${esc(corto(titulo, 110))}) Tj ET\n`;
    s += `BT /F1 8 Tf ${ANCHO - MARGEN - 80} ${ALTO - MARGEN} Td (Página ${n + 1} de ${paginas.length}) Tj ET\n`;
    renglones.forEach((r, i) => {
      const y = ALTO - MARGEN - 28 - i * INTERLINEA;
      const fuenteUsada = n === 0 && i === 0 ? "F2" : "F1";
      r.split("\u0001").forEach((c, k) => { s += `BT /${fuenteUsada} ${TAMANO} Tf ${MARGEN + k * ancho} ${y} Td (${esc(c)}) Tj ET\n`; });
    });
    const contenido = nuevo(`<< /Length ${s.length} >>\nstream\n${s}endstream`);
    hijos.push(nuevo(`<< /Type /Page /Parent ${arbol} 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] /Resources << /Font << /F1 ${fuente} 0 R /F2 ${negrita} 0 R >> >> /Contents ${contenido} 0 R >>`));
  });
  objetos[catalogo - 1] = `<< /Type /Catalog /Pages ${arbol} 0 R >>`;
  objetos[arbol - 1] = `<< /Type /Pages /Kids [${hijos.map((h) => `${h} 0 R`).join(" ")}] /Count ${hijos.length} >>`;
  let salida = "%PDF-1.4\n";
  const desplazamientos: number[] = [];
  objetos.forEach((o, i) => { desplazamientos.push(salida.length); salida += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = salida.length;
  salida += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n` + desplazamientos.map((d) => `${String(d).padStart(10, "0")} 00000 n \n`).join("");
  salida += `trailer\n<< /Size ${objetos.length + 1} /Root ${catalogo} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  // Todo el texto ya quedó en Latin-1 (cada carácter ≤ 255): un byte por carácter.
  const bytes = new Uint8Array(salida.length);
  for (let i = 0; i < salida.length; i++) bytes[i] = salida.charCodeAt(i) & 255;
  return bytes;
}
