import { revalidatePath, updateTag } from "next/cache";

/** Etapa 23 · velocidad: cambió la marca, la configuración o la página del gimnasio. Se refresca el panel y lo publicado (etiqueta
 *  "landing"), no el sitio entero como hacía revalidatePath("/", "layout"). Solo desde una acción del servidor. */
export function cambioElGimnasio() {
  updateTag("landing");
  revalidatePath("/panel", "layout");
}
