"use server";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnon, supabaseUrl } from "@/lib/entorno";
import { textoDeBase } from "@/lib/errores-humanos";
import { frenarEnvioPublico } from "@/lib/seguridad/envio-publico";

export type EstadoInteresado = { ok?: boolean; nombre?: string; error?: string; datos?: { nombre: string; telefono: string; interes: string } };

/** Etapa 9 · el formulario del link de una campaña (/i/{codigo}): lo recibe la base, que decide gimnasio, campaña y llave. */
export async function anotarInteresado(codigo: string, _: EstadoInteresado, form: FormData): Promise<EstadoInteresado> {
  const datos = { nombre: String(form.get("nombre") ?? "").trim(), telefono: String(form.get("telefono") ?? "").trim(), interes: String(form.get("interes") ?? "").trim() };
  const freno = await frenarEnvioPublico(form, "consulta", datos.telefono || null);
  if (freno.robot) return { ok: true, nombre: datos.nombre.split(" ")[0] };
  if (freno.error) return { error: freno.error, datos };
  const h = await headers();
  const host = h.get("x-gymos-contexto") === "gimnasio" ? h.get("x-gimnasio-host") : null;
  if (!host) return { error: "No se pudo saber de qué gimnasio es este link.", datos };
  const supabase = createClient(supabaseUrl(), supabaseAnon(), { auth: { persistSession: false } });
  const { error } = await supabase.rpc("interesado_por_campana", { p_host: host, p_codigo: codigo, p_nombre: datos.nombre, p_telefono: datos.telefono, p_interes: datos.interes || null });
  if (error) return { error: textoDeBase(error), datos };
  return { ok: true, nombre: datos.nombre.split(" ")[0] };
}
