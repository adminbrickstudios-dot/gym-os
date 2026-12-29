import { describe, expect, it } from "vitest";
import { discosPorLado } from "./discos";

describe("discos por lado", () => {
  it("42,5 kg", () => expect(discosPorLado(42.5)).toEqual([10, 1.25]));
  it("52,5 kg", () => expect(discosPorLado(52.5)).toEqual([15, 1.25]));
  it("solo la barra o menos: nada", () => { expect(discosPorLado(20)).toBeNull(); expect(discosPorLado(12)).toBeNull(); });
  it("un peso que no se arma: nada", () => expect(discosPorLado(41)).toBeNull());
});
