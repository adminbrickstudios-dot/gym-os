"use client";
import { useEffect, useState } from "react";
import { bloquesTv, estadoTv, type BloquesTv, type ClaseTv, type EstadoTv } from "./acciones";
import { Icono } from "@/components/ui/Icono";

const CADA_MS = 15000;

/**
 * La pantalla grande. Modo "clases": la clase de ahora con los anotados, su WOD y la que sigue. Modo "entradas": las últimas entradas en vivo.
 * En los dos, la gente que hay adentro como número. Pregunta cada 15 segundos. Nunca muestra el estado de pago de nadie.
 */
export function PantallaTv({ inicial }: { inicial: EstadoTv }) {
  const [e, setE] = useState(inicial);
  const [sinConexion, setSinConexion] = useState(false);
  const [reloj, setReloj] = useState(() => new Date());
  const [b, setB] = useState<BloquesTv | null>(null);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const r = await estadoTv();
        if (r.estado) { setE(r.estado); setSinConexion(false); } else setSinConexion(true);
        const rb = await bloquesTv(); if (rb.bloques) setB(rb.bloques);
      } catch { setSinConexion(true); }
    }, CADA_MS);
    const t = setInterval(() => setReloj(new Date()), 1000 * 20);
    return () => { clearInterval(id); clearInterval(t); };
  }, []);
  useEffect(() => { void bloquesTv().then((r) => { if (r.bloques) setB(r.bloques); }); }, []);
  // Los bloques que rotan: la clase siempre; los demás solo si tienen algo para mostrar (un bloque vacío no se dibuja).
  const lista = b?.activa ? (b.bloques ?? []).filter((k) => k === "clase" || (k === "constantes" && b.constantes?.length) || (k === "cumples" && b.cumples?.length) || (k === "novedades" && b.novedades?.length) || (k === "promos" && b.promos?.length)) : [];
  const seg = b?.rotar_segundos ?? 12;
  useEffect(() => {
    if (lista.length < 2) return;
    const id = setInterval(() => setIdx((i) => i + 1), seg * 1000);
    return () => clearInterval(id);
  }, [lista.length, seg]);
  const actual = lista.length ? lista[idx % lista.length] : "clase";
  const hora = (m: string | Date) => new Intl.DateTimeFormat("es-AR", { timeZone: e.zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(m));
  const entradas = e.modo === "entradas";
  if (b?.activa && b.noche) {
    return (
      <main className="min-h-dvh grid place-items-center bg-black text-white" data-tono="pista" data-tv="noche" data-tv-modo="noche">
        <p className="numero text-9xl opacity-40" aria-label="Hora">{hora(reloj)}</p>
      </main>
    );
  }
  return (
    <main className="min-h-dvh p-8 lg:p-12 flex flex-col gap-8" data-tono="pista" data-tv="lista" data-tv-modo={e.modo ?? "clases"}>
      <header className="flex items-baseline justify-between gap-6">
        <p className="titulo text-3xl">{e.gimnasio}{e.sede ? ` · ${e.sede}` : ""}</p>
        <div className="flex items-baseline gap-8">
          {typeof e.ocupacion === "number" && (
            <p className="texto-suave text-2xl" data-tv-ocupacion={e.ocupacion}>
              <Icono nombre="usuarios" /> <span className="numero text-5xl text-[var(--texto)]">{e.ocupacion}</span> {e.ocupacion === 1 ? "persona adentro" : "personas adentro"}
            </p>
          )}
          <p className="numero text-5xl" aria-label="Hora">{hora(reloj)}</p>
        </div>
      </header>
      {actual !== "clase" && b ? <BloqueTv k={actual} b={b} /> : entradas ? <Entradas e={e} hora={hora} /> : e.ahora ? <Ahora c={e.ahora} hora={hora} /> : (
        <section className="grow grid place-items-center text-center" data-tv-ahora="ninguna">
          <div><p className="text-7xl" aria-hidden><Icono nombre="reloj" /></p><p className="titular text-5xl mt-4">No hay clase ahora</p></div>
        </section>
      )}
      {!entradas && actual === "clase" && e.proxima && (
        <footer className="tarjeta p-6 flex flex-wrap items-baseline gap-x-6 gap-y-2" data-tv-proxima>
          <span className="texto-suave text-2xl">Después</span>
          <span className="numero text-4xl">{hora(e.proxima.inicio)}</span>
          <span className="titulo text-3xl"><Icono nombre={e.proxima.emoji ?? "calendario"} sistema /> {e.proxima.actividad}</span>
          {e.proxima.profe && <span className="texto-suave text-2xl">{e.proxima.profe}</span>}
          <span className="texto-suave text-2xl">{e.proxima.anotados.length} {e.proxima.anotados.length === 1 ? "anotado" : "anotados"}</span>
        </footer>
      )}
      {e.clases_hoy && <HoyEnElGimnasio e={e} hora={hora} />}
      {sinConexion && <p className="pildora pildora-amarillo self-start" role="status"><Icono nombre="alerta" /> Sin conexión: se muestra lo último que llegó</p>}
    </main>
  );
}

const LOGRO: Record<string, string> = { cumple: "cumple años", cincuenta_visitas: "50 visitas", cien_visitas: "100 visitas" };

/** Ítem 24: las clases de hoy con su cupo, la última hora y los logros del día. Nombre e inicial, nada de pagos. */
function HoyEnElGimnasio({ e, hora }: { e: EstadoTv; hora: (m: string) => string }) {
  const clases = (e.clases_hoy ?? []).filter((c) => !c.termino);
  const logros = e.logros ?? [];
  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" data-tv-hoy>
      <div className="tarjeta p-6 min-w-0">
        <p className="titulo text-3xl mb-3"><Icono nombre="calendario" /> Hoy</p>
        {clases.length === 0 ? <p className="texto-suave text-2xl">No quedan clases hoy.</p> : (
          <ul className="flex flex-wrap gap-x-8 gap-y-2" data-tv-clases-hoy={clases.length}>
            {clases.map((c) => (
              <li key={c.clase_id} className="text-2xl lg:text-3xl"><span className="numero">{hora(c.inicio)}</span> {c.actividad} <span className="texto-suave">{c.anotados}{c.cupo != null ? ` de ${c.cupo}` : ""}</span></li>
            ))}
          </ul>
        )}
      </div>
      <div className="tarjeta p-6 min-w-0 space-y-3">
        {typeof e.entradas_hora === "number" && <p className="text-2xl lg:text-3xl" data-tv-entradas-hora={e.entradas_hora}><span className="numero text-4xl">{e.entradas_hora}</span> entraron en la última hora</p>}
        {logros.length > 0 && (
          <ul className="space-y-1" data-tv-logros={logros.length}>
            {logros.map((l, i) => <li key={`${l.nombre}-${i}`} className="text-2xl lg:text-3xl font-semibold truncate"><Icono nombre={l.logro === "cumple" ? "regalo" : "trofeo"} /> {l.nombre} · {LOGRO[l.logro] ?? l.logro}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}

function Entradas({ e, hora }: { e: EstadoTv; hora: (m: string) => string }) {
  const lista = e.entradas ?? [];
  return (
    <section className="grow min-w-0" data-tv-entradas={lista.length}>
      <h1 className="titular text-6xl lg:text-7xl">Bienvenidos</h1>
      {lista.length === 0 ? <p className="texto-suave text-3xl mt-8" data-tv-sin-entradas>Todavía no entró nadie.</p> : (
        <ul className="mt-8 space-y-4">
          {lista.map((x, i) => (
            <li key={`${x.momento}-${i}`} className="flex items-baseline gap-6 border-b border-[var(--borde)] pb-3" data-tv-entrada>
              <span className="numero text-4xl lg:text-5xl texto-suave">{hora(x.momento)}</span>
              <span className={`font-semibold truncate ${i === 0 ? "text-6xl lg:text-7xl" : "text-4xl lg:text-5xl"}`}>{x.nombre}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Ahora({ c, hora }: { c: ClaseTv; hora: (m: string) => string }) {
  return (
    <section className="grow grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" data-tv-ahora={c.clase_id}>
      <div className="min-w-0">
        <p className="texto-suave text-2xl">{new Date(c.inicio) > new Date() ? "Empieza" : "Ahora"} · {hora(c.inicio)} a {hora(c.fin)}{c.profe ? ` · ${c.profe}` : ""}</p>
        <h1 className="titular text-7xl lg:text-8xl mt-2"><Icono nombre={c.emoji ?? "calendario"} sistema /> {c.actividad}</h1>
        <p className="texto-suave text-2xl mt-4">{c.anotados.length}{c.cupo != null ? ` de ${c.cupo}` : ""} {c.anotados.length === 1 ? "anotado" : "anotados"}</p>
        <ul className="mt-6 grid grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-3" data-tv-anotados={c.anotados.length}>
          {c.anotados.map((a, i) => <li key={`${a.nombre}-${i}`} className="text-4xl lg:text-5xl font-semibold truncate">{a.presente ? <><Icono nombre="ok" /> </> : null}{a.nombre}</li>)}
        </ul>
      </div>
      {c.wod && (
        <aside className="tarjeta p-8 min-w-0" data-tv-wod>
          <p className="titulo text-3xl mb-4"><Icono nombre="pesa" /> WOD</p>
          <p className="text-3xl lg:text-4xl whitespace-pre-line leading-snug">{c.wod}</p>
        </aside>
      )}
    </section>
  );
}

function BloqueTv({ k, b }: { k: string; b: BloquesTv }) {
  const titulo = k === "constantes" ? "Los más constantes del mes" : k === "cumples" ? "Hoy cumplen años" : k === "promos" ? "Promos" : "Novedades del gimnasio";
  const pesos = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
  return (
    <section className="grow grid place-items-center text-center" data-tv-bloque={k}>
      <div className="space-y-6">
        <h2 className="titular text-5xl">{titulo}</h2>
        {k === "constantes" && <ol className="space-y-3 text-4xl">{b.constantes?.map((c, i) => <li key={c.nombre}><span className="numero texto-suave mr-4">{i + 1}</span>{c.nombre} <span className="texto-suave text-3xl">· {c.veces} {c.veces === 1 ? "día" : "días"}</span></li>)}</ol>}
        {k === "cumples" && <ul className="space-y-3 text-5xl">{b.cumples?.map((n) => <li key={n}>{n}</li>)}</ul>}
        {k === "promos" && (
          <ul className="grid gap-8 text-4xl max-w-5xl" data-tv-promos>{b.promos?.map((p) => (
            <li key={p.titulo} className="flex items-center gap-8 text-left">
              {p.imagen_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.imagen_url} alt="" className="h-48 w-72 rounded-[var(--radio-grande)] object-cover" />}
              <span><span className="font-semibold">{p.titulo}</span>{p.precio != null && <span className="numero block text-6xl">{pesos(p.precio)}</span>}{p.hasta && <span className="texto-suave block text-3xl">Hasta el {p.hasta.slice(8, 10)}/{p.hasta.slice(5, 7)}</span>}</span>
            </li>))}</ul>
        )}
        {k === "novedades" && <ul className="space-y-4 text-4xl max-w-4xl">{b.novedades?.map((n) => <li key={n}>{n}</li>)}</ul>}
      </div>
    </section>
  );
}
