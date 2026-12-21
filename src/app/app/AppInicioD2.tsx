// Inicio de la app del socio con el diseño 2 (molde docs/base/diseno/app-socio-referencia.html): saludo, el estado lleno de color con su QR,
// tres accesos, las clases de hoy, la rutina de hoy y el mes. Todo sale de lo que el Inicio ya lee; lo que la base no tiene no se muestra.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";
import "@/components/d2/d2.css";

type Reserva = { reserva_id: string; actividad: string; emoji: string | null; inicio: string; estado: string; posicion: number | null };

export function AppInicioD2({ gimnasio, hoyTexto, nombre, sinLeer, color, puede, texto, planNombre, hasta, debePagar, semanas, q, reservasHoy, zona, rutina, entradasMes, hayClases, children }: {
  gimnasio: string; hoyTexto: string; nombre: string; sinLeer: number | null; color: string; puede: boolean; texto: string | null; planNombre: string | null; hasta: string | null;
  debePagar: boolean; semanas: number | null; q: string; reservasHoy: Reserva[]; zona: string; rutina: { nombre: string } | null; entradasMes: number | null; hayClases: boolean; children: ReactNode;
}) {
  const hora = (m: string) => new Intl.DateTimeFormat("es-AR", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
  const titulo = !puede ? "No podés entrar" : debePagar ? "Por vencer" : "Al día";
  return (
    <div className="d2 d2-app" data-app-d2>
      <header className="d2-app-cab">
        <div><p className="d2-mu">{gimnasio} · {hoyTexto}</p><h1 data-hola>Hola, {nombre}</h1></div>
        {sinLeer !== null && (
          <Link href="/app/novedades" data-campana={sinLeer} className="d2-app-camp d2-toque" aria-label={sinLeer ? `Novedades: ${sinLeer} sin ver` : "Novedades"}>
            <Icono nombre="campana" />{sinLeer > 0 && <i>{sinLeer > 99 ? "99+" : sinLeer}</i>}
          </Link>
        )}
      </header>
      <section className="d2-app-hero" data-tn={["verde", "amarillo", "rojo"].includes(color) ? color : "gris"} data-estado-app={color}>
        <div className="d2-app-hero-ar"><b>{planNombre ?? "Tu plan"}</b>{semanas ? <span><Icono nombre="fuego" /> {semanas} semanas seguidas</span> : null}</div>
        <p className="d2-app-estado">{titulo}</p>
        <p className="d2-app-sub">{texto}{hasta && puede ? ` · cubierto hasta el ${hasta}` : ""}</p>
        {children}
      </section>
      <nav className="d2-app-acc" aria-label="Accesos">
        <Link href={`/app/plan${q}`} className="d2-g d2-toque" data-acc="pagar"><Icono nombre="plata" /> Pagar</Link>
        <Link href={`/app/plan${q}`} className="d2-g d2-toque" data-acc="plan"><Icono nombre="tarjeta" /> Mi plan</Link>
        <Link href="#referir" className="d2-g d2-toque" data-acc="amigo"><Icono nombre="usuarios" /> Traer amigo</Link>
      </nav>
      {hayClases && (
        <section className="d2-app-card" data-clases-hoy>
          <div className="d2-cl-lado-cab"><h2 className="d2-h2">Clases de hoy</h2><Link href={`/app/clases${q}`} className="d2-mu">Ver semana</Link></div>
          {reservasHoy.length === 0 ? <p className="d2-mu">No tenés clases anotadas hoy.</p> : (
            <ul>{reservasHoy.map((r) => (
              <li key={r.reserva_id}><b className="d2-app-hora">{hora(r.inicio)}</b><span>{r.actividad}</span>
                <span className="d2-etq" data-tn={r.estado === "espera" ? "amarillo" : "verde"}>{r.estado === "espera" ? `${r.posicion}° en espera` : "Anotada"}</span></li>))}</ul>
          )}
        </section>
      )}
      {rutina && (
        <section className="d2-app-card" data-rutina-hoy>
          <div className="d2-cl-lado-cab"><h2 className="d2-h2">Mi rutina de hoy</h2></div>
          <div className="d2-ln"><b>{rutina.nombre}</b><Link href={`/app/rutina${q}`} className="d2-pildora d2-p d2-toque" data-empezar>Empezar</Link></div>
        </section>
      )}
      {entradasMes !== null && (
        <section className="d2-app-card d2-app-mes" data-este-mes>
          <Icono nombre="calendario" /><div><b>Este mes viniste {entradasMes} {entradasMes === 1 ? "vez" : "veces"}</b></div>
        </section>
      )}
    </div>
  );
}
