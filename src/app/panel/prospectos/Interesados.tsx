// VD-15 · Interesados (ex-Prospectos, D22) dentro de Socios: la misma lista y las mismas acciones,
// con la página publicada para armar el WhatsApp. /panel/prospectos redirige a Socios → Interesados.
import { headers } from "next/headers";
import { traerLanding } from "@/lib/landing";
import { direccionPagina } from "@/lib/panel/direccion-pagina";
import { lectura, rpcLote, type PanelGimnasio } from "@/lib/panel/servidor";
import type { Prospecto } from "./Prospectos";
import type { InvitadoSinSeguir } from "./InvitadosPorSeguir";
import { periodoDe, type DatosEmbudo } from "./periodos";
import type { ReporteOrigen } from "./origen-altas";

export async function cargarInteresados(panel: PanelGimnasio, sp: { periodo?: string; desde?: string; hasta?: string } = {}, conPagina = true) {
  const host = conPagina ? (await headers()).get("x-gimnasio-host") : null;
  // Cacería (18/11): la lista, los invitados sin seguimiento y las funciones prendidas en UN viaje (lote_lecturas); los invitados son opcionales (si fallan, la lista sigue).
  const g = { p_gimnasio_id: panel.gimnasio.id };
  const periodo = periodoDe(panel.gimnasio.zona_horaria, sp);
  const [[lista, invitados, activas, numeros, orden, reporte], landing] = await Promise.all([
    rpcLote(lectura<Prospecto[]>("prospectos_panel", g), lectura<InvitadoSinSeguir[] | null>("invitados_sin_seguimiento", g, true), lectura<string[]>("funciones_nuevas_activas", g),
      // Vuelta 2: va en el mismo viaje; con la llave apagada la base lo niega y acá queda null.
      lectura<DatosEmbudo | null>("prospectos_embudo", { ...g, p_desde: periodo.desde, p_hasta: periodo.hasta }, true),
      lectura<Record<string, string> | null>("mi_orden_listas", g, true),
      // Origen de las altas (con la llave origen_altas; apagada, la base lo niega y queda null): en el mismo viaje, no uno aparte.
      lectura<ReporteOrigen | null>("origen_altas_reporte", { ...g, p_dias: 30 }, true)),
    host ? traerLanding(host).catch(() => null) : null,
  ]);
  // REV-1b: el WhatsApp al interesado lleva la página, si está publicada (si no, el link mostraría "Próximamente").
  const pagina = landing?.publicada ? await direccionPagina(panel.gimnasio.slug) : null;
  const embudo = activas.includes("prospectos_embudo") ? { datos: numeros, periodo } : null;
  // Vuelta 3: "por último contacto" = primero los que hace más que no se les habla (los nunca contactados arriba).
  const ordenada = orden?.interesados === "contacto" ? [...lista].sort((a, b) => (a.ultimo_contacto ?? "").localeCompare(b.ultimo_contacto ?? "")) : lista;
  const herramientas = orden ? { orden: orden.interesados ?? "llegada" } : null;
  return { lista: ordenada, pagina, invitados: invitados ?? [], activas, embudo, herramientas, reporte };
}
