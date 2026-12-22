import { expect, test } from "vitest";
import { aPdf } from "./pdf-tabla";

const texto = (b: Uint8Array) => Array.from(b, (c) => String.fromCharCode(c)).join("");

test("el PDF es válido: cabecera, una página por cada tanda de renglones, xref y fin", () => {
  const filas = Array.from({ length: 80 }, (_, i) => [`Plan ${i}`, i * 100]);
  const t = texto(aPdf("Planes", ["Nombre", "Precio"], filas));
  expect(t.startsWith("%PDF-1.4")).toBe(true);
  expect(t.trim().endsWith("%%EOF")).toBe(true);
  expect(t).toMatch(/\/Count 3 /);                       // 81 renglones (con el encabezado) en 3 páginas
  expect(t).toContain("(Plan 79)");
  const inicio = Number(/startxref\n(\d+)/.exec(t)![1]);
  expect(t.slice(inicio, inicio + 4)).toBe("xref");
});

test("acentos y ñ salen como un byte; lo que no existe en Latin-1 queda como ?; los paréntesis se escapan", () => {
  const b = aPdf("Año", ["Nombre"], [["Peña (pro) 日本"]]);
  const t = texto(b);
  expect(t).toContain("(Año)");
  expect(t).toContain("(Peña \\(pro\\) ??)");
  expect(b.every((x) => x <= 255)).toBe(true);
});

test("sin filas igual arma una página y los textos largos se cortan", () => {
  expect(texto(aPdf("Vacía", ["A", "B"], []))).toMatch(/\/Count 1 /);
  expect(texto(aPdf("X", ["A", "B", "C", "D", "E", "F"], [["x".repeat(300), "", "", "", "", ""]]))).toContain("...");
});
