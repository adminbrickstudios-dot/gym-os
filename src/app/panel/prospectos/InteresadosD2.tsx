// Interesados con el diseño 2 (molde docs/base/diseno/interesados-referencia.html): el embudo arriba, cuatro columnas por etapa y «¿De dónde vienen?» al costado.
// Los números salen de prospectos_embudo y las tarjetas de prospectos_panel. «Contestar», «Invitar» y «Ofrecer plan» abren WhatsApp con wa.me (nunca se manda solo);
// el cambio de estado y la carga a mano siguen en la lista de siempre, al final.
import Link from "@/components/Enlace";
import { Icono } from "@/components/ui/Icono";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import type { Prospecto } from "./Prospectos";
import { MOTIVOS, ORIGEN, type DatosEmbudo, type Periodo } from "./periodos";

const pct = (parte: number, todo: number) => (todo > 0 ? `${Math.round((100 * parte) / todo)}%` : "—");
const hace = (m: string, ahora: number) => {
  const min = Math.max(0, Math.round((ahora - new Date(m).getTime()) / 60000));
  if (min < 60) return `hace ${Math.max(1, min)} min`;
  if (min < 60 * 24) return `hace ${Math.round(min / 60)} h`;
  const d = Math.round(min / 1440);
  return d === 1 ? "ayer" : `hace ${d} d`;
};
const ETAPAS = [["nuevo", "Nuevos", "Contestar"], ["contactado", "Hablamos", "Invitar"], ["vino", "Vino a probar", "Ofrecer plan"], ["socio", "Socio", "Ficha"]] as const;

import { MenuLista } from "@/components/d2/MenuLista";
export function InteresadosD2({ lista, embudo, periodo, base, pagina, ahora, conMenu = false }: { lista: Prospecto[]; embudo: DatosEmbudo | null; periodo: Periodo; base: string; pagina: string | null; ahora: number; conMenu?: boolean }) {
  const ir = (p: string) => `${base}${base.includes("?") ? "&" : "?"}periodo=${p}`;
  const sinContestar = lista.filter((p) => p.estado === "nuevo" && !p.ultimo_contacto).length;
  const noVolvieron = embudo ? embudo.no_vinieron.reduce((s, x) => s + Number(x.cantidad), 0) : lista.filter((p) => p.estado === "no").length;
  const topeOrigen = Math.max(1, ...(embudo?.por_origen ?? []).map((o) => Number(o.llegaron)));
  const porOrigen = new Map<string, { llegaron: number; socios: number }>();
  for (const o of embudo?.por_origen ?? []) { const a = porOrigen.get(o.origen) ?? { llegaron: 0, socios: 0 }; a.llegaron += Number(o.llegaron); a.socios += Number(o.socios); porOrigen.set(o.origen, a); }
  return (
    <div className="d2 d2-interesados" data-d2-pagina data-interesados-d2>
      <header className="d2-cab">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h1 className="d2-titulo">Interesados <Icono nombre="estrella" /></h1>
          <nav className="d2-seg" aria-label="Período" data-periodo-interesados>
            <Link href={ir("semana")} aria-current={periodo.clave === "semana" ? "true" : undefined}>Semana</Link>
            <Link href={ir("mes")} aria-current={periodo.clave === "mes" ? "true" : undefined}>Mes</Link>
          </nav>
        </div>
        <div className="d2-der">
          <Link href="/panel/prospectos/campanas" className="d2-pildora d2-g d2-toque" data-ir-campanas><Icono nombre="hoja" /> Campañas</Link>
          {pagina && <a href={pagina} target="_blank" rel="noopener noreferrer" className="d2-pildora d2-g d2-toque" data-link-anuncios><Icono nombre="enlace" /> Link para tus anuncios</a>}
          <a href="#lista-interesados" className="d2-pildora d2-p d2-toque" data-nuevo-interesado><Icono nombre="mas" /> Interesado</a>
          {conMenu && <MenuLista tipo="interesados" />}
        </div>
      </header>
      {embudo && (
        <div className="d2-in-embudo" data-embudo-d2>
          <section><h2>Consultaron</h2><b>{embudo.llegaron}</b></section><i>→ {pct(embudo.hablamos, embudo.llegaron)}</i>
          <section><h2>Les hablaste</h2><b>{embudo.hablamos}</b></section><i>→ {pct(embudo.vinieron, embudo.hablamos)}</i>
          <section><h2>Vinieron a probar</h2><b>{embudo.vinieron}</b></section><i>→ {pct(embudo.socios, embudo.vinieron)}</i>
          <section className="bien"><h2><Icono nombre="ok" /> Se hicieron socios</h2><b data-tn="verde">{embudo.socios}</b></section>
          <section className="mal" data-no-volvieron><h2>No volvieron</h2><b data-tn="rojo">{noVolvieron}</b>
            {embudo.no_vinieron.length > 0 && <p className="d2-mu" data-motivos-no>{embudo.no_vinieron.map((m) => `${MOTIVOS.find(([k]) => k === m.motivo)?.[1] ?? (m.motivo === "sin_contestar" ? "Sin contestar" : m.motivo === "pendiente" ? "Hablando" : "Sin motivo")} ${m.cantidad}`).join(" · ")}</p>}</section>
        </div>
      )}
      <div className="d2-in-pos">
        {ETAPAS.map(([clave, titulo, accion]) => {
          const filas = lista.filter((p) => p.estado === clave).slice(0, 8);
          const total = lista.filter((p) => p.estado === clave).length;
          return (
            <section key={clave} className="d2-in-col" data-etapa={clave}>
              <h2 className="d2-h2">{titulo} <small>{total}</small>{clave === "nuevo" && sinContestar > 0 && <span className="d2-etq" data-tn="rojo">{sinContestar} sin contestar</span>}</h2>
              {filas.length === 0 && <p className="d2-mu">Nadie por ahora.</p>}
              {filas.map((p) => {
                const wa = linkWhatsappSocio(p.telefono, pagina && p.mensaje && clave === "nuevo" ? `${p.mensaje}\n${pagina}` : p.mensaje);
                return (
                  <article key={p.id} className="d2-in-card" data-prospecto={p.id}>
                    <div><b>{p.nombre}</b><span className="d2-mu">{hace(p.creado_en, ahora)}</span></div>
                    {/* Etapa 22: cómo dijo que paga al anotarse online (lo guarda la base en «interés»). */}
                    {p.interes?.startsWith("Se anotó online") && <p className="d2-mu" data-como-paga><Icono nombre="plata" /> {p.interes.includes("transferencia") ? "Paga por transferencia" : "Paga en el mostrador"}</p>}
                    <div><span className="d2-chip">{ORIGEN[p.origen] ?? p.origen}</span>
                      {clave === "socio" && p.socio_id ? <Link href={`/panel/socios/${p.socio_id}`} className="d2-pildora d2-g d2-toque">{accion}</Link>
                        : wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="d2-pildora d2-p d2-toque" data-accion-interesado>{accion}</a>
                          : <span className="d2-mu">Sin teléfono</span>}</div>
                  </article>
                );
              })}
              {total > filas.length && <p className="d2-mu">+ {total - filas.length} más en la lista de abajo</p>}
            </section>
          );
        })}
        <aside className="d2-in-lado" data-de-donde-vienen>
          <h2 className="d2-h2">¿De dónde vienen?</h2>
          {porOrigen.size === 0 ? <p className="d2-mu">Todavía no hay consultas en este período.</p> : (
            <ul>{[...porOrigen].sort((a, b) => b[1].llegaron - a[1].llegaron).map(([o, v]) => (
              <li key={o}><div className="d2-ln"><span>{ORIGEN[o] ?? o}</span><span className="d2-mu">{v.llegaron} consultas · <b>{v.socios} socios</b></span></div>
                <i aria-hidden><i style={{ width: `${Math.max(3, (100 * v.llegaron) / topeOrigen)}%` }} /></i></li>))}</ul>
          )}
          <p className="d2-mu d2-in-pie">Los que probaron y no volvieron en 3 días aparecen en Para hacer hoy.</p>
        </aside>
      </div>
    </div>
  );
}
