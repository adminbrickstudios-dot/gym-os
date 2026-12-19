import { describe, expect, it } from "vitest";
import { mover, ordenar } from "./botones";

describe("botones de caja", () => {
  it("los ordenados primero y los nuevos al final", () => {
    expect(ordenar(["a", "b", "c"], (x) => x, { orden: ["c", "a"], ocultos: [] })).toEqual(["c", "a", "b"]);
  });
  it("mover lleva uno al lugar de otro", () => {
    expect(mover(["a", "b", "c"], "c", "a")).toEqual(["c", "a", "b"]);
    expect(mover(["a", "b", "c"], "a", "x")).toEqual(["a", "b", "c"]);
  });
});
