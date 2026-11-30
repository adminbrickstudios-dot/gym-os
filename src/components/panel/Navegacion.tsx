"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LINEA_GRUPO, type Acceso, type Grupo, type Seccion } from "@/lib/panel/secciones";
import type { BloqueMenu } from "@/lib/panel/organizacion";
import { GRUPOS_MANEJO } from "@/lib/panel/grupos-manejo";
import { pedirVivo } from "@/lib/panel/vivo-cliente";
import { EVENTO_PENDIENTES, ROJOS, hayAlgo, hayRojo, numeroDe, textoNumero, type Pendientes } from "@/lib/panel/pendientes";
import { EVENTO_COBRO_HECHO } from "./cobrar/evento";
import { Buscador } from "./Buscador";
import { Icono } from "@/components/ui/Icono";
import { LogoImagen } from "@/components/ui/LogoImagen";

type Props = {
  gimnasio: string;
  /** URL del logo del gimnasio, si cargó uno. */
  logo?: string | null;
  persona: string;
  rol: string;
  /** La clave del rol (dueno, encargado…): el nombre de arriba es para mostrar. */
  rolClave?: string;
  /** Las secciones que el gimnasio apagó: el número de la campana (que se pide junto con los del menú) no cuenta lo que lleva a una pantalla apagada. */
  apagadas?: string[];
  secciones: Seccion[];
  grupos: Grupo[];
  principales: Acceso[];
  buscaSocios: boolean;
  /** EQU-2 (D3): el profe ve nombre, foto y semáforo, sin abrir la ficha. */
  soloVerSocios?: boolean;
  /** VD-5: Ctrl+K ofrece "Cobrar" a cada socio. */
  puedeCobrar?: boolean;
  /** Desde la dirección de la plataforma: volver a elegir gimnasio (y al super admin). */
  cambiarGimnasio?: boolean;
  /** Pase 2.0 · organización (llave pase_2_organizacion): el menú en bloques. Sin esto, el menú de siempre. */
  bloques?: BloqueMenu[];
};

const activa = (actual: string, ruta: string) => (ruta === "/panel" ? actual === "/panel" : actual === ruta || actual.startsWith(`${ruta}/`));

/** VD-37: el número de una sección. Rojo solo si algo se pierde si no se actúa hoy; el resto, neutro. */
function Numero({ clave, n }: { clave: string; n: number }) {
  if (n <= 0) return null;
  const rojo = ROJOS.has(clave);
  return (
    <span data-pendiente={clave} data-numero={n} data-rojo={rojo ? "si" : "no"} aria-label={`${n} pendientes`}
      className={`ml-auto flex-none min-w-6 h-6 px-1.5 rounded-full text-[13px] font-bold grid place-items-center ${rojo ? "text-white" : "border border-[var(--borde)] bg-[var(--tarjeta-alta)] text-[var(--texto)]"}`}
      style={rojo ? { background: "var(--rojo)" } : undefined}>
      {textoNumero(n)}
    </span>
  );
}

function Item({ s, actual, alElegir, n = 0 }: { s: Pick<Seccion, "ruta" | "emoji" | "titulo"> & { descripcion?: string; clave?: string }; actual: string; alElegir?: () => void; n?: number }) {
  const on = activa(actual, s.ruta);
  return (
    <Link href={s.ruta} onClick={alElegir} aria-current={on ? "page" : undefined}
      className={`flex items-center gap-3 rounded-[var(--radio)] px-3 min-h-12 py-2 transition-colors ${on ? "bg-[var(--tarjeta-alta)]" : "hover:bg-[var(--tarjeta)]"}`}>
      <span className={`text-xl w-7 text-center ${on ? "text-[var(--acento)]" : "texto-suave"}`} aria-hidden><Icono nombre={s.emoji} sistema /></span>
      <span className="min-w-0">
        <span className={`block font-semibold leading-tight ${on ? "" : "text-[var(--texto)]"}`}>{s.titulo}</span>
        {s.descripcion && <span className="block text-[13px] texto-tenue leading-snug truncate">{s.descripcion}</span>}
      </span>
      {s.clave && <Numero clave={s.clave} n={n} />}
    </Link>
  );
}

/** Pase 2.0 · organización: el número de un bloque es la suma de los de sus pestañas; rojo si alguna es roja. */
const numeroBloque = (p: Pendientes | null, b: BloqueMenu) => b.secciones.reduce((n, c) => n + numeroDe(p, c), 0);
const claveNumero = (p: Pendientes | null, b: BloqueMenu) => b.secciones.find((c) => ROJOS.has(c) && numeroDe(p, c) > 0) ?? b.clave;
const bloqueActivo = (actual: string, b: BloqueMenu) => b.rutas.some((r) => activa(actual, r));

function BloqueItem({ b, actual, alElegir, pendientes, chico = false }: { b: BloqueMenu; actual: string; alElegir?: () => void; pendientes: Pendientes | null; chico?: boolean }) {
  const on = bloqueActivo(actual, b);
  return (
    <Link href={b.ruta} onClick={alElegir} aria-current={on ? "page" : undefined} data-bloque-menu={b.clave}
      className={`flex items-center gap-3 rounded-[var(--radio)] px-3 ${chico ? "min-h-10 py-1.5" : "min-h-12 py-2"} transition-colors ${on ? "bg-[var(--tarjeta-alta)]" : "hover:bg-[var(--tarjeta)]"}`}>
      <span className={`${chico ? "text-lg" : "text-xl"} w-7 text-center ${on ? "text-[var(--acento)]" : "texto-suave"}`} aria-hidden><Icono nombre={b.emoji} sistema /></span>
      <span className="min-w-0">
        <span className={`block font-semibold leading-tight ${on ? "" : "text-[var(--texto)]"}`}>{b.titulo}</span>
        {!chico && <span className="block text-[13px] texto-tenue leading-snug" data-linea-bloque>{b.linea}</span>}
      </span>
      <Numero clave={claveNumero(pendientes, b)} n={numeroBloque(pendientes, b)} />
    </Link>
  );
}

/** Vuelta grande 29/11 · ítem 2: el lateral muestra lo principal (de datos, por gimnasio y rol) y abajo "Manejo". En Manejo, o parado en una
 *  sección que no es principal, se despliega todo agrupado por tema (Hoy, Socios, Plata, Gimnasio, Equipo), chico y con cada grupo plegable. */
function MenuBloques({ bloques, actual, alElegir, pendientes }: { bloques: BloqueMenu[]; actual: string; alElegir?: () => void; pendientes: Pendientes | null }) {
  const principales = bloques.filter((b) => b.principal);
  const desplegado = actual === "/panel/manejo" || bloques.some((b) => !b.principal && bloqueActivo(actual, b));
  return (
    <nav aria-label="Secciones" className="space-y-5" data-menu-bloques data-menu-desplegado={desplegado ? "si" : "no"}>
      <div className="space-y-0.5" data-lateral-principal>
        <Item s={{ ruta: "/panel", emoji: "inicio", titulo: "Inicio" }} actual={actual} alElegir={alElegir} />
        {principales.map((b) => <BloqueItem key={b.clave} b={b} actual={actual} alElegir={alElegir} pendientes={pendientes} />)}
      </div>
      {desplegado && GRUPOS_MANEJO.map((g) => {
        const items = bloques.filter((b) => b.grupoManejo === g && !b.principal);
        if (!items.length) return null;
        return (
          <details key={g} open data-grupo={g} className="group">
            <summary className="titulo-grupo px-3 mb-1 cursor-pointer list-none flex items-center justify-between">{g}<span aria-hidden className="texto-tenue group-open:rotate-90 transition-transform">›</span></summary>
            <div className="space-y-0.5">{items.map((b) => <BloqueItem key={b.clave} b={b} actual={actual} alElegir={alElegir} pendientes={pendientes} chico />)}</div>
          </details>
        );
      })}
      {/* VD-63: el centro de ayuda, para todos los roles (no depende de ninguna sección). */}
      <div className="space-y-0.5"><Item s={{ ruta: "/panel/ayuda", emoji: "ayuda", titulo: "Ayuda" }} actual={actual} alElegir={alElegir} /></div>
      <Link href="/panel/manejo" onClick={alElegir} aria-current={actual === "/panel/manejo" ? "page" : undefined} data-boton-manejo
        className={`sticky bottom-0 flex items-center gap-3 rounded-[var(--radio)] px-3 min-h-12 font-semibold border border-[var(--borde)] bg-[var(--fondo)] ${actual === "/panel/manejo" ? "text-[var(--acento)]" : ""}`}>
        <span className="text-xl w-7 text-center" aria-hidden><Icono nombre="grilla" sistema /></span> Manejo
      </Link>
    </nav>
  );
}

function Menu({ props, actual, alElegir, pendientes }: { props: Props; actual: string; alElegir?: () => void; pendientes: Pendientes | null }) {
  if (props.bloques) return <MenuBloques bloques={props.bloques} actual={actual} alElegir={alElegir} pendientes={pendientes} />;
  return (
    <nav aria-label="Secciones" className="space-y-6">
      <Item s={{ ruta: "/panel", emoji: "inicio", titulo: "Inicio" }} actual={actual} alElegir={alElegir} />
      {props.grupos.map((g) => {
        const items = props.secciones.filter((s) => s.grupo === g);
        if (!items.length) return null;
        const principales = items.filter((s) => !s.secundaria);
        const mas = items.filter((s) => s.secundaria);
        // Lo de "Más" queda a un toque, y se abre solo si estás parado en una de esas pantallas o hay un número adentro.
        const masAbierto = mas.some((s) => activa(actual, s.ruta) || numeroDe(pendientes, s.clave) > 0);
        return (
          <div key={g} data-grupo={g}>
            <p className="titulo-grupo px-3">{g}</p>
            <p className="px-3 mb-1.5 text-[13px] texto-tenue leading-snug linea-grupo">{LINEA_GRUPO[g]}</p>
            <div className="space-y-0.5">{principales.map((s) => <Item key={s.clave} s={{ ...s, descripcion: undefined }} actual={actual} alElegir={alElegir} n={numeroDe(pendientes, s.clave)} />)}</div>
            {mas.length > 0 && (
              <details key={masAbierto ? "abierto" : "cerrado"} open={masAbierto} className="mt-0.5" data-mas-grupo={g}>
                <summary className="flex items-center gap-3 rounded-[var(--radio)] px-3 min-h-12 cursor-pointer texto-suave hover:bg-[var(--tarjeta)] list-none [&::-webkit-details-marker]:hidden">
                  <span className="w-7 text-center" aria-hidden><Icono nombre="abajo" /></span>
                  <span className="font-semibold">Más</span>
                  <span className="texto-tenue text-[13px]">{mas.length}</span>
                </summary>
                <div className="space-y-0.5">{mas.map((s) => <Item key={s.clave} s={{ ...s, descripcion: undefined }} actual={actual} alElegir={alElegir} n={numeroDe(pendientes, s.clave)} />)}</div>
              </details>
            )}
          </div>
        );
      })}
      {/* VD-63: el centro de ayuda, para todos los roles (no depende de ninguna sección). */}
      <div className="space-y-0.5"><Item s={{ ruta: "/panel/ayuda", emoji: "ayuda", titulo: "Ayuda", descripcion: "Preguntas cortas y cómo se hace" }} actual={actual} alElegir={alElegir} /></div>
    </nav>
  );
}

function Salir() {
  return (
    <form action="/salir" method="post">
      <button type="submit" className="boton w-full !justify-start text-[15px]"><Icono nombre="puerta" /> Cerrar sesión</button>
    </form>
  );
}

function Logo({ url, tam }: { url?: string | null; tam: string }) {
  if (!url) return null;
  return <LogoImagen src={url} className={`${tam} w-auto flex-none rounded-lg object-contain`} />;
}

export function Navegacion(props: Props) {
  const actual = usePathname();
  const [abierto, setAbierto] = useState(false);
  const porEnlace = useRef(false);
  useEffect(() => { document.body.style.overflow = abierto ? "hidden" : ""; }, [abierto]);
  // Regla 5 (FLUIDEZ): la hoja del menú se cierra con Esc y con el "atrás" del teléfono (que cierra el menú y no saca de la pantalla).
  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    const atras = () => setAbierto(false);
    const previo = history.state;
    history.pushState({ menu: 1 }, "");
    window.addEventListener("keydown", esc);
    window.addEventListener("popstate", atras);
    return () => {
      window.removeEventListener("keydown", esc);
      window.removeEventListener("popstate", atras);
      // Con la X o Esc se saca la entrada que sumó el menú. Con un enlace NO: un back() acá pisaba la navegación que el enlace estaba empezando (el menú del celular no llevaba a ningún lado); se le devuelve su estado a la entrada y listo.
      if (history.state?.menu === 1) { if (porEnlace.current) history.replaceState(previo, ""); else history.back(); }
      porEnlace.current = false;
    };
  }, [abierto]);

  // VD-37: los números salen de la base en un solo pedido. Se piden al cargar, al cambiar de pantalla,
  // al cobrar o resolver algo, y cada 60 s con la pestaña visible. Si falla se conserva el último número.
  const [pendientes, setPendientes] = useState<Pendientes | null>(null);
  useEffect(() => {
    let vivo = true;
    // Un evento (algo se resolvió) pide fresco: no reusa un pedido en vuelo ni una respuesta guardada. Al montar y por reloj se comparte.
    const pedir = (e?: unknown) => { void pedirVivo({ rol: props.rolClave ?? props.rol, apagadas: props.apagadas ?? [] }, e instanceof Event).then((x) => { if (vivo && x?.pendientes) setPendientes(x.pendientes); }); };
    const cuandoVuelve = () => { if (document.visibilityState === "visible") pedir(); };
    pedir();
    const cada = setInterval(cuandoVuelve, 60_000);
    document.addEventListener("visibilitychange", cuandoVuelve);
    window.addEventListener(EVENTO_PENDIENTES, pedir);
    window.addEventListener(EVENTO_COBRO_HECHO, pedir);
    return () => {
      vivo = false; clearInterval(cada);
      document.removeEventListener("visibilitychange", cuandoVuelve);
      window.removeEventListener(EVENTO_PENDIENTES, pedir);
      window.removeEventListener(EVENTO_COBRO_HECHO, pedir);
    };
  }, [actual]);

  return (
    <>
      {/* Compu: barra lateral fija */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-72 flex-col border-r border-[var(--borde)] px-4 py-5 overflow-y-auto">
        <p className="titulo text-2xl px-3 flex items-center gap-3 min-w-0"><Logo url={props.logo} tam="h-10 max-w-28" /><span className="truncate">{props.gimnasio}</span></p>
        <div className="mt-5 mb-6"><Buscador secciones={props.secciones} buscaSocios={props.buscaSocios} soloVer={props.soloVerSocios} puedeCobrar={props.puedeCobrar} rol={props.rolClave ?? props.rol} /></div>
        <Menu props={props} actual={actual} pendientes={pendientes} />
        <div className="mt-auto pt-8 space-y-3">
          <Link href="/panel/cuenta" onClick={() => setAbierto(false)} className="block px-3 text-sm hover:underline"><Icono nombre="persona" /> <span className="font-semibold">{props.persona}</span> <span className="texto-tenue">· {props.rol}</span></Link>
          {props.cambiarGimnasio && <Link href="/elegir" className="boton w-full !justify-start text-[15px]"><Icono nombre="repetir" /> Cambiar de gimnasio</Link>}
          <Salir />
        </div>
      </aside>

      {/* Celular: barra de arriba */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--fondo)] border-b border-[var(--borde)]">
        <div className="flex items-center gap-3 px-4 h-14">
          <p className="titulo text-xl flex-1 flex items-center gap-2 min-w-0"><Logo url={props.logo} tam="h-8 max-w-24" /><span className="truncate">{props.gimnasio}</span></p>
          <Buscador secciones={props.secciones} buscaSocios={props.buscaSocios} soloVer={props.soloVerSocios} puedeCobrar={props.puedeCobrar} rol={props.rolClave ?? props.rol} compacto />
        </div>
      </header>

      {/* Celular: las cuatro principales + menú */}
      <nav aria-label="Principales" className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--borde)] bg-[var(--fondo)] pb-[env(safe-area-inset-bottom)]">
        <ul className="grid grid-cols-5">
          {props.principales.map((a) => {
            const delBloque = props.bloques?.find((b) => b.ruta === a.ruta);
            const on = delBloque ? bloqueActivo(actual, delBloque) : activa(actual, a.ruta);
            const punto = delBloque ? numeroBloque(pendientes, delBloque) > 0 : numeroDe(pendientes, a.clave) > 0;
            const rojo = delBloque ? claveNumero(pendientes, delBloque) !== delBloque.clave : ROJOS.has(a.clave);
            return (
              <li key={a.clave}>
                <Link href={a.ruta} aria-current={on ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 h-16 text-[12px] font-semibold ${on ? "" : "texto-tenue"}`}>
                  <span className={`relative text-2xl ${on ? "" : "opacity-80"}`} aria-hidden>
                    <Icono nombre={a.emoji} sistema />
                    {punto && <span className="absolute -top-1 -right-2 size-2.5 rounded-full" style={{ background: rojo ? "var(--rojo)" : "var(--texto-tenue)" }} />}
                  </span>
                  {a.corto ?? a.titulo}
                </Link>
              </li>
            );
          })}
          {props.bloques ? (
          <li className="col-start-5">
            <Link href="/panel/manejo" aria-current={actual === "/panel/manejo" ? "page" : undefined} data-boton-manejo
              className={`w-full flex flex-col items-center justify-center gap-0.5 h-16 text-[12px] font-semibold ${actual === "/panel/manejo" ? "" : "texto-tenue"}`}>
              <span className="relative text-2xl" aria-hidden>
                <Icono nombre="grilla" sistema />
                {hayAlgo(pendientes) && <span data-menu-punto={hayRojo(pendientes) ? "rojo" : "neutro"} className="absolute -top-1 -right-2 size-2.5 rounded-full" style={{ background: hayRojo(pendientes) ? "var(--rojo)" : "var(--texto-tenue)" }} />}
              </span>Manejo
            </Link>
          </li>
          ) : (
          <li className="col-start-5">
            <button type="button" onClick={() => setAbierto(true)} className="w-full flex flex-col items-center justify-center gap-0.5 h-16 text-[12px] font-semibold texto-tenue">
              <span className="relative text-2xl" aria-hidden>
                <Icono nombre="menu" />
                {hayAlgo(pendientes) && <span data-menu-punto={hayRojo(pendientes) ? "rojo" : "neutro"} className="absolute -top-1 -right-2 size-2.5 rounded-full" style={{ background: hayRojo(pendientes) ? "var(--rojo)" : "var(--texto-tenue)" }} />}
              </span><span className="etq-menu">Menú</span><span className="etq-mas">Más</span>
            </button>
          </li>
          )}
        </ul>
      </nav>

      {abierto && (
        <div className="hoja lg:hidden fixed inset-0 z-40 bg-[var(--fondo)] overflow-y-auto px-4 pt-4 pb-24" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="flex items-center justify-between mb-6">
            <p className="titulo text-2xl">{props.bloques ? "Más" : "Menú"}</p>
            <button type="button" onClick={() => setAbierto(false)} className="boton !min-h-11 !px-4" aria-label="Cerrar menú"><Icono nombre="cerrar" /></button>
          </div>
          <Menu props={props} actual={actual} alElegir={() => { porEnlace.current = true; setAbierto(false); }} pendientes={pendientes} />
          <div className="mt-8 space-y-3">
            <Link href="/panel/cuenta" onClick={() => { porEnlace.current = true; setAbierto(false); }} className="block px-3 text-sm hover:underline"><Icono nombre="persona" /> <span className="font-semibold">{props.persona}</span> <span className="texto-tenue">· {props.rol}</span></Link>
            {props.cambiarGimnasio && <Link href="/elegir" className="boton w-full !justify-start text-[15px]"><Icono nombre="repetir" /> Cambiar de gimnasio</Link>}
            <Salir />
          </div>
        </div>
      )}
    </>
  );
}
