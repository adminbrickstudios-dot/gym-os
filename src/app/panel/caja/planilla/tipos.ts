export type Fila = {
  id: string; venta_id: string | null; en: string; tipo: string; concepto: string; socio: string | null; medio: string | null;
  monto: number; quien: string | null; anulada: boolean; pendiente: boolean; cuenta: boolean; notas: string[];
};
export type Planilla = { desde: string; hasta: string; filas: Fila[] };
export const TIPOS: Record<string, string> = {
  cuota: "Cuota", pase: "Pase diario", pack: "Pack", producto: "Producto", matricula: "Matrícula", adicional: "Adicional", otro: "Otro", retiro: "Retiro", ingreso: "Ingreso",
};
export const MEDIOS_PLANILLA: Record<string, string> = {
  efectivo: "Efectivo", transferencia: "Transferencia", debito: "Débito", credito: "Crédito", mercadopago: "Mercado Pago", debito_automatico: "Débito automático", cuenta_corriente: "A cuenta",
};
