"use client";
import { useRecordadas } from "./recordar";
import { CambiarDeParte } from "./CambiarDeParte";
// Diseño 2 (llave diseno_2) · el menú lateral compacto de 220 px y la barra de abajo del celular. Igual a docs/base/diseno/*-referencia.html.
// Los números salen de la misma llamada compartida de siempre (pedirVivo); los ítems, de las secciones que el rol y el gimnasio ya tienen prendidas.
import { direccionFinal } from "@/lib/panel/organizacion";
import Link from "@/components/Enlace";
import { actuoDesde } from "@/components/actuo";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";
import type { Seccion } from "@/lib/panel/secciones";
import { pedirVivo } from "@/lib/panel/vivo-cliente";
import { EVENTO_PENDIENTES, ROJOS, hayAlgo, hayRojo, numeroDe, textoNumero, type Pendientes } from "@/lib/panel/pendientes";
import { EVENTO_COBRO_HECHO } from "./cobrar/evento";
import { Buscador } from "./Buscador";
import { Icono } from "@/components/ui/Icono";
import { LogoImagen } from "@/components/ui/LogoImagen";
import "@/components/d2/d2.css";

type Props = {
  gimnasio: string; logo?: string | null; persona: string; rol: string; rolClave?: string; apagadas?: string[];
  secciones: Seccion[]; buscaSocios: boolean; soloVerSocios?: boolean; puedeCobrar?: boolean; cambiarGimnasio?: boolean; conCantina?: boolean;
};

/** El menú de la imagen: grupos y orden fijos; cada ítem aparece solo si la sección existe para este rol y este gimnasio. */
const GRUPOS: { titulo: string; items: { clave: string; titulo: string }[] }[] = [
  { titulo: "Hoy", items: [{ clave: "entrada", titulo: "Entrada" }, { clave: "tareas", titulo: "Para hacer hoy" }, { clave: "clases", titulo: "Clases" }] },
  { titulo: "Socios", items: [{ clave: "socios", titulo: "Socios" }, { clave: "prospectos", titulo: "Interesados" }, { clave: "rutinas", titulo: "Rutinas" }] },
  { titulo: "Plata", items: [{ clave: "caja", titulo: "Caja" }, { clave: "planes", titulo: "Planes y precios" }, { clave: "resultado", titulo: "Resultado" }, { clave: "cantina", titulo: "Cantina" }] },
];
/** La barra del celular: Inicio / Entrada / Socios / Caja / Más. */
const BARRA = ["entrada", "socios", "caja"];

const activa = (actual: string, ruta: string) => (ruta === "/panel" ? actual === "/panel" : actual === ruta || actual.startsWith(`${ruta}/`));
const editable = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));

export function NavegacionD2(props: Props) {
  const recordadas = useRecordadas(`${props.gimnasio}.${props.persona}`);
  const como = (ruta: string) => recordadas[direccionFinal(ruta)] ?? ruta;
  const actual = usePathname();
  const router = useRouter();
  const [pendientes, setPendientes] = useState<Pendientes | null>(null);
  const [mas, setMas] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  // Cantina no es una sección del menú de siempre: entra solo con su llave y para dueño y encargado (lo decide el layout).
  const cantina = { clave: "cantina", ruta: "/panel/cantina", emoji: "carrito", titulo: "Cantina" } as unknown as Seccion;
  const porClave = new Map([...props.secciones, ...(props.conCantina ? [cantina] : [])].map((s) => [s.clave, s]));
  // La recepción contesta Mensajes desde el mostrador (R5): en su menú va a la vista, no detrás de "Más".
  // Etapa 21: Mensajes (consultas y quejas de los socios) quedó sin entrada en el menú del dueño y del encargado al pasar al diseño 2: va para todos los roles que tienen la sección.
  const conMensajes = GRUPOS.map((g) => (g.titulo === "Socios" ? { ...g, items: [...g.items, { clave: "mensajes", titulo: "Mensajes" }] } : g));
  const grupos = conMensajes.map((g) => ({ ...g, items: g.items.filter((i) => porClave.has(i.clave)).map((i) => ({ ...i, s: porClave.get(i.clave)! })) })).filter((g) => g.items.length);
  const planos = grupos.flatMap((g) => g.items);
  const rutas = planos.map((i) => i.s.ruta).join("|");

  useEffect(() => {
    let vivo = true;
    const pedir = (e?: unknown) => { void pedirVivo({ rol: props.rolClave ?? props.rol, apagadas: props.apagadas ?? [] }, e instanceof Event).then((x) => { if (vivo && x?.pendientes) setPendientes(x.pendientes); }); };
    const cuandoVuelve = () => { if (document.visibilityState === "visible") pedir(); };
    pedir();
    const cada = setInterval(cuandoVuelve, 60_000);
    document.addEventListener("visibilitychange", cuandoVuelve);
    window.addEventListener(EVENTO_PENDIENTES, pedir);
    window.addEventListener(EVENTO_COBRO_HECHO, pedir);
    return () => { vivo = false; clearInterval(cada); document.removeEventListener("visibilitychange", cuandoVuelve); window.removeEventListener(EVENTO_PENDIENTES, pedir); window.removeEventListener(EVENTO_COBRO_HECHO, pedir); };
  }, [actual]);

  // Atajos: Alt+1…9 → Inicio y cada sección del menú, en su orden. Nunca mientras se escribe en un campo.
  useEffect(() => {
    const destinos = ["/panel", ...(rutas ? rutas.split("|") : [])];
    const tecla = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || editable(e.target)) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > 9 || !destinos[n - 1]) return;
      e.preventDefault(); router.push(direccionFinal(destinos[n - 1]));
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [rutas, router]);

  // Etapa 23 · velocidad: con la pantalla quieta se precargan las secciones del menú, de a una; la que se está por tocar, en el acto.
  const precargar = useCallback(function precargarRuta(ruta: string) {
    // Después de guardar, Next borra lo precargado (onInvalidate): se vuelve a traer, para que el siguiente toque siga siendo al instante.
    const pedido = performance.now();
    router.prefetch(direccionFinal(ruta), { kind: PrefetchKind.FULL, onInvalidate: () => { if (actuoDesde(pedido)) window.setTimeout(() => precargarRuta(ruta), 500); } });
  }, [router]);
  useEffect(() => {
    const cola = ["/panel", ...(rutas ? rutas.split("|") : [])];
    let reloj = window.setTimeout(function seguir() {
      const ruta = cola.shift();
      if (!ruta) return;
      if (document.visibilityState === "visible") precargar(ruta);
      reloj = window.setTimeout(seguir, 250);
    }, 1200);
    return () => window.clearTimeout(reloj);
  }, [rutas, actual, precargar]);

  // "Más ▾" se cierra con Esc, tocando afuera y al cambiar de pantalla.
  useEffect(() => { setMas(false); }, [actual]);
  useEffect(() => {
    if (!mas) return;
    const fuera = (e: MouseEvent) => { if (caja.current && !caja.current.contains(e.target as Node)) setMas(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMas(false); };
    document.addEventListener("mousedown", fuera); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", fuera); document.removeEventListener("keydown", esc); };
  }, [mas]);

  // Para hacer hoy suma lo de sus pestañas (vencen hoy, transferencias, avisos…), como el bloque del menú anterior; en rojo si alguna lo es.
  const SUMA: Record<string, string[]> = { tareas: ["hoy", "tareas", "avisos", "vencen_hoy", "transferencias"] };
  const Numero = ({ clave: claveItem }: { clave: string }) => {
    const partes = SUMA[claveItem] ?? [claveItem];
    const n = partes.reduce((s, c) => s + numeroDe(pendientes, c), 0);
    const clave = partes.find((c) => ROJOS.has(c) && numeroDe(pendientes, c) > 0) ?? claveItem;
    return n > 0 ? <span className="d2-n" data-pendiente={clave} data-numero={n} data-rojo={ROJOS.has(clave) ? "si" : "no"} aria-label={`${n} pendientes`}>{textoNumero(n)}</span> : null;
  };
  const inicial = (props.persona.trim()[0] ?? "?").toUpperCase();

  return (
    <>
      {/* Compu: barra lateral de 220 px */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 d2-nav" data-menu-d2>
        <p className="d2-logo" title={props.gimnasio}>{props.logo ? <LogoImagen src={props.logo} className="h-7 w-auto max-w-full object-contain" /> : props.gimnasio}</p>
        <Buscador d2 secciones={props.secciones} buscaSocios={props.buscaSocios} soloVer={props.soloVerSocios} puedeCobrar={props.puedeCobrar} rol={props.rolClave ?? props.rol} />
        <nav aria-label="Secciones" className="flex flex-col gap-px flex-1 min-h-0 overflow-y-auto">
          <Link href="/panel" className="d2-it d2-toque" aria-current={actual === "/panel" ? "page" : undefined}><span className="d2-ic" aria-hidden><Icono nombre="inicio" sistema /></span>Inicio</Link>
          {grupos.map((g) => (
            <div key={g.titulo} className="flex flex-col gap-px" data-grupo-d2={g.titulo}>
              <div className="d2-gr">{g.titulo}</div>
              {g.items.map((i) => (
                <Link key={i.clave} href={como(i.s.ruta)} onPointerEnter={() => precargar(como(i.s.ruta))} onTouchStart={() => precargar(como(i.s.ruta))} className="d2-it d2-toque" aria-current={activa(actual, i.s.ruta) ? "page" : undefined} data-item-d2={i.clave}>
                  <span className="d2-ic" aria-hidden><Icono nombre={i.s.emoji} sistema /></span>{i.titulo}<Numero clave={i.clave} />
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="d2-yo" ref={caja}>
          {mas && (
            <div className="d2-mas" role="menu" data-mas-d2>
              <Link href="/panel/ayuda" className="d2-it d2-toque" role="menuitem"><span className="d2-ic" aria-hidden><Icono nombre="ayuda" sistema /></span>Ayuda</Link>
              <Link href="/panel/manejo" className="d2-it d2-toque" role="menuitem" data-boton-manejo><span className="d2-ic" aria-hidden><Icono nombre="grilla" sistema /></span>Manejo</Link>
              {props.cambiarGimnasio && <Link href="/elegir" className="d2-it d2-toque" role="menuitem"><span className="d2-ic" aria-hidden><Icono nombre="repetir" sistema /></span>Cambiar de gimnasio</Link>}
              <CambiarDeParte a="/app" className="d2-it d2-toque" />
              <form action="/salir" method="post"><button type="submit" className="d2-it d2-toque w-full" role="menuitem"><span className="d2-ic" aria-hidden><Icono nombre="puerta" sistema /></span>Cerrar sesión</button></form>
            </div>
          )}
          <button type="button" aria-expanded={mas} aria-haspopup="menu" onClick={() => setMas((v) => !v)} data-usuario-d2>
            <span className="d2-av" aria-hidden>{inicial}</span>
            <span className="min-w-0"><b className="block truncate">{props.persona}</b><span className="block" style={{ color: "var(--d2-mu)" }}>{props.rol} · Más ▾</span></span>
          </button>
        </div>
      </aside>

      {/* Celular: barra de arriba y, abajo, Inicio / Entrada / Socios / Caja / Más */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--fondo)] border-b border-[var(--borde)]">
        <div className="flex items-center gap-3 px-4 h-14">
          <p className="titulo text-xl flex-1 flex items-center gap-2 min-w-0">{props.logo && <LogoImagen src={props.logo} className="h-8 w-auto max-w-24 object-contain" />}<span className="truncate">{props.gimnasio}</span></p>
          <Buscador secciones={props.secciones} buscaSocios={props.buscaSocios} soloVer={props.soloVerSocios} puedeCobrar={props.puedeCobrar} rol={props.rolClave ?? props.rol} compacto />
        </div>
      </header>
      <nav aria-label="Principales" className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--borde)] bg-[var(--fondo)] pb-[env(safe-area-inset-bottom)]" data-barra-d2>
        <ul className="grid grid-cols-5">
          {[{ ruta: "/panel", titulo: "Inicio", icono: "inicio", clave: "inicio" }, ...BARRA.filter((c) => porClave.has(c)).map((c) => ({ ruta: porClave.get(c)!.ruta, titulo: porClave.get(c)!.corto ?? porClave.get(c)!.titulo, icono: porClave.get(c)!.emoji, clave: c })), { ruta: "/panel/manejo", titulo: "Más", icono: "grilla", clave: "mas" }].map((a) => (
            <li key={a.clave}>
              <Link href={a.ruta} onTouchStart={() => precargar(a.ruta)} onPointerEnter={() => precargar(a.ruta)} aria-current={activa(actual, a.ruta) ? "page" : undefined} data-boton-manejo={a.clave === "mas" ? "" : undefined}
                className={`d2-toque flex flex-col items-center justify-center gap-0.5 h-16 text-[12px] font-semibold ${activa(actual, a.ruta) ? "" : "texto-tenue"}`}>
                <span className="relative text-2xl" aria-hidden><Icono nombre={a.icono} sistema />
                  {a.clave === "mas" && hayAlgo(pendientes) && <span data-menu-punto={hayRojo(pendientes) ? "rojo" : "neutro"} className="absolute -top-1 -right-2 size-2.5 rounded-full" style={{ background: hayRojo(pendientes) ? "var(--rojo)" : "var(--texto-tenue)" }} />}
                </span>{a.titulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
