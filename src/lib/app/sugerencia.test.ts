import { describe, expect, it } from "vitest";
import { kilos, pesoSugerido } from "./sugerencia";

describe("peso sugerido", () => {
  it("sube 2,5 si llegó a las repeticiones", () => expect(pesoSugerido({ peso: 40, repeticiones: 10 }, "10")).toBe(42.5));
  it("no sube si no llegó", () => expect(pesoSugerido({ peso: 40, repeticiones: 8 }, 10)).toBeNull());
  it("sin dato no propone", () => expect(pesoSugerido(null, 10)).toBeNull());
  it("kilos con coma", () => expect(kilos(42.5)).toBe("42,5"));
});
