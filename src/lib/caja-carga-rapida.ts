import { leerMonto } from "@/lib/formato";

/**
 * Carga rápida de la planilla (Etapa 3 · B.2): una línea de texto simple, sin IA.
 * "agua 2 efectivo" · "gasto limpieza 8500" · "juan cuota" · "retiro 20000 benja".
 * Ante la duda no adivina: devuelve el motivo para corregir antes de Enter.
 */
export type ProductoCarga = { id: string; nombre: string };
export type Medio = "efectivo" | "transferencia" | "mercadopago" | "debito" | "credito";
export type Entendido =
  | { tipo: "venta"; producto_id: string; cantidad: number; medio: Medio }
  | { tipo: "cuota"; socio: string; cantidad: number; medio: Medio }
  | { tipo: "pase"; socio: string; medio: Medio }
  | { tipo: "gasto"; monto: number; concepto: string; medio: Medio }
  | { tipo: "retiro" | "ingreso"; monto: number; concepto: string };
export type Resultado = { entendido: Entendido; error?: undefined } | { error: string; entendido?: undefined };

const MEDIOS: Record<string, Medio> = {
  efectivo: "efectivo", efe: "efectivo", cash: "efectivo",
  transferencia: "transferencia", transf: "transferencia", trans: "transferencia",
  mp: "mercadopago", mercadopago: "mercadopago",
  debito: "debito", deb: "debito",
  credito: "credito", cred: "credito",
};

const limpiar = (s: string) => s.toLocaleLowerCase("es").normalize("NFD").replace(/[̀-ͯ]/g, "");
const no = (error: string): Resultado => ({ error });
/** "$12.000", "8.500,50": empieza con un número o con $. */
const pareceMonto = (p: string) => /^\$?\d/.test(p);

export function entenderCarga(texto: string, productos: ProductoCarga[]): Resultado {
  let palabras = texto.trim().replace(/mercado\s+pago/gi, "mp").split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return no("Escribí qué pasó: «agua 2 efectivo», «gasto limpieza 8500», «juan cuota».");

  const medios: Medio[] = [];
  let tarjeta = false;
  palabras = palabras.filter((p) => {
    const l = limpiar(p);
    if (l === "tarjeta") { tarjeta = true; return false; }
    if (l in MEDIOS) { medios.push(MEDIOS[l]); return false; }
    return true;
  });
  if (tarjeta && medios.length === 0) return no("¿Débito o crédito?");
  if (new Set(medios).size > 1) return no("Poné un solo medio de pago (el pago mixto se cobra en «Cobrar y vender»).");
  const medio = medios[0] ?? "efectivo";

  const verbo = limpiar(palabras[0] ?? "");
  if (verbo === "gasto" || verbo === "retiro" || verbo === "ingreso") {
    const resto = palabras.slice(1);
    const i = resto.findIndex(pareceMonto);
    const monto = i < 0 ? NaN : leerMonto(resto[i]);
    if (Number.isNaN(monto)) return no("Falta el monto, o no lo entiendo: escribilo como 8500 o 8.500,50.");
    if (monto <= 0) return no("El monto tiene que ser mayor a cero.");
    const concepto = resto.filter((_, j) => j !== i).join(" ");
    if (!concepto) return no(verbo === "gasto" ? "¿En qué fue el gasto? Escribí el concepto." : "Falta el motivo: quién o para qué.");
    if (verbo === "gasto") return { entendido: { tipo: "gasto", monto, concepto, medio } };
    if (medio !== "efectivo") return no("El cajón es efectivo: un retiro o un ingreso no llevan otro medio.");
    return { entendido: { tipo: verbo, monto, concepto } };
  }

  const clave = palabras.findIndex((p) => ["cuota", "pase"].includes(limpiar(p)));
  if (clave >= 0) {
    const tipo = limpiar(palabras[clave]) as "cuota" | "pase";
    let resto = palabras.filter((_, j) => j !== clave);
    let cantidad = 1;
    // Un número corto es la cantidad de cuotas; uno largo (o con puntos) es un DNI.
    if (tipo === "cuota") {
      const i = resto.findIndex((p) => /^\d{1,2}$/.test(p));
      if (i >= 0) { cantidad = Number(resto[i]); resto = resto.filter((_, j) => j !== i); }
      if (cantidad < 1 || cantidad > 12) return no("La cantidad de cuotas va de 1 a 12.");
    }
    const socio = resto.map((p) => (/^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, "") : p)).join(" ");
    if (!socio) return no("Falta el nombre o el DNI del socio.");
    return { entendido: tipo === "cuota" ? { tipo, socio, cantidad, medio } : { tipo, socio, medio } };
  }

  // Producto: la cantidad va como "2", "x3" o "3x", antes o después del nombre.
  const esCantidad = (p: string) => /^(x?\d{1,3}|\d{1,3}x)$/i.test(p);
  const i = palabras.findIndex(esCantidad);
  const cantidad = i < 0 ? 1 : Number(palabras[i].replace(/x/i, ""));
  const nombre = limpiar(palabras.filter((_, j) => j !== i).join(" "));
  if (cantidad < 1 || cantidad > 50) return no("La cantidad va de 1 a 50.");
  if (!nombre) return no("Falta qué se vendió.");
  const exacto = productos.filter((p) => limpiar(p.nombre) === nombre);
  // Cada palabra escrita es el comienzo de una palabra del nombre ("barr", "powerade vai").
  const parecidos = exacto.length ? exacto : productos.filter((p) => {
    const partes = limpiar(p.nombre).split(/\s+/);
    return nombre.split(" ").every((n) => partes.some((x) => x.startsWith(n)));
  });
  if (parecidos.length === 0) return no(`No encuentro «${nombre}» entre los productos. Para un gasto empezá con «gasto».`);
  if (parecidos.length > 1) return no(`¿Cuál? ${parecidos.slice(0, 4).map((p) => p.nombre).join(" o ")}.`);
  return { entendido: { tipo: "venta", producto_id: parecidos[0].id, cantidad, medio } };
}
