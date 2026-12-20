"use server";
import { textoDeBase } from "@/lib/errores-humanos";
import { cookies, headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnon, supabaseUrl } from "@/lib/entorno";
import { COOKIE_TV } from "./cookie";

export type ClaseTv = { clase_id: string; actividad: string; emoji: string | null; inicio: string; fin: string; profe: string | null; cupo: number | null;
  wod?: string | null; anotados: { nombre: string; presente: boolean }[] };
/** Ítem 24: con la llave pantalla_gimnasio (si está apagada, la base no las manda y la TV se ve como antes). */
export type ExtraTv = { clases_hoy?: { clase_id: string; actividad: string; inicio: string; cupo: number | null; anotados: number; termino: boolean }[];
  entradas_hora?: number; logros?: { nombre: string; logro: string }[] };
export type EstadoTv = ExtraTv & { tv: string; modo?: "clases" | "entradas"; gimnasio: string; sede: string; zona: string; ocupacion?: number; ahora: ClaseTv | null; proxima: ClaseTv | null; entradas?: { nombre: string; momento: string }[] };

/** Lo que muestra la TV ahora. Sin sesión: la autoriza su token, y lo decide la base. */
export async function estadoTv(): Promise<{ estado?: EstadoTv; error?: string }> {
  const token = (await cookies()).get(COOKIE_TV)?.value;
  if (!token) return { error: "Esta TV no está autorizada. Se autoriza desde Clases → TV de la sala." };
  const supabase = createClient(supabaseUrl(), supabaseAnon(), { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("tv_estado", { p_token: token });
  return error ? { error: textoDeBase(error) } : { estado: data as EstadoTv };
}

/** Etapa 13 (llave tv_2): los bloques que rotan. Sin la llave la base responde {activa:false} y la TV se ve como siempre. */
export type BloquesTv = { activa: boolean; noche?: boolean; rotar_segundos?: number; bloques?: string[]; constantes?: { nombre: string; veces: number }[]; cumples?: string[]; novedades?: string[]; promos?: { titulo: string; precio: number | null; hasta: string | null; imagen_url: string | null }[] };
export async function bloquesTv(): Promise<{ bloques?: BloquesTv; error?: string }> {
  const token = (await cookies()).get(COOKIE_TV)?.value;
  if (!token) return { error: "Esta TV no está autorizada." };
  const supabase = createClient(supabaseUrl(), supabaseAnon(), { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("tv_bloques_2", { p_token: token });
  return error ? { error: textoDeBase(error) } : { bloques: data as BloquesTv };
}

const cliente = () => createClient(supabaseUrl(), supabaseAnon(), { auth: { persistSession: false } });

/** Etapa 15 · C17 (llave tv_2): la TV sin autorizar pide su código de 6 dígitos (el gimnasio sale de la dirección en la que está abierta). */
export async function pedirCodigoTv(): Promise<{ codigo?: string; token?: string; error?: string }> {
  const h = await headers();
  const host = h.get("x-gymos-contexto") === "gimnasio" ? h.get("x-gimnasio-host") : null;
  if (!host) return { error: "No se pudo saber de qué gimnasio es esta TV." };
  const { data, error } = await cliente().rpc("tv_codigo_nuevo", { p_host: host });
  if (error) return { error: textoDeBase(error) };
  return data as { codigo: string; token: string };
}
export async function estadoCodigoTv(token: string): Promise<{ vinculada?: boolean; vencido?: boolean }> {
  const { data, error } = await cliente().rpc("tv_codigo_estado", { p_token: token });
  if (error) return { vencido: true };
  return data as { vinculada: boolean };
}
/** Cuando la vincularon, la TV guarda su token en la misma cookie que usa el link de siempre. */
export async function activarTv(token: string): Promise<void> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return;
  const r = await estadoCodigoTv(token);
  if (!r.vinculada) return;
  (await cookies()).set(COOKIE_TV, token, { httpOnly: true, secure: (await headers()).get("x-forwarded-proto") === "https", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
}
