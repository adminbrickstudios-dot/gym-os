import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LLAVES_NORMALES, esLlaveNormal } from "./llaves-normales";

describe("llaves normales (Etapa 18)", () => {
  it("la lista de la base y la del código son la misma", () => {
    const sql = readFileSync("supabase/migrations/20261222100000_llaves_normales.sql", "utf8");
    const bloque = sql.split("select array[")[1].split("]")[0];
    const enBase = [...bloque.matchAll(/'([a-z_0-9]+)'/g)].map((m) => m[1]).sort();
    expect(enBase).toEqual([...LLAVES_NORMALES].sort());
  });
  it("una llave de módulo (cantina, traé un amigo) sigue siendo llave", () => {
    expect(esLlaveNormal("diseno_2")).toBe(true);
    expect(esLlaveNormal("cantina")).toBe(false);
    expect(esLlaveNormal("trae_amigo")).toBe(false);
  });
});
