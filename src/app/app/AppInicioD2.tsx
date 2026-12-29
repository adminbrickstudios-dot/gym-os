// Inicio de la app del socio (molde docs/base/diseno/app-socio-referencia.html): gimnasio y fecha, saludo, el estado lleno de color con
// "Mostrar mi QR para entrar", Pagar / Congelar / Traer amigo, las clases de hoy, la rutina de hoy y el mes. Todo sale de la base.
import Link from "@/components/Enlace";
import type { ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";
import { Reservar } from "./clases/Reservar";
import "@/components/d2/d2.css";

export type ClaseDeHoy = { clase_id: string; actividad: string; emoji: string | null; hora: string; cupo: number | null; confirmadas: number; mia: string | null; posicion: number | null };
export type RutinaDeHoy = { dia: number; dias: number; titulo: string; ejercicios: number; ultima: string | null; hecho: boolean };

export function AppInicioD2({ cabecera, nombre, sinLeer, color, titulo, detalle, planNombre, semanas, qrTitulo, qrAbierto, acciones, q, socioId, clases, reserva, rutina, mes, botones, children }: {
  cabecera: string; nombre: string; sinLeer: number | null; color: string; titulo: string; detalle: string; planNombre: string | null; semanas: number | null;
  qrTitulo: string | null; qrAbierto: boolean; acciones: { pagar: boolean; congelar: boolean; amigo: boolean }; q: string; socioId: string;
  clases: ClaseDeHoy[] | null; reserva: boolean; rutina: RutinaDeHoy | null; mes: { veces: number; mejor: number | null } | null; botones: "sin-pagar" | "pagando"; children: ReactNode;
}) {
  return (
    <div className="d2 d2-app" data-app-d2>
      <header className="d2-app-cab">
        <div><p className="d2-mu" data-cabecera-app>{cabecera}</p><h1 data-hola>Hola, {nombre} <Icono nombre="salir" /></h1></div>
        {sinLeer !== null && (
          <Link href="/app/novedades" data-campana={sinLeer} className="d2-app-camp d2-toque" aria-label={sinLeer ? `Novedades: ${sinLeer} sin ver` : "Novedades"}>
            <Icono nombre="campana" />{sinLeer > 0 && <i>{sinLeer > 99 ? "99+" : sinLeer}</i>}
          </Link>
        )}
      </header>
      <section className="d2-app-hero" data-tn={["verde", "amarillo", "rojo"].includes(color) ? color : "gris"} data-estado-app={color}>
        <div className="d2-app-hero-ar"><b>{planNombre ?? "Tu plan"}</b>{semanas ? <span><Icono nombre="fuego" /> {semanas} {semanas === 1 ? "semana seguida" : "semanas seguidas"}</span> : null}</div>
        <p className="d2-app-estado">{titulo}</p>
        <p className="d2-app-sub">{detalle}</p>
        {qrTitulo ? (
          <details className="d2-app-qr" open={qrAbierto} data-abrir-qr>
            <summary className="d2-toque"><Icono nombre="llave" /> {qrTitulo}</summary>
            {children}
          </details>
        ) : children}
      </section>
      <nav className="d2-app-acc" aria-label="Accesos" data-botones-inicio data-modo-botones={botones}>
        {acciones.pagar && <Link href={`/app/historial${q}`} className="d2-toque" data-acc="pagar" data-boton-inicio="pagar"><Icono nombre="plata" /> Pagar</Link>}
        {acciones.congelar && <Link href={`/app/cuenta${q}`} className="d2-toque" data-acc="congelar" data-boton-inicio="congelar"><Icono nombre="pausa" /> Congelar</Link>}
        {acciones.amigo && <Link href={`/app/yo${q}#referir`} className="d2-toque" data-acc="amigo" data-boton-inicio="amigo"><Icono nombre="usuarios" /> Traer amigo</Link>}
      </nav>
      {clases && (
        <section className="d2-app-card" data-clases-hoy>
          <div className="d2-app-card-cab"><h2 className="d2-h2">Clases de hoy</h2><Link href={`/app/clases${q}`} className="d2-mu">Ver semana</Link></div>
          {clases.length === 0 ? <p className="d2-mu">Hoy no quedan clases.</p> : (
            <ul>{clases.map((c) => (
              <li key={c.clase_id} data-clase-hoy={c.clase_id}>
                <b className={c.mia ? "d2-app-hora" : "d2-mu"}>{c.hora}</b>
                <span><b>{c.emoji ?? <Icono nombre="calendario" />} {c.actividad}</b>
                  {c.cupo != null && <span className={c.cupo - c.confirmadas <= 1 ? "d2-app-casi" : "d2-mu"}> · {c.confirmadas}/{c.cupo}</span>}</span>
                {c.mia ? <span className="d2-app-anotada">{c.mia === "espera" ? `${c.posicion}° en espera` : <><Icono nombre="ok" /> Anotada</>}</span>
                  : reserva ? <Reservar claseId={c.clase_id} socioId={socioId} lleno={c.cupo != null && c.confirmadas >= c.cupo} clase="d2-pildora d2-p d2-toque" /> : null}
              </li>))}</ul>
          )}
        </section>
      )}
      {rutina && (
        <section className="d2-app-card" data-rutina-inicio>
          <div className="d2-app-card-cab">
            <h2 className="d2-h2"><Link href={`/app/rutina${q}`} data-link-rutina>Mi rutina de hoy</Link></h2>
            <span className="d2-mu">Día {rutina.dia} de {rutina.dias}</span>
          </div>
          <div className="d2-app-rut"><b>{rutina.titulo} · {rutina.ejercicios} {rutina.ejercicios === 1 ? "ejercicio" : "ejercicios"}</b>
            {rutina.hecho ? <span className="d2-app-anotada"><Icono nombre="ok" /> Hecha</span> : <Link href={`/app/rutina/entrenar${q}`} className="d2-pildora d2-p d2-toque" data-empezar>Empezar</Link>}</div>
          {rutina.ultima && <p className="d2-mu">{rutina.ultima} <Icono nombre="pesa" /></p>}
        </section>
      )}
      {mes && (
        <section className="d2-app-card d2-app-mes" data-este-mes>
          <Icono nombre="calendario" />
          <div><b>Este mes viniste {mes.veces} {mes.veces === 1 ? "vez" : "veces"}</b>
            {mes.mejor ? <p className="d2-mu">la mejor racha del gimnasio es {mes.mejor} <Icono nombre="trofeo" /></p> : null}</div>
        </section>
      )}
    </div>
  );
}
