import { describe, expect, it } from "vitest";
import { guardarVenta, leerCola, mandarPendientes, marcarError } from "./sin-conexion";

const memoria = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
const venta = (clave: string) => ({ clave, en: "2026-12-17T12:00:00Z", resumen: "Agua $1.500", datos: { claveOperacion: clave, sedeId: "s" } });

describe("ventas sin conexión", () => {
  it("la misma clave no se guarda dos veces", () => {
    const a = memoria();
    guardarVenta(a, venta("a")); guardarVenta(a, venta("a")); guardarVenta(a, venta("b"));
    expect(leerCola(a).map((x) => x.clave)).toEqual(["a", "b"]);
  });
  it("al volver internet se mandan una vez cada una, en orden, y la cola queda vacía", async () => {
    const a = memoria(); guardarVenta(a, venta("a")); guardarVenta(a, venta("b"));
    const vistas: unknown[] = [];
    const r = await mandarPendientes(a, async (d) => { vistas.push(d.claveOperacion); return { venta: {} }; });
    expect(vistas).toEqual(["a", "b"]);
    expect(r).toEqual({ mandadas: 2, conError: 0, sigueSinRed: false });
    expect(leerCola(a)).toEqual([]);
    expect((await mandarPendientes(a, async () => { throw new Error("no debería"); })).mandadas).toBe(0);
  });
  it("si sigue sin red, frena y conserva todo; si la base rechaza, queda con su motivo y no se reintenta", async () => {
    const a = memoria(); guardarVenta(a, venta("a")); guardarVenta(a, venta("b"));
    const sinRed = await mandarPendientes(a, async () => { throw new Error("Failed to fetch"); });
    expect(sinRed.sigueSinRed).toBe(true);
    expect(leerCola(a)).toHaveLength(2);
    const r = await mandarPendientes(a, async (d) => (d.claveOperacion === "a" ? { error: "No hay stock" } : { venta: {} }));
    expect(r).toEqual({ mandadas: 1, conError: 1, sigueSinRed: false });
    expect(leerCola(a)).toEqual([{ ...venta("a"), error: "No hay stock" }]);
    marcarError(a, "a", "No hay stock");
    expect((await mandarPendientes(a, async () => ({ venta: {} }))).conError).toBe(1);
  });
});
