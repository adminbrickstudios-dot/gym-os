"use client";
import { NoPagaTodo, MOTIVO_TRANSFERENCIA } from "./NoPagaTodo";
import { LinkPanel } from "@/components/panel/LinkPanel";
import { BotonCobrar } from "@/components/panel/cobrar/BotonCobrar";
import { EVENTO_COBRO_HECHO, type CobroHecho } from "@/components/panel/cobrar/evento";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { buscarSociosRapido, type ResultadoSocio } from "@/app/panel/acciones";
import { leerConReintento } from "@/lib/panel/lectura";
import { colorVar, PuntoEstado } from "@/components/panel/Estado";
import { formatearPesos } from "@/lib/formato";
import { leerConfigVisita, type RegistrarSalida } from "./ventana-acciones";
import { anularEntrada, cupoDejarPasar, leerLlavero, leerQR, modoPrueba, darPruebaGratis, pruebaPorDni, registrarEntrada, registrarSalida, terminarPausa, veredicto, type ResultadoSalida, type CupoDejarPasar, type Guia, type PromesaPago, type ResultadoIngreso, type Veredicto } from "./acciones";
import { FormDejarPasar } from "@/components/panel/FormDejarPasar";
import { Camara } from "./CamaraDinamica";
import { crearDetectorLector, esLecturaRepetida } from "./lector";
import { CartelEmergencia, useEmergencia } from "@/components/panel/CartelEmergencia";
import type { EmergenciaActiva } from "./emergencia-tipos";
import { Mensaje } from "@/components/ui/Mensaje";
import { Tilde } from "@/components/ui/Tilde";
import { Icono } from "@/components/ui/Icono";
import { InterruptorSonido } from "@/components/panel/InterruptorSonido";
import { Hace } from "@/components/ui/Hace";
import Link from "@/components/Enlace";
import type { ReactNode } from "react";
import "@/components/d2/d2.css";

/** Diseño 2 (entrada-nueva.png): lo que la página le pasa a la Puerta para dibujar la pantalla del molde (cabecera, atajos y la columna de la derecha). */
export type PuertaD2 = { fecha: string; pildoras: ReactNode; derecha: ReactNode; puedeAlta: boolean; puedePase: boolean; hayInvitados: boolean };
const INICIALES = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? "").join("");
const VIA_D2: Record<string, string> = { recepcion: "DNI", qr_socio: "QR", nfc: "llavero" };
const LIMPIA_EN = 10;   // segundos: el "no pasa" se limpia solo

const EMOJI: Record<string, string> = { verde: "ok", amarillo: "alerta", naranja: "alerta", rojo: "prohibido", gris: "ayuda" };

/** Un sonido por color, para no tener que mirar: agudo y corto si entra, grave y doble si no. */
function sonar(color: string) {
  try {
    const c = new AudioContext();
    const tonos: [number, number][] = color === "verde" ? [[880, 0.12]] : color === "rojo" || color === "gris" ? [[220, 0.18], [180, 0.28]] : [[560, 0.16], [560, 0.16]];
    let t = c.currentTime;
    for (const [f, d] of tonos) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = color === "verde" ? "sine" : "square"; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + d); t += d + 0.06;
    }
    setTimeout(() => void c.close(), 1500);
  } catch { /* sin audio: no pasa nada */ }
}
const CLAVE_SONIDO = "gymos.entrada.sonido";

/** La puerta: buscar, ver si puede entrar y por qué, y anotar la entrada. */
const ES_QR = /^GYMOS1\./;

/** Vuelta 1 · B: escribir "Testigo Vencida" y apretar Enter abría a "Testigo Pack Vencido" (orden alfabético). El nombre exacto, o el que empieza así, va primero. */
const plano = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
function exactoPrimero<T extends { nombre: string }>(socios: T[], q: string): T[] {
  const b = plano(q), peso = (s: T) => { const n = plano(s.nombre); return n === b ? 2 : n.startsWith(b) ? 1 : 0; };
  return [...socios].sort((x, y) => peso(y) - peso(x));
}

export function Puerta({ sedeId, conQr = false, conLlavero = false, esRecepcion = false, socioInicial = null, emergenciaInicial = null, emergenciaLeida = false, pruebaInicial = null, salidaInicial = null, textoInicial = "", d2 = null, conPase = false }: {
  /** Diseño 2: con esto la Puerta dibuja la pantalla del molde; sin esto (la llave apagada) es la de siempre. */ d2?: PuertaD2 | null;
  /** Llave caja_2: "Si hoy no puede pagar todo". */ conPase?: boolean;
  sedeId: string; conQr?: boolean; conLlavero?: boolean; esRecepcion?: boolean; socioInicial?: ResultadoSocio | null; emergenciaInicial?: EmergenciaActiva | null;
  /** Cacería (18/11): lo que la página ya leyó en su lote (la emergencia, el modo de prueba gratis y si se registra la salida): la pantalla no lo vuelve a pedir al abrir. */
  emergenciaLeida?: boolean; pruebaInicial?: "no" | "dia" | "clase" | null; salidaInicial?: RegistrarSalida | null;
  /** VD-29B: lo que llegó en ?q= (por ejemplo "entrada 12345678" desde Ctrl+K): el campo arranca con eso y busca. */
  textoInicial?: string;
}) {
  // VD-46M: el cartel rojo mientras la puerta está en emergencia (lo pregunta a la base cada 30 s).
  const emergencia = useEmergencia(sedeId, true, emergenciaInicial, emergenciaLeida);
  const [cupo, setCupo] = useState<CupoDejarPasar | null>(null);
  const [camara, setCamara] = useState(false);
  const [via, setVia] = useState<"recepcion" | "qr_socio" | "nfc">("recepcion");
  const [texto, setTexto] = useState(textoInicial);
  const [socios, setSocios] = useState<ResultadoSocio[]>([]);
  const [elegido, setElegido] = useState<ResultadoSocio | null>(null);
  const [v, setV] = useState<Veredicto | null>(null);
  const [hecho, setHecho] = useState<(ResultadoIngreso & { nombre: string; socioId?: string }) | null>(null);
  // VD-48: la salida (si el gimnasio la registra): DNI + S o la tecla S con el socio elegido.
  const [salidaModo, setSalidaModo] = useState<RegistrarSalida>(salidaInicial ?? "no");
  const [salio, setSalio] = useState<(ResultadoSalida & { nombre: string }) | null>(null);
  // VD-51: prueba gratis para un DNI que no existe (o que reservó desde la página).
  const [pruebaModo, setPruebaModo] = useState<"no" | "dia" | "clase">(pruebaInicial ?? "no");
  const [prueba, setPrueba] = useState<{ nombre: string; apellido: string; telefono: string; reservada: boolean; error: string | null } | null>(null);
  useEffect(() => { if (pruebaInicial) return; void modoPrueba().then((r) => { if (r.modo) setPruebaModo(r.modo); }); }, [pruebaInicial]);
  useEffect(() => { if (salidaInicial) return; void leerConfigVisita().then((r) => { if (r.config) setSalidaModo(r.config.registrar_salida ?? "no"); }); }, [salidaInicial]);
  const [guia, setGuia] = useState<Guia | null>(null);
  const [apto, setApto] = useState<string | null>(null);
  const [firmar, setFirmar] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [forzando, setForzando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [ocupado, empezar] = useTransition();
  // Diseño 2: el "no pasa" se limpia solo a los 10 s sin tocar nada (cada toque o tecla reinicia la cuenta).
  const [limpia, setLimpia] = useState(LIMPIA_EN);
  const [momentoVeredicto, setMomentoVeredicto] = useState(() => new Date().toISOString());
  const campo = useRef<HTMLInputElement>(null);
  // El sonido se prende o apaga por compu (es del mostrador, no del gimnasio).
  const [sonido, setSonido] = useState(true);
  useEffect(() => { try { setSonido(localStorage.getItem(CLAVE_SONIDO) !== "no"); } catch { /* sin almacenamiento */ } }, []);
  const cambiarSonido = () => setSonido((x) => { try { localStorage.setItem(CLAVE_SONIDO, x ? "no" : "si"); } catch { /* sin almacenamiento */ } return !x; });

  // Volviendo de cobrar (ENT-9): abre el veredicto nuevo de ese socio.
  const abrioInicial = useRef(false);
  useEffect(() => {
    campo.current?.focus();
    if (socioInicial && !abrioInicial.current) { abrioInicial.current = true; elegir(socioInicial); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Una búsqueda vieja no pisa a la nueva: cada respuesta se descarta si lo escrito ya cambió. `listaPara` dice para qué texto es la lista que se ve.
  const [listaPara, setListaPara] = useState("");
  const textoVivo = useRef(texto);
  useEffect(() => { textoVivo.current = texto; }, [texto]);
  useEffect(() => {
    const q = texto.trim();
    if (q.length < 2 || ES_QR.test(q)) { setSocios([]); setListaPara(""); return; }
    const t = setTimeout(async () => {
      let r: Awaited<ReturnType<typeof buscarSociosRapido>>;
      try { r = await leerConReintento(() => buscarSociosRapido(q)); } catch { if (textoVivo.current.trim() === q) { setError("No se pudo buscar: revisá la conexión y probá de nuevo."); setListaPara(q); } return; }
      if (textoVivo.current.trim() !== q) return;
      setSocios(exactoPrimero(r.socios ?? [], q));
      setListaPara(q);
      setError(r.error ?? null);
    }, 150);
    return () => clearTimeout(t);
  }, [texto]);

  const reiniciar = () => { setTexto(""); setSocios([]); setElegido(null); setV(null); setGuia(null); setApto(null); setFirmar(null); setForzando(false); setMotivo(""); setTimeout(() => campo.current?.focus(), 0); };
  const elegir = (s: ResultadoSocio, yPasa = false) => empezar(async () => {
    setElegido(s); setHecho(null); setError(null); setForzando(false); setVia("recepcion");
    const r = await veredicto(s.socio_id, sedeId);
    if (r.error) { setError(r.error); return; }
    setV(r.v!); setGuia(r.guia ?? null); setApto(r.apto ?? null); setFirmar(r.firmar ?? null);
    // Diseño 2 · "Cobrar y que pase": cobrado, si la base ahora dice que puede, la entrada se anota en el mismo toque (la base decide; el cobro ya está hecho).
    if (yPasa && r.v!.puede) { navigator.vibrate?.(15); void confirmarEntrada(s, { elegido: s, v: r.v!, guia: r.guia ?? null, apto: r.apto ?? null, firmar: r.firmar ?? null, texto, socios }, false); return; }
    if (sonido) sonar(r.v!.color);
  });
  // QR (cámara o lector USB): si puede entrar, se anota solo; si no, queda el veredicto con el porqué.
  // QR (cámara o lector) o llavero: si puede entrar, se anota solo; si no, queda el veredicto con el porqué.
  const directo = useCallback(async (q: { socio?: { socio_id: string; nombre: string; numero: number } | null; error?: string }, forma: "recepcion" | "qr_socio" | "nfc") => {
    if (q.error || !q.socio) { setError(q.error ?? "No se pudo leer"); if (sonido) sonar("rojo"); campo.current?.focus(); return; }
    const s: ResultadoSocio = { ...q.socio, color: "gris", texto: "", puede: false, dado_de_baja: false };
    const r = await veredicto(s.socio_id, sedeId);
    if (r.error) { setError(r.error); return; }
    setError(null);
    if (sonido) sonar(r.v!.color);
    if (r.v!.puede) {
      const e = await registrarEntrada(s.socio_id, sedeId, undefined, forma);
      if (e.error) { setError(e.error); return; }
      setHecho({ ...e.r!, nombre: s.nombre, socioId: s.socio_id });
      campo.current?.focus();
      return;
    }
    setElegido(s); setVia(forma); setV(r.v!); setGuia(r.guia ?? null); setApto(r.apto ?? null); setFirmar(r.firmar ?? null);
  }, [sedeId, sonido]);
  const porQr = useCallback((codigo: string) => empezar(async () => {
    setCamara(false); setTexto(""); setHecho(null); setForzando(false);
    await directo(await leerQR(codigo.trim()), "qr_socio");
  }), [directo]);
  // Lo que escribió el lector de llaveros (sin espacios): si es el llavero de alguien, entra directo; si no, búsqueda normal.
  const porLlavero = (codigo: string, siNo: () => void) => empezar(async () => {
    const l = await leerLlavero(codigo.trim());
    if (!l.socio && !l.error) { siNo(); return; }
    setTexto(""); setHecho(null); setForzando(false);
    await directo(l, "nfc");
  });
  // C5 · Lector USB: el código llegó de corrido y terminó en Enter. Busca por QR, credencial (llavero) o DNI; el veredicto lo da la base.
  // Si no encuentra a nadie suena el error, el campo queda vacío y con el foco (la próxima lectura no se pega a esta). El mismo código dos veces seguidas es un solo ingreso.
  const detector = useRef(crearDetectorLector());
  const ultimaLectura = useRef<{ codigo: string; en: number } | null>(null);
  const porLectura = (crudo: string) => {
    const t = crudo.replace(/\./g, "").trim() || crudo.trim();
    if (!t) return;
    const ahora = Date.now();
    if (esLecturaRepetida(ultimaLectura.current, t, ahora)) return;
    ultimaLectura.current = { codigo: t, en: ahora };
    setTexto(""); setSocios([]); setHecho(null); setForzando(false);
    const noEsta = () => { setError("No encontramos a nadie con ese código."); if (sonido) sonar("rojo"); setTimeout(() => campo.current?.focus(), 0); };
    empezar(async () => {
      if (ES_QR.test(t)) { await directo(await leerQR(t), "qr_socio"); return; }
      if (conLlavero && /^[A-Za-z0-9-]{4,30}$/.test(t) && !/^\d{7,9}$/.test(t)) {
        const l = await leerLlavero(t);
        if (l.socio || l.error) { await directo(l, "nfc"); return; }
      }
      const r = await leerConReintento(() => buscarSociosRapido(t));
      if (r.error) { setError(r.error); if (sonido) sonar("rojo"); campo.current?.focus(); return; }
      const primero = r.socios?.[0];
      if (!primero) { noEsta(); return; }
      await directo({ socio: { socio_id: primero.socio_id, nombre: primero.nombre, numero: primero.numero ?? 0 } }, "recepcion");
    });
  };
  const volvioAntes = () => empezar(async () => {
    if (!elegido) return;
    const r = await terminarPausa(elegido.socio_id, sedeId);
    if (r.error) setError(r.error); else { setError(null); setV(r.v!); }
  });
  const deshacer = () => empezar(async () => {
    if (!hecho) return;
    const r = await anularEntrada(hecho.ingreso_id, "Anotada por error");
    if (r.error) setError(r.error); else setHecho(null);
  });
  const anotar = (forzar?: string, promesa?: PromesaPago) => {
    if (!elegido) return;
    // F0.4 · Si el veredicto ya dice que puede entrar, el aviso "Entró Fulana" sale en el mismo instante (provisorio, sin Deshacer)
    // y la base confirma por detrás. Si la base lo rechaza, vuelve atrás: el mismo veredicto en pantalla y el error con el porqué.
    // El aviso provisorio se pone ACÁ, fuera de la transición: dentro de ella, React lo guarda hasta que la acción del servidor termina.
    const optimista = !forzar && !promesa && !!v?.puede;
    const antes = { elegido, v, guia, apto, firmar, texto, socios };
    if (optimista) {
      setHecho({ ingreso_id: "", repetido: false, resultado: "entro", nombre: elegido.nombre, socioId: elegido.socio_id });
      navigator.vibrate?.(15);   // ítem 14: un toque corto al anotar la entrada
      reiniciar();
    }
    confirmarEntrada(elegido, antes, optimista, forzar, promesa);
  };
  const confirmarEntrada = (elegido: ResultadoSocio, antes: { elegido: ResultadoSocio; v: Veredicto | null; guia: Guia | null; apto: string | null; firmar: string | null; texto: string; socios: ResultadoSocio[] }, optimista: boolean, forzar?: string, promesa?: PromesaPago) => empezar(async () => {
    // Si la red se corta a mitad del pedido el servidor ni contesta (la acción lanza): se trata como un error más, con la vuelta atrás.
    const r = await registrarEntrada(elegido.socio_id, sedeId, forzar, via, promesa).catch(() => ({ error: "No se pudo anotar la entrada: se cortó la conexión. Revisá internet y probá de nuevo." } as Awaited<ReturnType<typeof registrarEntrada>>));
    if (r.error) {
      setError(r.error);
      if (optimista) { setHecho(null); setElegido(antes.elegido); setV(antes.v); setGuia(antes.guia); setApto(antes.apto); setFirmar(antes.firmar); setTexto(antes.texto); setSocios(antes.socios); }
      return;
    }
    setHecho({ ...r.r!, nombre: elegido.nombre, socioId: elegido.socio_id });
    if (!optimista) reiniciar();
  });
  const dniEscrito = texto.replace(/\./g, "").trim();
  const abrirPrueba = () => empezar(async () => {
    const r = await pruebaPorDni(dniEscrito);
    if (r.error || !r.p) { setError(r.error ?? "No se pudo mirar la prueba"); return; }
    if (r.p.existe && r.p.usada) { setError(`Ya usó la prueba gratis el ${r.p.dia}: ofrecele un plan o un pase.`); return; }
    setError(null);
    setPrueba({ nombre: r.p.existe ? r.p.nombre ?? "" : "", apellido: "", telefono: r.p.existe ? r.p.telefono ?? "" : "", reservada: !!r.p.existe, error: null });
  });
  const darPrueba = () => empezar(async () => {
    if (!prueba) return;
    const x = await darPruebaGratis(sedeId, { dni: dniEscrito, nombre: prueba.nombre, apellido: prueba.apellido, telefono: prueba.telefono });
    if (x.error || !x.socioId) { setPrueba((p) => (p ? { ...p, error: x.error ?? "No se pudo dar la prueba" } : p)); return; }
    setPrueba(null);
    elegir({ socio_id: x.socioId, numero: x.numero ?? null, nombre: x.nombre ?? prueba.nombre, color: "gris", texto: "", puede: false, dado_de_baja: false });
  });
  const marcarSalida = (socioId: string, nombre: string) => empezar(async () => {
    const r = await registrarSalida(socioId, sedeId);
    if (r.error || !r.r) { setError(r.error ?? "No se pudo marcar la salida"); return; }
    setError(null); setHecho(null); setSalio({ ...r.r, nombre });
    if (sonido) sonar(r.r.registrada ? "verde" : "amarillo");
    reiniciar();
  });
  const salirConDni = (dni: string) => empezar(async () => {
    const r = await leerConReintento(() => buscarSociosRapido(dni));
    if (r.error) { setError(r.error); return; }
    const s = (r.socios ?? [])[0];
    if (!s) { setError(`No hay nadie con el DNI ${dni}.`); return; }
    const p = await registrarSalida(s.socio_id, sedeId);
    if (p.error || !p.r) { setError(p.error ?? "No se pudo marcar la salida"); return; }
    setError(null); setHecho(null); setSalio({ ...p.r, nombre: s.nombre });
    if (sonido) sonar(p.r.registrada ? "verde" : "amarillo");
    reiniciar();
  });

  // VD-5b: Cobrar abre la hoja sobre esta pantalla; al cobrar, el veredicto se recalcula (ahora en verde: Enter anota).
  const elegidoRef = useRef<ResultadoSocio | null>(null);
  useEffect(() => { elegidoRef.current = elegido; });
  useEffect(() => {
    const hecho = (e: Event) => {
      const c = (e as CustomEvent<CobroHecho>).detail;
      if (c.origen !== "entrada" || !elegidoRef.current || elegidoRef.current.socio_id !== c.socioId) return;
      elegir(elegidoRef.current, !!d2);
    };
    window.addEventListener(EVENTO_COBRO_HECHO, hecho);
    return () => window.removeEventListener(EVENTO_COBRO_HECHO, hecho);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Con el veredicto abierto: Enter anota (si puede), Esc vuelve, y escribir arranca otra búsqueda
  // (así el lector de DNI o llavero sigue andando sin tocar nada).
  useEffect(() => {
    if (!elegido || !v) return;
    const tecla = (e: KeyboardEvent) => {
      // El motivo de "dejar pasar" se escribe tranquilo; el buscador (aunque tenga el foco) no cuenta.
      if (forzando || ((e.target as HTMLElement)?.tagName === "INPUT" && e.target !== campo.current)) return;
      if (e.key === "Escape") { e.preventDefault(); reiniciar(); }
      else if (e.key === "Enter" && v.puede && !ocupado && (e.target as HTMLElement)?.tagName !== "BUTTON" && (e.target as HTMLElement)?.tagName !== "A") { e.preventDefault(); anotar(); }
      // (Sin atajo "S" acá: con el foco fuera del campo, una "S" es la primera letra de un nombre. La salida es el botón "Salida" o DNI + S en el campo.)
      // Una letra con el foco en otro lado: va al buscador, reemplazando lo que había (el onChange cierra el veredicto).
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== campo.current) { campo.current?.focus(); campo.current?.select(); }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  useEffect(() => { if (v) setMomentoVeredicto(new Date().toISOString()); setLimpia(LIMPIA_EN); }, [v, elegido]);
  useEffect(() => {
    if (!d2 || !elegido || !v || v.puede || forzando || ocupado) return;
    const reinicia = () => setLimpia(LIMPIA_EN);
    window.addEventListener("keydown", reinicia); window.addEventListener("pointerdown", reinicia);
    const id = setInterval(() => setLimpia((n) => n - 1), 1000);
    return () => { clearInterval(id); window.removeEventListener("keydown", reinicia); window.removeEventListener("pointerdown", reinicia); };
  }, [d2, elegido, v, forzando, ocupado]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (d2 && limpia <= 0 && elegido && v && !v.puede && !forzando) reiniciar(); }, [limpia]);

  const campoJsx = (
    <input
      ref={campo} value={texto} onChange={(e) => { setTexto(e.target.value); setElegido(null); setV(null); setHecho(null); setSalio(null); setPrueba(null); }}
      onKeyDown={(e) => {
        detector.current.tecla(e.key, e.timeStamp);
        if (e.key === "Enter" && detector.current.enter(e.timeStamp)) { e.preventDefault(); porLectura(e.currentTarget.value); return; }
        // VD-48: DNI + S marca la salida (solo si el gimnasio la registra).
        if (e.key.toLowerCase() === "s" && salidaModo !== "no" && !e.ctrlKey && !e.metaKey && !e.altKey && /^\d{6,9}$/.test(texto.replace(/\./g, "").trim())) {
          e.preventDefault(); if (!ocupado) salirConDni(texto.replace(/\./g, "").trim()); return;
        }
        if (e.key === "Enter" && ES_QR.test(texto.trim())) { e.preventDefault(); porQr(texto); return; }   // lector USB
        if (e.key === "Enter" && !elegido && conLlavero && /^[A-Za-z0-9-]{4,30}$/.test(texto.trim())) {
          e.preventDefault(); const primero = socios[0]; porLlavero(texto, () => { if (primero) elegir(primero); }); return;
        }
        if (e.key === "Enter" && socios[0] && !elegido) elegir(socios[0]);
        if (e.key === "Escape") reiniciar();
      }}
      placeholder={d2 ? "Juan Pérez, DNI o escaneá el QR" : "Nombre, DNI o número de socio"} className={d2 ? "d2-campo" : "campo !min-h-16 !text-xl"} aria-label="Buscar socio" autoComplete="off"
    />  );
  const medio = (
    <>
      {hecho && (
        <div role="status" className="tarjeta p-5 flex flex-wrap items-center gap-4" data-hecho={hecho.resultado} style={{ borderColor: colorVar(hecho.resultado === "rechazado" ? "rojo" : hecho.alerta_prestamo ? "amarillo" : "verde") }}>
          <span className="text-3xl" aria-hidden>{hecho.resultado === "rechazado" ? <Icono nombre="prohibido" /> : hecho.alerta_prestamo ? <Icono nombre="alerta" /> : <Tilde tamano={32} />}</span>
          <p className="text-lg font-semibold min-w-0 flex-1">
            {hecho.repetido ? `${hecho.nombre}: ${hecho.texto ?? "ya estaba anotado hace un momento"}` : hecho.resultado === "forzado" ? `${hecho.nombre}: entrada anotada (lo dejaste pasar)` : hecho.resultado === "rechazado" ? `${hecho.nombre}: anotado que no pudo entrar` : hecho.emergencia ? `Entró ${hecho.nombre} por la emergencia (queda marcado)` : `Entró ${hecho.nombre}`}
          </p>
          {!hecho.repetido && <button type="button" className="boton" disabled={ocupado || !hecho.ingreso_id} onClick={deshacer}><Icono nombre="deshacer" /> Deshacer</button>}
          {hecho.repetido && hecho.puede_salir && hecho.socioId && (
            <button type="button" className={`boton ${hecho.avisar_salida ? "boton-principal" : ""}`} disabled={ocupado} data-ventana-salida-boton
              onClick={() => marcarSalida(hecho.socioId!, hecho.nombre)}><Icono nombre="salir" /> Marcar salida</button>
          )}
        </div>
      )}
      {salio && (
        <div role="status" className="tarjeta p-5 flex flex-wrap items-center gap-4" data-ventana-salida={salio.registrada ? "registrada" : "sin-entrada"}>
          <span className="text-3xl" aria-hidden>{salio.registrada ? <Icono nombre="ok" /> : <Icono nombre="info" />}</span>
          <p className="text-lg font-semibold min-w-0 flex-1">{salio.registrada ? salio.texto : `${salio.nombre}: ${salio.texto}`}</p>
        </div>
      )}
      {error && !(elegido && v) && <Mensaje tipo="error">{error}</Mensaje>}

      {!elegido && socios.length > 0 && (
        <ul className="space-y-2">
          {socios.map((s) => (
            <li key={s.socio_id}>
              <button type="button" onClick={() => elegir(s)} className="fila">
                <PuntoEstado color={s.color} grande />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-lg truncate">{s.nombre} <span className="texto-tenue font-normal">#{s.numero}</span></span>
                  <span className="block texto-suave truncate">{s.texto}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!elegido && texto.trim().length >= 2 && socios.length === 0 && !error && listaPara !== texto.trim() && !ES_QR.test(texto.trim()) && (
        <p className="texto-suave text-lg" data-buscando>Buscando…</p>
      )}
      {!elegido && texto.trim().length >= 2 && socios.length === 0 && !error && listaPara === texto.trim() && (
        <div className="space-y-3">
          <p className="texto-suave text-lg">No encontramos a “{texto.trim()}”. <LinkPanel href={`/panel/socios/nuevo${/^\d{6,9}$/.test(dniEscrito) ? `?dni=${dniEscrito}` : /^[\p{L} '.-]{2,60}$/u.test(texto.trim()) ? `?nombre=${encodeURIComponent(texto.trim())}` : ""}`} className="underline">Darlo de alta</LinkPanel></p>
          {pruebaModo !== "no" && /^\d{6,9}$/.test(dniEscrito) && !prueba && (
            <button type="button" className="boton" data-ventana-prueba disabled={ocupado} onClick={abrirPrueba}><Icono nombre="regalo" /> Dar prueba gratis</button>
          )}
        </div>
      )}
      {prueba && (
        <form data-ventana-prueba-form className="tarjeta p-5 space-y-3" onSubmit={(e) => { e.preventDefault(); if (!ocupado && prueba.nombre.trim()) darPrueba(); }}>
          <p className="titulo text-xl"><Icono nombre="regalo" /> Prueba gratis · {dniEscrito}</p>
          {prueba.reservada && <p className="pildora pildora-azul !rounded-[var(--radio)] !px-4 !py-3 w-full" data-prueba-reservada><Icono nombre="persona" /> Reservó desde la página. Confirmá y lo dejás entrar.</p>}
          <label className="block space-y-1"><span className="etiqueta">Nombre</span>
            <input data-prueba-nombre className="campo" value={prueba.nombre} autoComplete="off" onChange={(e) => setPrueba({ ...prueba, nombre: e.target.value, error: null })} /></label>
          {!prueba.reservada && (
            <>
              <label className="block space-y-1"><span className="etiqueta">Apellido <span className="texto-tenue font-normal">(opcional)</span></span>
                <input className="campo" value={prueba.apellido} autoComplete="off" onChange={(e) => setPrueba({ ...prueba, apellido: e.target.value })} /></label>
              <label className="block space-y-1"><span className="etiqueta">Celular <span className="texto-tenue font-normal">(opcional)</span></span>
                <input className="campo" type="tel" inputMode="tel" value={prueba.telefono} placeholder="387 555 1234" autoComplete="off" onChange={(e) => setPrueba({ ...prueba, telefono: e.target.value })} /></label>
            </>
          )}
          {prueba.error && <Mensaje tipo="error">{prueba.error}</Mensaje>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="boton boton-principal" disabled={ocupado || !prueba.nombre.trim()} data-prueba-dar><Icono nombre="regalo" /> Dejarlo entrar con la prueba</button>
            <button type="button" className="boton-texto px-3" onClick={() => setPrueba(null)}>Volver</button>
          </div>
        </form>
      )}

    </>
  );
  const veredictoJsx = elegido && v ? (
        // El color ocupa la pantalla: se ve desde lejos. Enter confirma (si puede entrar), Esc vuelve a buscar.
        <section aria-live="polite" role="dialog" aria-label={`Veredicto: ${elegido.nombre}`} data-veredicto={v.color}
          className={d2 ? "d2-res d2-resultado" : "fixed inset-0 z-50 overflow-y-auto p-6 sm:p-12 flex"} data-puede={v.puede ? "si" : "no"}
          style={d2 ? undefined : { background: `color-mix(in oklab, ${colorVar(v.color)}, var(--fondo) 62%)` }}>
          <div className={d2 ? "d2-res-int" : "pulso m-auto w-full max-w-3xl"}>
          {error && <div className="mb-4" data-veredicto-error><Mensaje tipo="error">{error}</Mensaje></div>}
          {d2 && (
            <div className="d2-res-top">
              <span className="d2-av" aria-hidden>{INICIALES(elegido.nombre)}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={elegido.socio_id} src={`/panel/socios/${elegido.socio_id}/foto`} alt="" data-foto-entrada className="d2-av-foto" onError={(e) => { e.currentTarget.style.display = "none"; }} /></span>
              <span className="d2-np" data-veredicto-palabra>{v.puede ? "PASA" : "NO PASA"}</span>
              <span className="d2-via">por {VIA_D2[via] ?? via} · <Hace desde={momentoVeredicto} /></span>
              {!v.puede && !forzando && !ocupado && <span className="d2-limpia" data-limpia-sola>Se limpia sola en {limpia} s</span>}
            </div>
          )}
          <div className={d2 ? "hidden" : "flex items-center gap-4"}>
            <p className="text-7xl" aria-hidden><Icono nombre={EMOJI[v.color] ?? "ayuda"} /></p>
            {/* La foto, si tiene (sin foto la dirección responde vacía y no se muestra nada). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={elegido.socio_id} src={`/panel/socios/${elegido.socio_id}/foto`} alt={`Foto de ${elegido.nombre}`} data-foto-entrada
              className="size-28 sm:size-36 rounded-[var(--radio)] object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />
          </div>
          <p className={d2 ? "d2-nom" : "titular text-6xl sm:text-8xl mt-4 break-words"}>{elegido.nombre}</p>
          <p className={d2 ? "d2-por" : "text-3xl sm:text-4xl mt-4 font-semibold"}>{v.texto}{d2 && v.para_regularizar && !/debe/i.test(v.texto) ? <> · <b>debe {formatearPesos(v.para_regularizar)}</b></> : null}</p>
          {guia?.falta && <p className="mt-2 text-2xl font-semibold" data-falta>{guia.falta}</p>}
          {guia?.decile && <p className="mt-2 text-2xl" data-decile><Icono nombre="mensaje" /> {guia.decile}</p>}
          {guia?.chips.length ? <ul className="mt-3 flex flex-wrap gap-2" data-chips>{guia.chips.map((c) => <li key={c.clave} data-chip={c.clave} className="pildora whitespace-normal"><span aria-hidden><Icono nombre={c.emoji} sistema /></span> {c.href ? <LinkPanel href={c.href.startsWith("/panel") ? c.href : `/panel${c.href}`} siNoEsta="texto" className="underline">{c.texto}</LinkPanel> : c.texto}</li>)}</ul> : null}
          {v.avisos?.length ? <ul className="mt-3 space-y-1 texto-suave">{v.avisos.map((a) => <li key={a}>• {a}</li>)}</ul> : null}
          {apto && <p className="mt-3 pildora pildora-amarillo whitespace-normal" data-aviso-apto>{apto}</p>}
          {firmar && <p className="mt-3 pildora pildora-amarillo whitespace-normal" data-aviso-firmar>{firmar}</p>}
          {v.para_regularizar ? <p className="mt-2 texto-suave">Para ponerse al día: <strong className="text-[var(--texto)]">{formatearPesos(v.para_regularizar)}</strong></p> : null}

          <div className={d2 ? "d2-acts" : "flex flex-wrap gap-2 mt-7"}>
            {v.puede ? (
              // P3: quien pasa en tolerancia (o vence hoy, o debe a cuenta) tiene Cobrar acá mismo; cuál va primero lo dice la guía. Enter sigue anotando.
              <>
                {guia?.boton === "cobrar" && <BotonCobrar socioId={elegido.socio_id} origen="entrada" cuota className="boton boton-principal text-lg px-8" data-cobrar-entrada><Icono nombre="plata" /> Cobrar</BotonCobrar>}
                <button type="button" disabled={ocupado} onClick={() => anotar()} className={`boton ${guia?.boton === "cobrar" ? "" : "boton-principal"} text-lg px-8`}><Icono nombre="ok" /> Anotar entrada</button>
                {guia?.boton !== "cobrar" && guia?.segundo === "cobrar" && <BotonCobrar socioId={elegido.socio_id} origen="entrada" cuota className="boton text-lg px-8" data-cobrar-entrada><Icono nombre="plata" /> Cobrar</BotonCobrar>}
              </>
            ) : (
              <>
                {/* VD-46M: puerta en emergencia: a quien no podía entrar se lo anota igual (queda marcado). Es un clic a propósito: Enter no lo hace. */}
                {guia?.emergencia && <button type="button" disabled={ocupado} onClick={() => anotar()} className="boton boton-principal text-lg px-8" data-anotar-emergencia><Icono nombre="alerta-circulo" /> Anotar entrada (emergencia)</button>}
                {/* En pausa no se cobra: si volvió antes, se termina la pausa y entra. */}
                {v.motivo === "congelada"
                  ? <button type="button" disabled={ocupado} onClick={volvioAntes} className="boton boton-principal text-lg px-8"><Icono nombre="pesa" /> Volvió antes: terminar la pausa</button>
                  : <BotonCobrar socioId={elegido.socio_id} origen="entrada" cuota={!!v.para_regularizar} className="boton boton-principal text-lg px-8"><Icono nombre="plata" /> {d2 ? <>Cobrar{v.para_regularizar ? ` ${formatearPesos(v.para_regularizar)}` : ""} y que pase</> : "Cobrar"}</BotonCobrar>}
                {/* D1: a un suspendido o dado de baja lo deja pasar el dueño o el encargado (la base lo frena igual). */}
                {!forzando && (esRecepcion && (v.motivo === "suspendido" || v.motivo === "se_fue")
                  ? <p className="basis-full texto-suave"><Icono nombre="candado" /> A este socio lo deja pasar el dueño o el encargado.</p>
                  : <button type="button" onClick={() => { setForzando(true); void cupoDejarPasar().then(setCupo); }} className="boton"><Icono nombre="puerta" /> Dejar pasar igual</button>)}
              </>
            )}
            <LinkPanel href={`/panel/socios/${elegido.socio_id}`} className="boton"><Icono nombre="persona" /> Ver ficha</LinkPanel>
            {salidaModo !== "no" && <button type="button" onClick={() => marcarSalida(elegido.socio_id, elegido.nombre)} disabled={ocupado} className="boton" data-ventana-salida-boton><Icono nombre="salir" /> Salida</button>}
            <button type="button" onClick={reiniciar} className="boton"><Icono nombre="cerrar" /> Otro socio</button>
          </div>

          {conPase && !v.puede && !!v.para_regularizar && !forzando && (
            <NoPagaTodo key={elegido.socio_id} sedeId={sedeId} socioId={elegido.socio_id} alCobrar={() => elegir(elegido, true)}
              alTransferencia={esRecepcion && (v.motivo === "suspendido" || v.motivo === "se_fue") ? null : () => { setMotivo(MOTIVO_TRANSFERENCIA); setForzando(true); void cupoDejarPasar().then(setCupo); }} />
          )}
          {forzando && (
            <FormDejarPasar motivo={motivo} setMotivo={setMotivo} cupo={cupo} ocupado={ocupado} porPlata={!!v.para_regularizar} alConfirmar={(p) => anotar(motivo, p)} />
          )}
          <p className={d2 ? "d2-ayu" : "mt-6 text-sm texto-suave"}>{d2 ? "Cobrás y queda anotada la entrada en el mismo toque. \"Dejar pasar igual\" te pide el motivo y queda registrado." : <>{v.puede ? "Enter anota la entrada · " : ""}Esc vuelve a buscar · escribí para buscar a otro</>}</p>
          </div>
        </section>
  ) : null;

  if (d2) return (
    <div className="d2-ent-pantalla" data-d2-pagina data-entrada-d2>
      <CartelEmergencia e={emergencia} />
      <header className="d2-cab">
        <div className="min-w-0"><p className="d2-fecha first-letter:uppercase">{d2.fecha}</p><h1 className="d2-titulo">Entrada <Icono nombre="puerta" /></h1></div>
        <div className="d2-der">
          <span className="contents" data-slot-hoja-d2 />
          <button type="button" role="switch" aria-checked={sonido} onClick={cambiarSonido} data-sonido={sonido ? "si" : "no"} className="d2-st d2-toque"><Icono nombre="campana" linea /> Sonido <em>{sonido ? "sí" : "no"}</em></button>
          {d2.pildoras}
          <span className="d2-hueco-campana" aria-hidden />
          <Link href="/panel/ayuda" className="d2-red d2-o d2-toque" aria-label="Ayuda">?</Link>
        </div>
      </header>
      <div className="d2-grid">
        <div className="d2-izq">
          <div className="d2-inp2">
            <span aria-hidden><Icono nombre="buscar" linea /></span>
            {campoJsx}
            {conQr && <button type="button" onClick={() => setCamara(true)} className="d2-qr d2-toque" data-leer-qr><Icono nombre="camara" linea /> Leer QR</button>}
            <button type="button" className="d2-go2 d2-toque" data-boton-ver-si-pasa onClick={() => { const t = texto.trim(); if (!t) { campo.current?.focus(); return; } if (ES_QR.test(t)) porQr(texto); else if (socios[0] && !elegido) elegir(socios[0]); else porLectura(t); }}>Ver si pasa</button>
          </div>
          <div className="d2-rapidos" data-rapidos-d2>
            {d2.puedePase && <Link href="/panel/vender" className="d2-pildora d2-toque" data-accion-rapida="pase"><Icono nombre="ticket" linea /> Pase diario</Link>}
            {d2.hayInvitados && <button type="button" className="d2-pildora d2-toque" data-accion-rapida="invitado" onClick={() => document.querySelector<HTMLButtonElement>("[data-mas-entrada]")?.click()}><Icono nombre="usuarios" linea /> Invitado</button>}
            {d2.puedeAlta && <Link href="/panel/socios/nuevo" className="d2-pildora d2-toque" data-accion-rapida="alta"><Icono nombre="mas" linea /> Alta de socio</Link>}
            <small>Enter busca · Esc limpia · F2 desde cualquier pantalla</small>
          </div>
          {medio}
          {veredictoJsx}
          {camara && <Camara alLeer={porQr} alCerrar={() => { setCamara(false); campo.current?.focus(); }} />}
          {elegido && !v && ocupado && <div className="d2-res d2-esqueleto" />}
        </div>
        <aside className="d2-der2" data-puerta-hoy-d2>{d2.derecha}</aside>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <CartelEmergencia e={emergencia} />
      {campoJsx}

      <div className="flex flex-wrap items-center justify-end gap-3 -mt-3">
        {conQr && <button type="button" onClick={() => setCamara(true)} className="boton mr-auto"><Icono nombre="camara" /> Leer QR</button>}
        <InterruptorSonido sonido={sonido} onClick={cambiarSonido} datos={{ "data-sonido": sonido ? "si" : "no" }} />
      </div>

      {medio}

      {veredictoJsx}
      {camara && <Camara alLeer={porQr} alCerrar={() => { setCamara(false); campo.current?.focus(); }} />}
      {elegido && !v && ocupado && <div className="h-48 rounded-[var(--radio-grande)] bg-[var(--tarjeta)] animate-pulse" />}
    </div>
  );
}
