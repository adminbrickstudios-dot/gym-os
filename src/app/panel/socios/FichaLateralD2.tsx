// Diseño 2 · la ficha del que está elegido, al costado de la lista (socios-ficha.png). Lo mismo que la ficha de siempre, en resumen:
// el estado con su motivo (el que calcula la base), Cobrar / WhatsApp / Congelar / Más, plan y teléfono, cómo paga, cuándo viene y los últimos pagos.
// Las pestañas llevan a la ficha completa en esa pestaña. Lo que la base no trae no se muestra.
import Link from "@/components/Enlace";
import { BotonCobrar } from "@/components/panel/cobrar/BotonCobrar";
import { Icono } from "@/components/ui/Icono";
import type { NumerosFicha, Historia } from "@/components/panel/organizacion/FichaNumeros";
import { fechaCorta, formatearCelular, formatearPesos } from "@/lib/formato";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import type { Ficha } from "./[id]/tipos";

const MEDIO: Record<string, string> = { efectivo: "efectivo", transferencia: "transf.", debito: "débito", credito: "crédito", mercadopago: "Mercado Pago", cuenta_corriente: "a cuenta" };
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const iniciales = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("");

const CANAL: Record<string, string> = { instagram: "Instagram", qr_cartel: "QR del cartel", whatsapp: "WhatsApp", recomendado: "Recomendado" };

export function FichaLateralD2({ f, numeros, historia, cierre, puedeCobrar, zona, volver, mensajeAviso, canal, semanas, ver = "resumen", hrefVer, verRutina }: {
  f: Ficha; numeros: NumerosFicha | null; historia: Historia | null; cierre: string | null; puedeCobrar: boolean; zona: string; volver: string; mensajeAviso?: string | null;
  canal?: string | null; semanas?: number[] | null; ver?: "resumen" | "historial"; hrefVer?: (v: "resumen" | "historial") => string; verRutina?: boolean;
}) {
  const s = f.socio;
  const nombre = `${s.nombre} ${s.apellido}`.trim();
  const a = f.acceso;
  const tono = a.color === "verde" ? "verde" : a.color === "rojo" ? "rojo" : a.color === "amarillo" || a.color === "naranja" ? "amarillo" : "gris";
  const palabra = s.dado_de_baja_en ? "DE BAJA" : a.puede ? (a.color === "amarillo" ? "PASA" : "PASA") : "NO PASA";
  const debe = a.para_regularizar && Number(a.para_regularizar) > 0 ? Number(a.para_regularizar) : 0;
  const wa = linkWhatsappSocio(s.telefono, mensajeAviso ?? null);
  const base = `/panel/socios/${s.id}`;
  const cuando = new Map((numeros?.cuando_viene ?? []).map((x) => [x.dia, x.veces]));
  const max = Math.max(1, ...cuando.values());
  const pagos = (f.pagos ?? []).filter((p) => p.estado !== "anulado").slice(0, 3);
  const aviso = (historia ?? []).find((h) => h.tipo === "aviso");
  const vinoPor = canal ? CANAL[canal] ?? canal : null;
  const maxSem = Math.max(1, ...(semanas ?? [0]));
  const bajo = semanas && semanas.length >= 8 ? { antes: Math.round(semanas.slice(0, 4).reduce((a, b) => a + b, 0) / 4), ahora: Math.round(semanas.slice(-2).reduce((a, b) => a + b, 0) / 2) } : null;
  const finde = (iso: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, day: "2-digit", month: "2-digit" }).format(new Date(iso));
  const medioHabitual = pagos[0]?.medio ? MEDIO[pagos[0].medio] ?? pagos[0].medio : null;
  const desde = new Date(s.creado_en);
  const edad = s.fecha_nacimiento ? Math.floor((Date.now() - new Date(s.fecha_nacimiento).getTime()) / 31_557_600_000) : null;
  return (
    <aside className="d2-ficha" aria-label={`Ficha de ${nombre}`} data-ficha-lateral={s.id}>
      <div className="d2-fh">
        <span className="d2-av" data-tn={tono} aria-hidden>{iniciales(nombre)}</span>
        <div className="min-w-0 flex-1">
          <h2 className="d2-fn">{nombre}</h2>
          <small>{[s.dni ? `DNI ${s.dni}` : null, `socio desde ${MESES[desde.getMonth()].slice(0, 3)} ${desde.getFullYear()}`, edad != null ? `${edad} años` : null].filter(Boolean).join(" · ")}</small>
        </div>
        <Link href={volver} className="d2-x d2-toque" aria-label="Cerrar la ficha" scroll={false}><Icono nombre="cerrar" /></Link>
      </div>
      <div className="d2-est" data-tn={tono} data-estado-ficha>
        <span className="d2-np2" data-tn={tono}>{palabra}</span>
        <span className="d2-est-t">{a.texto}{debe > 0 ? ` · debe ${formatearPesos(debe)}` : ""}</span>
      </div>
      <div className="d2-acts2">
        {puedeCobrar && !s.dado_de_baja_en && <BotonCobrar socioId={s.id} origen="otro" cuota className="d2-pildora d2-p d2-toque"><Icono nombre="plata" /> Cobrar</BotonCobrar>}
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="d2-pildora d2-g d2-toque" data-whatsapp-ficha><Icono nombre="mensaje" /> WhatsApp</a>}
        <Link href={`${base}#congelar`} className="d2-pildora d2-g d2-toque"><Icono nombre="pausa" /> Congelar</Link>
        <Link href={base} className="d2-pildora d2-g d2-toque" data-ficha-completa>⋯ Más</Link>
      </div>
      <nav className="d2-tabs2" aria-label="Ficha">
        {hrefVer ? <Link href={hrefVer("resumen")} scroll={false} aria-current={ver === "resumen" ? "true" : undefined}>Resumen</Link> : <span aria-current="true">Resumen</span>}
        <Link href={`${base}?pestana=pagos`}>Pagos</Link>
        <Link href={`${base}?pestana=asistencia`}>Asistencia</Link>
        {verRutina && <Link href={`/panel/rutinas/socio?id=${s.id}`}>Rutina</Link>}
        <Link href={`${base}?pestana=notas`}>Notas</Link>
        {hrefVer && <Link href={hrefVer("historial")} scroll={false} aria-current={ver === "historial" ? "true" : undefined}>Historial</Link>}
      </nav>
      <div className="d2-kv">
        <div><span>Plan</span><b>{f.membresia ? `${f.membresia.plan}${f.membresia.precio != null ? ` · ${formatearPesos(f.membresia.precio)}` : ""}` : "Sin plan"}</b></div>
        <div><span>Teléfono</span><b>{s.telefono ? formatearCelular(s.telefono) : "—"}</b></div>
        <div><span>Cómo paga</span><b>{medioHabitual ? medioHabitual.charAt(0).toUpperCase() + medioHabitual.slice(1) : "—"}</b></div>
        {vinoPor ? <div data-vino-por><span>Vino por</span><b>{vinoPor}</b></div> : <div><span>{cierre ? "Cubierto hasta" : "Última vez"}</span><b>{cierre ?? (numeros?.ultima_vez ? fechaCorta(numeros.ultima_vez, zona) : "—")}</b></div>}
      </div>
      {ver === "historial" ? (
        <ul className="d2-pagos" data-historial-ficha>
          {(historia ?? []).length === 0 && <li><span>Todavía no hay movimientos.</span></li>}
          {(historia ?? []).slice(0, 12).map((h, i) => <li key={i}><span>{finde(h.en)} · {h.detalle}</span>{h.monto != null && <b>{formatearPesos(Number(h.monto))}</b>}</li>)}
        </ul>
      ) : (
        <>
          {semanas && semanas.some((v) => v > 0) && (
            <div className="d2-vez" data-veces-semana>
              <div className="d2-vez-t"><span>Veces por semana · últimas {semanas.length}</span>{bajo && bajo.ahora < bajo.antes && <span className="d2-baja">bajó de {bajo.antes} a {bajo.ahora}</span>}</div>
              <div className="d2-vez-barras">
                {semanas.map((v, i) => <i key={i} title={`${v} ${v === 1 ? "día" : "días"}`} style={{ height: `${Math.max(6, (v / maxSem) * 100)}%` }} data-tope={v === 0 ? "cero" : undefined} />)}
              </div>
            </div>
          )}
          {cuando.size > 0 && (
            <div className="d2-vez" data-cuando-viene>
              <div className="d2-vez-t"><span>Cuándo viene · últimas 12 semanas</span><span>{numeros?.veces_mes ?? 0} este mes</span></div>
              <div className="d2-vez-barras">
                {DIAS.map((d, i) => <i key={d} title={`${d}: ${cuando.get(i + 1) ?? 0}`} style={{ height: `${Math.max(6, ((cuando.get(i + 1) ?? 0) / max) * 100)}%` }} data-tope={(cuando.get(i + 1) ?? 0) === max ? "si" : undefined}><span>{d}</span></i>)}
              </div>
            </div>
          )}
          {pagos.length > 0 && (
            <ul className="d2-pagos" data-ultimos-pagos>
              {pagos.map((p) => (
                <li key={p.id}><span>Pagó {MESES[new Date(p.fecha).getMonth()]} · {MEDIO[p.medio] ?? p.medio}</span><b>{formatearPesos(p.monto)}</b></li>
              ))}
            </ul>
          )}
          {aviso && <p className="d2-aviso" data-aviso-ficha><Icono nombre="mensaje" /> Le avisaste el {finde(aviso.en)}</p>}
        </>
      )}
    </aside>
  );
}
