import { describe, expect, it } from "vitest";
import { AYUDAS, RUTAS_PANEL, claveDeRuta } from "./ayuda";

describe("Etapa 18 · el «?» en todas las pantallas del panel", () => {
  it("toda clave de ruta tiene su texto", () => {
    for (const clave of Object.values(RUTAS_PANEL)) expect(AYUDAS[clave], clave).toBeTruthy();
  });
  it("una subpantalla hereda la ayuda de su madre", () => {
    expect(claveDeRuta("/panel/caja/planilla", "panel")).toBe("caja");
    expect(claveDeRuta("/panel/clases/grilla", "panel")).toBe("clases");
    expect(claveDeRuta("/panel/ayuda/carteles?x=1", "panel")).toBeNull();
  });
  it("las pantallas de organización (bloque) usan la ayuda de Manejo", () => {
    expect(claveDeRuta("/panel/bloque/sala?pestana=rutinas", "panel")).toBe("manejo");
  });
  it("la raíz no se hereda hacia abajo", () => {
    expect(claveDeRuta("/panel/cualquier-cosa", "panel")).toBeNull();
  });
});
