import { describe, expect, it } from "vitest";
import { destinoDeLaCuenta } from "./destino-cuenta";

describe("destinoDeLaCuenta", () => {
  it("socio a su app y equipo a su panel, sin mirar lo último", () => {
    expect(destinoDeLaCuenta({ esSocio: true, esEquipo: false }, "panel")).toBe("/app");
    expect(destinoDeLaCuenta({ esSocio: false, esEquipo: true }, "app")).toBe("/panel");
  });
  it("las dos cosas: lo último que usó (sin dato, el panel)", () => {
    expect(destinoDeLaCuenta({ esSocio: true, esEquipo: true }, "app")).toBe("/app");
    expect(destinoDeLaCuenta({ esSocio: true, esEquipo: true }, undefined)).toBe("/panel");
  });
});
