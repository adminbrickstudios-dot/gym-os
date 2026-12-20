"use server";
import { revalidatePath } from "next/cache";
import { contextoPanel, rpc } from "@/lib/panel/servidor";
import { errorSiHaySalud } from "@/lib/salud";

const refrescar = () => { revalidatePath("/panel/tareas"); revalidatePath("/panel"); };

/** COM-4: la base valida quién puede (cada uno las suyas; dueño y encargado todas). VD-13: puede repetirse. */
export async function crearTarea(que: string, para: string, dia: string, socioId: string | null, repite: string | null = null): Promise<{ error?: string }> {
  const sal = errorSiHaySalud(que); if (sal) return { error: sal };   // VD-46H
  const panel = await contextoPanel();
  try {
    await rpc("crear_tarea", { p_gimnasio_id: panel.gimnasio.id, p_que: que, p_para: para, p_dia: dia, p_socio_id: socioId, p_repite: repite || null });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** VD-29 · Ctrl+K "tarea llamar a Pedro": una tarea para hoy, para quien la escribe (la base valida igual que en la pantalla). */
export async function crearTareaRapida(que: string): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: panel.gimnasio.zona_horaria, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return crearTarea(que, panel.yo.equipo_id, hoy, null, null);
}

/** Q2: editar una tarea (qué, para quién, día y repetición; repite vacío la corta). La base valida quién puede. */
export async function editarTarea(id: string, que: string, para: string, dia: string, repite: string | null): Promise<{ error?: string }> {
  const sal = errorSiHaySalud(que); if (sal) return { error: sal };
  try {
    await rpc("editar_tarea", { p_tarea_id: id, p_que: que, p_para: para, p_dia: dia, p_repite: repite || null });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** Q2: borrar una tarea (si se repetía, la que ya nació queda; no nacen más desde esta). */
export async function borrarTarea(id: string): Promise<{ error?: string }> {
  try {
    await rpc("borrar_tarea", { p_tarea_id: id });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function marcarTarea(id: string, hecha: boolean): Promise<{ error?: string }> {
  try {
    await rpc("marcar_tarea", { p_tarea_id: id, p_hecha: hecha });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** VD-13: el checklist de apertura y cierre se tilda por día. */
export async function tildarChecklist(id: string, hecha: boolean): Promise<{ error?: string }> {
  try {
    await rpc("tildar_checklist", { p_item_id: id, p_hecha: hecha });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

export async function guardarItemChecklist(momento: "apertura" | "cierre", texto: string, id: string | null = null, activo = true): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  try {
    await rpc("guardar_checklist_item", { p_gimnasio_id: panel.gimnasio.id, p_momento: momento, p_texto: texto, p_id: id, p_activo: activo });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** VD-13: prender/apagar una automática, darle una persona o un rol, y su cantidad de días. */
export async function guardarTareaAuto(clave: string, activa: boolean, paraRol: string | null, paraEquipo: string | null, dias: number | null): Promise<{ error?: string }> {
  const panel = await contextoPanel();
  try {
    await rpc("guardar_tarea_auto", { p_gimnasio_id: panel.gimnasio.id, p_clave: clave, p_activa: activa, p_para_rol: paraRol, p_para_equipo: paraEquipo, p_dias: dias });
    refrescar();
    return {};
  } catch (e) { return { error: (e as Error).message }; }
}

/** Etapa 15 · C13 (llave resultado_2): la dueña vio el aviso de que cambió un gasto fijo. La base verifica que sea suyo y que no estuviera visto. */
export async function vistoCambioGastoFijo(id: string): Promise<{ error?: string }> {
  try { await rpc("visto_cambio_gasto_fijo", { p_cambio_id: id }); refrescar(); return {}; }
  catch (e) { return { error: (e as Error).message }; }
}
