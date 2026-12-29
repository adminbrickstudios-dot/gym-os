import { describe, expect, it } from "vitest";
import { REDIRECCION_BLOQUE, direccionFinal } from "./organizacion";

describe("direccionFinal (ningún link interno pasa por un 307)", () => {
  it("una pantalla que es pestaña va a su pestaña, con lo suyo", () => {
    expect(direccionFinal("/panel/socios")).toBe("/panel/bloque/socios?pestana=socios");
    expect(direccionFinal("/panel/configuracion?pestana=cobros")).toBe("/panel/bloque/ajustes?pestana=configuracion&sub=cobros");
    expect(direccionFinal("/panel/vender?socio=a&cuota=1#x")).toBe("/panel/bloque/caja?pestana=caja&socio=a&cuota=1#x");
  });
  it("las demás quedan igual", () => {
    for (const h of ["/panel", "/panel/entrada?socio=1", "/panel/socios/abc", "?pestana=x", "#paga", "https://wa.me/1", "/app/plan"]) expect(direccionFinal(h)).toBe(h);
  });
  it("la final nunca vuelve a redirigir", () => {
    for (const r of Object.keys(REDIRECCION_BLOQUE)) expect(direccionFinal(direccionFinal(r))).toBe(direccionFinal(r));
  });
});
