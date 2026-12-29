// Diseño 2 · Inicio (docs/base/diseno/inicio-nuevo.png + inicio-referencia.html). Solo se usa con la llave diseno_2.
// Muestra lo mismo que el Inicio de siempre (mismos datos, mismos viajes a la base) con las piezas del molde: ni una cuenta nueva acá.
import Link from "@/components/Enlace";
import type { ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";
import { Hace } from "@/components/ui/Hace";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { UltimasEntradas, type EntradaVivo } from "@/components/panel/UltimasEntradas";
import { EntradaInicio } from "@/components/panel/EntradaInicio";
import { LISTA_DEL_NUMERO, type NumeroInicio } from "@/components/panel/NumerosInicio";
import type { PlataEnJuegoDatos } from "@/components/panel/organizacion/PlataEnJuego";
import { BotonPildora, FilaTarea, TarjetaNumero } from "@/components/d2/componentes";
import { fechaLarga, formatearPesos, saludo } from "@/lib/formato";
import { linkWhatsappSocio } from "@/lib/whatsapp";
import { rutaDisponible } from "@/lib/panel/secciones";
import { sedeActiva } from "@/lib/panel/sede";
import type { PanelGimnasio } from "@/lib/panel/servidor";

type ParaHacer = { clave: string; emoji: string; texto: string; cantidad: number; href: string };
type Ahora = { tipo: string; emoji: string; titulo: string; detalle?: string; hora?: string; href?: string; tono?: string };
type Cumple = { socio_id: string; nombre: string; telefono: string | null; cumple: number; mensaje: string };

const TONO_DEL_NUMERO: Record<string, "verde" | "rojo" | "amarillo"> = {
  cobrado: "verde", caja_turno: "verde", no_vienen: "rojo", plata_riesgo: "rojo", bajas_mes: "rojo", a_cobrar: "amarillo", deben: "amarillo", por_vencer: "amarillo", vencen: "amarillo",
};
const VIA: Record<string, string> = { recepcion: "DNI", qr_socio: "QR", qr_pared: "QR", kiosco: "Tablet", nfc: "Llavero", molinete: "Molinete" };

export function CabezaD2({ panel }: { panel: PanelGimnasio }) {
  const zona = panel.gimnasio.zona_horaria;
  let sede: string | null = null;
  try { sede = sedeActiva(panel).sede.nombre; } catch { sede = null; }
  const verMes = rutaDisponible("/panel/resultado", panel.yo.rol, panel.secciones_apagadas);
  return (
    <header className="d2-cab" data-cabeza-d2>
      <div className="min-w-0">
        <p className="d2-fecha first-letter:uppercase">{fechaLarga(new Date(), zona)} · {panel.gimnasio.nombre}</p>
        <h1 className="d2-titulo">{saludo(new Date(), zona)}, {panel.yo.nombre} <Icono nombre="salir" /></h1>
      </div>
      <div className="d2-der">
        <span className="contents" data-slot-hoja-d2 />
        {verMes && (
          <span className="d2-seg" role="group" aria-label="Período">
            <span aria-current="true">Hoy</span>
            <Link href="/panel/resultado" className="d2-toque">El mes</Link>
          </span>
        )}
        {sede && <span className="d2-pill"><em>Sede</em> {sede}</span>}
        <span className="d2-hueco-campana" aria-hidden />
        <Link href="/panel/ayuda" className="d2-red d2-o d2-toque" aria-label="Ayuda" data-ayuda-redonda>?</Link>
      </div>
    </header>
  );
}

export function TopeD2({ panel, numeros, detalles, plata, hacerHoy, ahora, cumples, entradasVivo, puedeCobrar, puedeAlta, verEntradas }: {
  panel: PanelGimnasio; numeros: NumeroInicio[]; detalles: Record<string, string>; plata: PlataEnJuegoDatos | null; hacerHoy: ParaHacer[]; ahora: Ahora[];
  cumples: Cumple[]; entradasVivo: EntradaVivo[]; puedeCobrar: boolean; puedeAlta: boolean; verEntradas: boolean;
}) {
  const { rol } = panel.yo;
  const zona = panel.gimnasio.zona_horaria;
  const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
  const ultima = entradasVivo[0];
  const ok = (e: EntradaVivo) => e.resultado === "entro" || e.resultado === "entro_modo_aviso" || e.resultado === "forzado";

  // Los 4 números: los que eligió el dueño; con "Plata en juego hoy" (organización) en el tercer lugar, como el molde.
  const tarjetas: ReactNode[] = numeros.slice(0, 4).map((n) => {
    const lista = LISTA_DEL_NUMERO[n.clave];
    const href = lista && !panel.secciones_apagadas.includes(lista.seccion) ? lista.ruta : undefined;
    const tono = TONO_DEL_NUMERO[n.clave];
    return <TarjetaNumero key={n.clave} clave={n.clave} etiqueta={<><span aria-hidden><Icono nombre={n.emoji} sistema /></span> {n.etiqueta}</>}
      valor={n.formato === "pesos" ? formatearPesos(n.valor) : n.formato === "porcentaje" ? `${n.valor}%` : n.valor} sub={detalles[n.clave]} tono={tono} href={href} />;
  });
  if (plata && Number(plata.total) > 0) {
    const partes = [
      plata.vencen_hoy.cantidad > 0 && `${plata.vencen_hoy.cantidad} vencen`, plata.deben.cantidad > 0 && `${plata.deben.cantidad} deben`,
      plata.transferencias.cantidad > 0 && `${plata.transferencias.cantidad} transf.`, plata.interesados.cantidad > 0 && `${plata.interesados.cantidad} interesados`,
    ].filter(Boolean).join(" · ");
    const tarjeta = <TarjetaNumero key="plata_en_juego" atencion tono="amarillo" href="/panel/bloque/hoy" etiqueta={<span style={{ color: "var(--d2-am)" }}><Icono nombre="reloj-arena" sistema /> Plata en juego hoy</span>} valor={formatearPesos(plata.total)} sub={partes} />;
    if (tarjetas.length >= 3) tarjetas[2] = tarjeta; else tarjetas.push(tarjeta);
  }

  const filas = hacerHoy;
  const avisar = hacerHoy.find((x) => x.clave === "vencen_hoy");
  const cumple1 = cumples.find((c) => linkWhatsappSocio(c.telefono, c.mensaje));
  const waCumple = cumple1 ? linkWhatsappSocio(cumple1.telefono, cumple1.mensaje) : null;
  const ahoraHHmm = hora(new Date().toISOString());

  return (
    <div className="d2-tope" data-tope-d2>
      {rol !== "profe" && rutaDisponible("/panel/entrada", rol, panel.secciones_apagadas) && (
        <section aria-label="Entrada" className="d2-ent" data-inicio-d2-entrada>
          <EntradaInicio d2 puedeCobrar={puedeCobrar} puedeAlta={puedeAlta} pase={panel.cobra.pase} ultima={ultima ? `${ultima.socio}, ${hora(ultima.momento)}` : null} />
          {ultima ? (
            <div className="d2-pasa d2-resultado" data-color={["verde", "amarillo", "rojo"].includes(ultima.color) ? ultima.color : "gris"} data-ultimo-resultado={ultima.resultado}>
              <div className="d2-t"><span>Última · {VIA[ultima.via] ?? ultima.via}</span><span><Hace desde={ultima.momento} /></span></div>
              <div className="d2-g">{ok(ultima) ? "PASA" : "NO PASA"}</div>
              <div>
                <LinkPanel href={`/panel/socios/${ultima.socio_id}`} siNoEsta="texto" className="d2-nm" textoClassName="d2-nm">{ultima.socio}</LinkPanel>
                <div className="d2-sb">{ultima.texto}</div>
              </div>
            </div>
          ) : (
            <div className="d2-pasa d2-resultado" data-color="gris"><div className="d2-t"><span>Última entrada</span></div><div className="d2-g">—</div><div className="d2-sb">Todavía no entró nadie. Cuando alguien entre, el resultado aparece acá.</div></div>
          )}
        </section>
      )}

      <section aria-label="Números de hoy" className="d2-nums" data-numeros-d2>{tarjetas}</section>

      {rol !== "profe" && (
        <div className="d2-abajo">
          <section className="d2-caja" aria-labelledby="para-hacer" data-para-hacer={hacerHoy.length} style={{ minHeight: 0 }}>
            <div className="d2-tt"><h2 id="para-hacer">Para hacer hoy {hacerHoy.length > 0 && <span style={{ color: "var(--d2-am)", fontSize: 20 }}>{hacerHoy.length}</span>}</h2><span>Primero lo que más plata mueve</span></div>
            {hacerHoy.length === 0 ? <p className="d2-vacio">Nada para hacer por ahora: todo al día. <Icono nombre="estrella" /></p> : (
              <>
                <div className="d2-chips">
                  <span className="d2-chip" aria-current="true">Todo <em>{hacerHoy.length}</em></span>
                  {hacerHoy.map((x) => <Link key={x.clave} href={`/panel${x.href}`} className="d2-chip d2-toque" aria-label={x.texto}><Icono nombre={x.emoji} sistema /><em>{x.cantidad}</em></Link>)}
                </div>
                <div className="d2-filas">
                  {filas.map((x) => (
                    <FilaTarea key={x.clave} dato={x.clave} icono={<Icono nombre={x.emoji} sistema />} nombre={x.texto}
                      accion={<BotonPildora variante="p" href={`/panel${x.href}`} aria-label={`Ver: ${x.texto}`}>Ver</BotonPildora>} />
                  ))}
                </div>
                <div className="d2-pie">
                  {avisar && <BotonPildora variante="p" href={`/panel${avisar.href}`}><Icono nombre={avisar.emoji} sistema /> Avisar a los {avisar.cantidad} que vencen hoy</BotonPildora>}
                  <Link href="/panel/tareas" className="d2-ver">Ver los {hacerHoy.length}</Link>
                </div>
              </>
            )}
          </section>
          <div className="d2-col">
            <section className="d2-caja" aria-labelledby="ahora" style={{ flex: "none" }} data-ahora-d2>
              <div className="d2-tt"><h2 id="ahora">Ahora y lo que sigue</h2></div>
              {ahora.length === 0 ? <p className="d2-vacio">Nada pendiente por ahora. <Icono nombre="estrella" /></p> : ahora.slice(0, 4).map((a, i) => {
                const empezo = i === 0 && !!a.hora && a.hora <= ahoraHHmm;
                const cuerpo = (
                  <>
                    <span className="d2-h">{empezo ? "AHORA" : a.hora ?? "·"}</span>
                    <span className="d2-x"><Icono nombre={a.emoji} sistema /> <b>{a.titulo}</b> {a.detalle && <span>{a.detalle}</span>}</span>
                  </>
                );
                return a.href ? <Link key={`${a.tipo}-${i}`} href={`/panel${a.href}`} className="d2-sg" data-ahora={empezo ? "si" : "no"}>{cuerpo}</Link>
                  : <div key={`${a.tipo}-${i}`} className="d2-sg" data-ahora={empezo ? "si" : "no"}>{cuerpo}</div>;
              })}
              {cumples.length > 0 && (
                <div className="d2-cu" data-cumplen-hoy={cumples.length}>
                  <Icono nombre="estrella" /> <span className="d2-q"><b>Cumplen hoy:</b> {cumples.map((c) => c.nombre).join(", ")}</span>
                  {waCumple && <a href={waCumple} target="_blank" rel="noopener noreferrer" className="d2-pildora d2-p d2-toque">Saludar</a>}
                </div>
              )}
            </section>
            {verEntradas && (
              <section className="d2-caja" aria-labelledby="ultimas-entradas" style={{ flex: 1 }} data-ultimas-d2>
                <div className="d2-tt"><h2 id="ultimas-entradas">Últimas entradas</h2><span className="d2-vivo">● en vivo</span></div>
                <UltimasEntradas d2 iniciales={entradasVivo} zona={zona} />
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

