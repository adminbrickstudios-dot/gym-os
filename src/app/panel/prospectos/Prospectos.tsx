"use client";
// La lista de prospectos: filtros por estado, WhatsApp armado, mover de
// estado con un toque y "Hacerlo socio" (abre el alta con sus datos).
import Link from "@/components/Enlace";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Mensaje } from "@/components/ui/Mensaje";
import { fechaCorta } from "@/lib/formato";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { agregarProspecto, anotarPaso, cambiarEstado, detectarCampana } from "./acciones";
import { MOTIVOS, ORIGEN } from "./periodos";
import { Icono } from "@/components/ui/Icono";

export type Prospecto = {
  id: string; nombre: string; telefono: string; dni?: string | null; interes: string | null; origen: string; referido_por?: string | null;
  campana?: string | null; ultimo_contacto?: string | null; motivo?: string | null; escribir_hoy?: string | null;
  estado: "nuevo" | "contactado" | "vino" | "socio" | "no"; nota: string | null; socio_id: string | null;
  creado_en: string; actualizado_en: string; mensaje: string;
};
const ESTADOS: [Prospecto["estado"], string][] = [["nuevo", "Nuevos"], ["contactado", "Contactados"], ["vino", "Vinieron"], ["socio", "Se hicieron socios"], ["no", "No les interesó"]];

type Filtro = Prospecto["estado"] | "hoy";

export function Prospectos({ lista, zona, puedeAltas, pagina = null, embudo = false, pegar = false }: { lista: Prospecto[]; zona: string; puedeAltas: boolean; pagina?: string | null; embudo?: boolean; pegar?: boolean }) {
  const [detectada, setDetectada] = useState<{ codigo: string; nombre: string; origen: string } | null>(null);
  const [filtro, setFiltro] = useState<Filtro>(() => (embudo && lista.some((p) => p.escribir_hoy) ? "hoy" : "nuevo"));
  const [sinInteres, setSinInteres] = useState<string | null>(null);
  const [origenAlta, setOrigenAlta] = useState("recepcion");
  const [error, setError] = useState<string | null>(null);
  const [pendiente, empezar] = useTransition();
  const [agregar, setAgregar] = useState(false);
  const [estadoAlta, accionAlta, agregando] = useActionState(agregarProspecto, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (estadoAlta.ok) { form.current?.reset(); setAgregar(false); setFiltro("nuevo"); } }, [estadoAlta.ok]);
  const pestanas: [Filtro, string][] = embudo ? [["hoy", "Escribir hoy"], ...ESTADOS] : ESTADOS;
  const deFiltro = (e: Filtro) => lista.filter((p) => (e === "hoy" ? !!p.escribir_hoy : p.estado === e));
  const cuenta = (e: Filtro) => deFiltro(e).length;
  const visibles = deFiltro(filtro);
  const mover = (id: string, estado: Prospecto["estado"]) => empezar(async () => {
    const r = await cambiarEstado(id, estado); setError(r.error ?? null);
  });
  const anotar = (id: string, paso: string, motivo?: string) => empezar(async () => {
    const r = await anotarPaso(id, paso, motivo); setError(r.error ?? null); setSinInteres(null);
  });
  // Con el embudo cada toque deja su hecho; sin él, se cambia el estado como siempre.
  const dar = (id: string, paso: "contactado" | "vino") => (embudo ? anotar(id, paso) : mover(id, paso));

  return (
    <div className="space-y-5" data-prospectos={lista.length}>
      <div className="pestanas" role="tablist" aria-label="Estado">
        {pestanas.map(([e, t]) => (
          <button key={e} type="button" role="tab" aria-selected={filtro === e} data-filtro={e} className="pestana" onClick={() => setFiltro(e)}>
            {t} <span className="numero">{cuenta(e)}</span>
          </button>
        ))}
      </div>

      {!agregar
        ? <button type="button" className="boton" onClick={() => setAgregar(true)}><Icono nombre="mas" /> Anotar uno que preguntó</button>
        : (
          <form ref={form} action={accionAlta} className="tarjeta p-5 grid gap-3 sm:grid-cols-2" data-form-prospecto>
            {pegar && (
              <div className="sm:col-span-2 space-y-1" data-pegar-mensaje>
                <label className="block space-y-1"><span className="etiqueta">Mensaje que mandó (opcional: pegalo y se detecta la campaña)</span>
                  <textarea className="campo min-h-16" maxLength={500} data-mensaje-pegado onChange={async (e) => setDetectada(await detectarCampana(e.target.value))} /></label>
                {detectada && <p className="texto-suave text-sm" data-campana-detectada>Viene de la campaña «{detectada.nombre}» ({detectada.codigo}).</p>}
                {detectada && <><input type="hidden" name="campana_detectada" value={detectada.codigo} /><input type="hidden" name="origen_detectado" value={detectada.origen} /></>}
              </div>)}
            <label className="block space-y-1"><span className="etiqueta">Nombre</span><input name="nombre" required maxLength={80} className="campo" autoFocus /></label>
            <label className="block space-y-1"><span className="etiqueta">WhatsApp</span><input name="telefono" required type="tel" placeholder="387 555 1234" className="campo" /></label>
            <label className="block space-y-1"><span className="etiqueta">DNI (si lo tenés)</span><input name="dni" inputMode="numeric" maxLength={12} placeholder="Solo números" className="campo" /></label>
            <label className="block space-y-1"><span className="etiqueta">Qué le interesa</span><input name="interes" maxLength={200} className="campo" /></label>
            <label className="block space-y-1"><span className="etiqueta">Cómo llegó</span>
              <select name="origen" className="campo" value={origenAlta} onChange={(e) => setOrigenAlta(e.target.value)}>
                <option value="recepcion">Preguntó en el mostrador</option><option value="referido">Lo recomendó alguien</option>
                {embudo && <><option value="whatsapp">Escribió por WhatsApp</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="anuncio">Un anuncio</option><option value="otro">Otro</option></>}
              </select></label>
            {embudo && origenAlta === "anuncio" && <label className="block space-y-1"><span className="etiqueta">Qué anuncio o campaña</span><input name="campana" maxLength={80} className="campo" /></label>}
            {embudo && origenAlta === "referido" && <label className="block space-y-1"><span className="etiqueta">Quién lo recomendó (si lo sabés)</span><input name="recomendado_por" maxLength={80} placeholder="DNI o nombre del socio" className="campo" /></label>}
            {estadoAlta.error && <Mensaje tipo="error" className="sm:col-span-2">{estadoAlta.error}</Mensaje>}
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" disabled={agregando} className="boton boton-principal">{agregando ? "Guardando…" : "Anotar"}</button>
              <button type="button" className="boton" onClick={() => setAgregar(false)}>Cancelar</button>
            </div>
          </form>
        )}

      {error && <Mensaje tipo="error">{error}</Mensaje>}

      {visibles.length === 0
        ? <p className="texto-suave text-lg">{filtro === "hoy" ? "Hoy no hay a quién escribirle: están todos al día." : filtro === "nuevo" ? "No hay Interesados nuevos. Los que dejen sus datos en “Probá una clase” de tu página aparecen acá." : "No hay ninguno en esta lista."}</p>
        : (
          <ul className="space-y-2">
            {visibles.map((p) => {
              const wa = linkWhatsappSocio(p.telefono, pagina && p.mensaje && (!embudo || p.estado === "nuevo") ? `${p.mensaje}\n${pagina}` : p.mensaje);
              return (
                <li key={p.id} className="tarjeta p-4 sm:p-5 space-y-3" data-prospecto={p.estado}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-lg">{p.nombre}</p>
                    <p className="text-sm texto-tenue">{p.dni ? `DNI ${p.dni} · ` : ""}{ORIGEN[p.origen] ?? p.origen}{p.campana ? ` “${p.campana}”` : ""}{p.referido_por ? ` por ${p.referido_por}` : ""} · {fechaCorta(p.creado_en, zona)}</p>
                  </div>
                  {filtro === "hoy" && p.escribir_hoy && <p className="font-semibold">{p.escribir_hoy}</p>}
                  {p.estado === "no" && p.motivo && <p className="texto-suave">No le interesó: {(MOTIVOS.find(([k]) => k === p.motivo)?.[1] ?? p.motivo).toLowerCase()}</p>}
                  {p.interes && <p className="texto-suave">“{p.interes}”</p>}
                  {p.nota && <p className="text-sm texto-tenue"><Icono nombre="lista" /> {p.nota}</p>}
                  <div className="flex flex-wrap gap-2">
                    {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="boton boton-principal"
                      onClick={() => { if (p.estado === "nuevo" || (embudo && p.escribir_hoy)) dar(p.id, "contactado"); }}><Icono nombre="mensaje" /> Escribirle</a>}
                    {p.estado !== "socio" && p.estado !== "contactado" && <button type="button" className="boton" data-paso="contactado" disabled={pendiente} onClick={() => dar(p.id, "contactado")}><Icono nombre="mensaje" /> {embudo ? "Lo contacté" : "Ya le escribí"}</button>}
                    {p.estado !== "socio" && p.estado !== "vino" && <button type="button" className="boton" data-paso="vino" disabled={pendiente} onClick={() => dar(p.id, "vino")}><Icono nombre="pesa" /> {embudo ? "Vino" : "Vino a probar"}</button>}
                    {embudo && p.estado === "contactado" && <button type="button" className="boton" data-paso="respondio" disabled={pendiente} onClick={() => anotar(p.id, "respondio")}><Icono nombre="ok" /> Contestó</button>}
                    {p.estado !== "socio" && puedeAltas && (
                      <Link href={`/panel/socios/nuevo?prospecto=${p.id}`} className="boton" data-paso="socio"><Icono nombre="mas" /> {embudo ? "Se hizo socio" : "Hacerlo socio"}</Link>)}
                    {p.estado !== "socio" && p.estado !== "no" && <button type="button" className="boton texto-suave" data-paso="no" disabled={pendiente} onClick={() => (embudo ? setSinInteres(sinInteres === p.id ? null : p.id) : mover(p.id, "no"))}><Icono nombre="prohibido" /> {embudo ? "No le interesa" : "No le interesó"}</button>}
                    {p.estado === "no" && <button type="button" className="boton" disabled={pendiente} onClick={() => (embudo ? anotar(p.id, "volver") : mover(p.id, "nuevo"))}><Icono nombre="deshacer" /> Volver a nuevos</button>}
                    {p.estado === "socio" && p.socio_id && puedeAltas && <Link href={`/panel/socios/${p.socio_id}`} className="boton"><Icono nombre="persona" /> Ver ficha</Link>}
                  </div>
                  {sinInteres === p.id && (
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Por qué no le interesa" data-motivos>
                      <span className="texto-suave">¿Por qué?</span>
                      {MOTIVOS.map(([k, t]) => <button key={k} type="button" className="boton boton-chico" data-motivo={k} disabled={pendiente} onClick={() => anotar(p.id, "no_interesa", k)}>{t}</button>)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
    </div>
  );
}
