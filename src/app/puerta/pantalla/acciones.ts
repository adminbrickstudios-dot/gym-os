"use server";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnon, supabaseUrl } from "@/lib/entorno";
import { textoDeBase } from "@/lib/errores-humanos";

export type EstadoPuerta = {
  vinculada: boolean; gimnasio?: string; sede?: string; sonido?: boolean; reposo_segundos?: number; entrenando?: number; clase_ahora?: string | null;
  ultimo?: { id: string; estado: "pasa" | "pasa_aviso" | "no_pasa" | "congelado"; en: string; nombre: string | null; chips?: { tipo: "racha" | "clase"; texto: string }[] } | null;
};
const cliente = () => createClient(supabaseUrl(), supabaseAnon(), { auth: { persistSession: false } });

/** Etapa 2 · la pantalla pide su código de vinculación (el gimnasio sale de la dirección en la que está abierta). */
export async function pedirCodigo(): Promise<{ codigo?: string; token?: string; error?: string }> {
  const h = await headers();
  const host = h.get("x-gymos-contexto") === "gimnasio" ? h.get("x-gimnasio-host") : null;
  if (!host) return { error: "No se pudo saber de qué gimnasio es esta pantalla." };
  const { data, error } = await cliente().rpc("puerta_pantalla_nueva", { p_host: host });
  if (error) return { error: textoDeBase(error) };
  return data as { codigo: string; token: string };
}

/** Etapa 15 · C15: espera hasta que cambie lo último que pasó por la puerta y contesta al instante (la base espera, no la pantalla). */
export async function esperarPantalla(token: string, visto: string): Promise<{ estado?: EstadoPuerta; error?: string; sinVinculo?: boolean }> {
  const { data, error } = await cliente().rpc("puerta_pantalla_esperar", { p_token: token, p_visto: visto, p_max_ms: 8000 });
  if (error) return /ya no está vinculada/.test(error.message) ? { sinVinculo: true, error: "Esta pantalla ya no está vinculada." } : { error: textoDeBase(error) };
  return { estado: data as EstadoPuerta };
}

/** Lo que muestra la pantalla ahora. Nunca trae el motivo de un rechazo ni montos: la base no los devuelve. */
export async function estadoPantalla(token: string): Promise<{ estado?: EstadoPuerta; error?: string; sinVinculo?: boolean }> {
  const { data, error } = await cliente().rpc("puerta_pantalla_estado_2", { p_token: token });
  if (error) return /ya no está vinculada/.test(error.message) ? { sinVinculo: true, error: "Esta pantalla ya no está vinculada." } : { error: textoDeBase(error) };
  return { estado: data as EstadoPuerta };
}
