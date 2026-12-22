// Las listas que comparten papelera, elegir varios, exportar e importar (una sola función de la base para todas: lista_gimnasio).
export const TIPOS_LISTA = {
  planes: { nombre: "Planes", archivo: "planes", singular: "plan", importable: false, ruta: "/panel/planes" },
  productos: { nombre: "Productos", archivo: "productos", singular: "producto", importable: true, ruta: "/panel/cantina" },
  rutinas: { nombre: "Rutinas", archivo: "rutinas", singular: "rutina", importable: false, ruta: "/panel/rutinas" },
  clases: { nombre: "Clases", archivo: "clases", singular: "clase", importable: false, ruta: "/panel/clases" },
  interesados: { nombre: "Interesados", archivo: "interesados", singular: "interesado", importable: true, ruta: "/panel/socios" },
} as const;
export type TipoLista = keyof typeof TIPOS_LISTA;
export type ListaGimnasio = { titulos: string[]; filas: { id: string; celdas: (string | number | null)[] }[] };
/** Columnas que se leen de un archivo para importar, con los nombres que se aceptan en el título. */
export const CAMPOS_IMPORTAR: Record<"interesados" | "productos", { clave: string; etiqueta: string; sinonimos: string[] }[]> = {
  interesados: [
    { clave: "nombre", etiqueta: "Nombre", sinonimos: ["nombre", "nombre y apellido", "apellido y nombre", "interesado"] },
    { clave: "telefono", etiqueta: "Teléfono", sinonimos: ["telefono", "teléfono", "celular", "whatsapp", "tel"] },
    { clave: "interes", etiqueta: "Interés", sinonimos: ["interes", "interés", "le interesa"] },
    { clave: "nota", etiqueta: "Nota", sinonimos: ["nota", "notas", "comentario", "observaciones"] },
  ],
  productos: [
    { clave: "nombre", etiqueta: "Nombre", sinonimos: ["nombre", "producto", "articulo", "artículo"] },
    { clave: "precio", etiqueta: "Precio", sinonimos: ["precio", "precio de venta", "valor", "pvp"] },
    { clave: "costo", etiqueta: "Costo", sinonimos: ["costo", "precio de costo"] },
    { clave: "categoria", etiqueta: "Categoría", sinonimos: ["categoria", "categoría", "rubro"] },
  ],
};
