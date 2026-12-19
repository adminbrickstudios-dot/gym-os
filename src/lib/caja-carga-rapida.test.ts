import { describe, expect, test } from "vitest";
import { entenderCarga, type Entendido } from "./caja-carga-rapida";

const productos = [
  { id: "agua", nombre: "Agua 500 ml" },
  { id: "barrita", nombre: "Barrita proteica" },
  { id: "toalla", nombre: "Toalla" },
  { id: "powv", nombre: "Powerade vainilla" },
  { id: "powl", nombre: "Powerade limón" },
];
const v = (producto_id: string, cantidad: number, medio = "efectivo") => ({ tipo: "venta", producto_id, cantidad, medio });
const g = (monto: number, concepto: string, medio = "efectivo") => ({ tipo: "gasto", monto, concepto, medio });
const c = (socio: string, medio = "efectivo", cantidad = 1) => ({ tipo: "cuota", socio, medio, cantidad });

/** Las frases del mostrador y lo que tiene que entender. */
const bien: [string, object][] = [
  ["agua 2 efectivo", v("agua", 2)],
  ["2 agua", v("agua", 2)],
  ["agua", v("agua", 1)],
  ["  AGUA   x3  transf ", v("agua", 3, "transferencia")],
  ["barrita mp", v("barrita", 1, "mercadopago")],
  ["barrita proteica 4 débito", v("barrita", 4, "debito")],
  ["toalla credito", v("toalla", 1, "credito")],
  ["powerade limon 2", v("powl", 2)],
  ["powerade vai transferencia", v("powv", 1, "transferencia")],
  ["3x agua cash", v("agua", 3)],
  ["agua mercado pago", v("agua", 1, "mercadopago")],
  ["barr 2 efe", v("barrita", 2)],
  ["gasto limpieza 8500", g(8500, "limpieza")],
  ["gasto 8500 limpieza", g(8500, "limpieza")],
  ["gasto limpieza del baño 8.500,50 transferencia", g(8500.5, "limpieza del baño", "transferencia")],
  ["gasto $12.000 luz", g(12000, "luz")],
  ["Gasto Agua Bidón 3000", g(3000, "Agua Bidón")],
  ["retiro 20000 benja", { tipo: "retiro", monto: 20000, concepto: "benja" }],
  ["retiro benja 20.000", { tipo: "retiro", monto: 20000, concepto: "benja" }],
  ["retiro 500,50 para el banco", { tipo: "retiro", monto: 500.5, concepto: "para el banco" }],
  ["ingreso 5000 cambio", { tipo: "ingreso", monto: 5000, concepto: "cambio" }],
  ["ingreso cambio chico $1.000", { tipo: "ingreso", monto: 1000, concepto: "cambio chico" }],
  ["juan cuota", c("juan")],
  ["cuota juan", c("juan")],
  ["cuota juan perez transferencia", c("juan perez", "transferencia")],
  ["maría gómez cuota debito", c("maría gómez", "debito")],
  ["juan cuota 3", c("juan", "efectivo", 3)],
  ["30111222 cuota", c("30111222")],
  ["cuota 30.111.222 mp", c("30111222", "mercadopago")],
  ["pase maria", { tipo: "pase", socio: "maria", medio: "efectivo" }],
  ["maria lopez pase transf", { tipo: "pase", socio: "maria lopez", medio: "transferencia" }],
];

const mal: [string, RegExp][] = [
  ["", /Escribí/],
  ["gasto limpieza", /monto/i],
  ["gasto 8500", /concepto|en qué/i],
  ["retiro benja", /monto/i],
  ["retiro 0 benja", /mayor/i],
  ["retiro 20000", /quién|motivo/i],
  ["cuota", /socio|nombre/i],
  ["agua 2 tarjeta", /débito o crédito/i],
  ["agua efectivo transferencia", /un solo medio/i],
  ["powerade 2", /vainilla.*limón|limón.*vainilla/i],
  ["coca 2", /no encuentro/i],
  ["agua 0", /cantidad/i],
  ["agua 99", /cantidad/i],
  ["juan cuota 13", /cantidad|12/i],
  ["ingreso 5000 cambio transferencia", /efectivo/i],
  ["gasto limpieza 85.00.0", /monto/i],
];

describe("carga rápida de la planilla", () => {
  test("son al menos 40 frases", () => expect(bien.length + mal.length).toBeGreaterThanOrEqual(40));
  test.each(bien)("«%s»", (frase, esperado) => {
    const r = entenderCarga(frase, productos);
    expect(r.error).toBeUndefined();
    expect((r as { entendido: Entendido }).entendido).toEqual(esperado);
  });
  test.each(mal)("«%s» no se adivina", (frase, motivo) => {
    const r = entenderCarga(frase, productos);
    expect(r.error).toMatch(motivo);
  });
});
