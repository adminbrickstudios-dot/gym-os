import { describe, expect, it } from "vitest";
import { precioDesde } from "@/lib/landing-precio";
import type { LandingPublicada, PlanPublico } from "@/lib/landing";

const con = (planes: Partial<PlanPublico>[], mostrar = true) =>
  ({ mostrar_precios: mostrar, planes: planes.map((p) => ({ nombre: "x", descripcion: null, ...p })) }) as unknown as LandingPublicada;

describe("Planes desde (29/11)", () => {
  it("cuenta solo los planes por mes, nunca el pase diario ni un pack", () => {
    expect(precioDesde(con([{ tipo: "membresia", duracion_meses: 1, precio: 39000 }, { tipo: "pase_diario", precio: 11000 }, { tipo: "membresia", duracion_meses: 1, precio: 29000 }, { tipo: "pack", precio: 9000 }]))).toBe(29000);
  });
  it("una membresía de 3 meses no es por mes", () => {
    expect(precioDesde(con([{ tipo: "membresia", duracion_meses: 3, precio: 20000 }, { tipo: "membresia", duracion_meses: 1, precio: 30000 }]))).toBe(30000);
  });
  it("sin planes por mes, no dice \"desde\"", () => {
    expect(precioDesde(con([{ tipo: "pase_diario", precio: 11000 }]))).toBeNull();
    expect(precioDesde(con([{ tipo: "membresia", duracion_meses: 1, precio: 1 }], false))).toBeNull();
  });
});
