import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { COOKIE_GIMNASIO } from "@/lib/cookie-gimnasio";
import { COOKIE_ULTIMO, destinoDeLaCuenta } from "@/lib/app/destino-cuenta";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { MiSesion } from "@/lib/panel/servidor";
import { rutaGimnasio } from "@/lib/urls";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { LandingGimnasio, LandingOculta } from "@/components/landing/Landing";
import { LandingNueva } from "@/components/landing/LandingNueva";
import { traerAgenda, traerClasesSemana, traerEventos, traerLanding, traerMedicion, urlMarca } from "@/lib/landing";
import { Medicion } from "@/components/landing/Medicion";
import { datosEstructurados } from "@/lib/datos-estructurados";
import { PlataformaLanding } from "@/components/landing/Plataforma";
import { PlataformaNueva } from "@/components/landing/PlataformaNueva";
import { sesionEnEsteGimnasio } from "@/lib/app/sesion-gimnasio";
import { contactoPlataforma, planesBrikPublicos } from "@/lib/plataforma-venta";
import { linkWhatsapp } from "@/lib/landing-textos";
import capturasGymos from "@/lib/capturas-gymos.json";
import { NOMBRE_PRODUCTO } from "@/lib/producto";

// La raíz responde distinto según el host (lo resolvió el middleware):
//   plataforma → la página de Gym OS
//   gimnasio   → la landing de ese gimnasio, con su marca

const landingDelHost = cache(async () => {
  const h = await headers();
  if (h.get("x-gymos-contexto") !== "gimnasio") return { tipo: "plataforma" as const };
  const host = h.get("x-gimnasio-host");
  if (!host) throw new Error("El middleware marcó un gimnasio pero no pasó el host.");
  const [landing, agenda, eventos, medicion, clases] = await Promise.all([traerLanding(host), traerAgenda(host), traerEventos(host), traerMedicion(host), traerClasesSemana(host)]);
  if (!landing) notFound();
  return { tipo: "gimnasio" as const, landing, agenda, eventos, medicion, clases };
});

async function destinoEnLaPlataforma(): Promise<string | null> {
  const galletas = await cookies();
  if (!galletas.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  try {
    const supabase = await crearClienteServidor();
    if (!(await supabase.auth.getUser()).data.user) return null;
    const { data, error } = await supabase.rpc("mi_sesion");
    if (error || !data) return null;
    const yo = data as MiSesion;
    const slugs = [...new Set([...yo.equipo, ...yo.socios].map((x) => x.slug))];
    const recordado = galletas.get(COOKIE_GIMNASIO)?.value;
    const slug = recordado && slugs.includes(recordado) ? recordado : slugs.length === 1 ? slugs[0] : null;
    if (!slug) return slugs.length ? "/elegir" : yo.es_admin ? "/admin" : null;
    const de = { esEquipo: yo.equipo.some((e) => e.slug === slug), esSocio: yo.socios.some((s) => s.slug === slug) };
    return destinoDeLaCuenta(de, galletas.get(COOKIE_ULTIMO)?.value) === "/panel" ? `/entrar/${slug}` : rutaGimnasio(slug, "/app");
  } catch {
    return null;   // la base no responde: la página de siempre, nunca un error
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const r = await landingDelHost();
  if (r.tipo === "plataforma") {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
    const origen = `${h.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https")}://${host}`;
    const descripcion = `${NOMBRE_PRODUCTO} responde si el socio puede entrar hoy, te deja cobrar en un toque y te muestra quién dejó de venir. Pedí una demo.`;
    return { title: { absolute: `${NOMBRE_PRODUCTO} · El sistema para tu gimnasio` }, description: descripcion,
             openGraph: { type: "website", title: NOMBRE_PRODUCTO, description: descripcion, siteName: NOMBRE_PRODUCTO, locale: "es_AR", images: [{ url: `${origen}/og`, width: 1200, height: 630, alt: NOMBRE_PRODUCTO }] },
             twitter: { card: "summary_large_image", title: NOMBRE_PRODUCTO, description: descripcion, images: [`${origen}/og`] },
             alternates: { canonical: `${origen}/` } };
  }
  const { marca } = r.landing;
  const icono = urlMarca(marca.favicon_path ?? marca.logo_path);
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const origen = `${h.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https")}://${host}`;
  // Al compartir el link: la foto de portada si hay; si no, la imagen con el nombre y los colores (/og).
  const foto = r.landing.publicada && r.landing.portada.foto_path ? urlMarca(r.landing.portada.foto_path) : null;
  const imagen = foto ?? `${origen}/og`;
  const titulo = r.landing.publicada ? `${marca.nombre} · ${r.landing.portada.titulo}` : marca.nombre;
  const descripcion = r.landing.publicada
    ? r.landing.portada.bajada ?? `${r.landing.portada.titulo}. Planes, horarios y cómo llegar.`
    : `${marca.nombre}. Soy socio · Quiero ser socio.`;   // U4: página oculta por el dueño; nunca un cartel de "en construcción"
  return {
    title: { absolute: titulo },
    description: descripcion,
    // Con logo, el logo; sin logo, el cuadrado con su color y sus iniciales (/icono): nunca una página sin favicon.
    icons: icono ? { icon: icono, apple: icono } : { icon: "/icono", apple: "/icono" },
    openGraph: { type: "website", title: titulo, description: descripcion, siteName: marca.nombre, locale: "es_AR",
                 images: [{ url: imagen, width: foto ? undefined : 1200, height: foto ? undefined : 630, alt: marca.nombre }] },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [imagen] },
    // Oculta por el dueño: no se indexa.
    robots: r.landing.publicada ? { index: true, follow: true } : { index: false, follow: false },
    alternates: { canonical: `${origen}/` },
  };
}

export default async function Inicio({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const r = await landingDelHost();
  if (r.tipo === "gimnasio") {
    // H3b: con la sesión abierta, la landing saluda por el nombre y ofrece "Ir a mi perfil" y "Cerrar sesión".
    const sesion = await sesionEnEsteGimnasio();
    // D83 (memoria): con la sesión abierta en este gimnasio, la dirección del gimnasio (su dominio, el QR, /g/<slug>) lleva directo a su app
    // (el equipo, a su panel). Para ver la portada hay "Ver la página del gimnasio" (?pagina=1). Sin sesión, la portada de siempre.
    if (sesion && (await searchParams).pagina !== "1") redirect(destinoDeLaCuenta(sesion, (await cookies()).get(COOKIE_ULTIMO)?.value));
    if (!r.landing.publicada) return <LandingOculta marca={r.landing.marca} contacto={r.landing.contacto} altas={false} sesion={sesion} />;   // el alta online pide la página publicada: oculta no hay "Quiero ser socio"
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
    const origen = `${h.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https")}://${host}`;
    const ld = datosEstructurados(r.landing, r.agenda, origen, urlMarca(r.landing.marca.logo_path));
    return (
      <>
        {/* Para Google: nombre, dirección, teléfono y horarios del gimnasio. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld.length === 1 ? ld[0] : ld).replace(/</g, "\\u003c") }} />
        {/* Vuelta final: la página nueva solo con la llave landing_nueva del gimnasio (apagada en los reales). */}
        {r.landing.landing_nueva
          ? <LandingNueva landing={r.landing} agenda={r.agenda} clases={r.clases} sesion={sesion} />
          : <LandingGimnasio landing={r.landing} agenda={r.agenda} eventos={r.eventos} clases={r.clases} sesion={sesion} />}
        <Medicion medicion={r.medicion} />
      </>
    );
  }
  // Etapa 23 · 3: en pasegym.com con la sesión abierta, un gimnasio → entra directo; varios → el recordado, o elige. ?pagina=1 muestra la página.
  if ((await searchParams).pagina !== "1") {
    const destino = await destinoEnLaPlataforma();
    if (destino) redirect(destino);
  }
  // VD-26: la plataforma muestra la página para venderle Gym OS a los dueños. Los precios salen de los planes
  // que BRIK dejó activos en el super admin; si no hay ninguno, no se muestra ningún precio.
  const [planes, contacto] = await Promise.all([planesBrikPublicos(), contactoPlataforma()]);
  // Datos para Google: el producto y, solo si BRIK cargó planes, sus precios (nunca uno inventado).
  const ld = {
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: NOMBRE_PRODUCTO, applicationCategory: "BusinessApplication", operatingSystem: "Web",
    description: "Sistema de gestión para gimnasios: control de acceso, cobros y retención de socios.",
    ...(planes.length ? { offers: planes.map((p) => ({ "@type": "Offer", name: p.nombre, price: Number(p.precio_mensual), priceCurrency: "ARS" })) } : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      {/* Vuelta final: la página de venta nueva solo con la llave de plataforma landing_venta_nueva (apagada); el super admin la ve en /admin/vista-landing. */}
      {contacto.landing_nueva
        ? <PlataformaNueva planes={planes} linkWhatsapp={linkWhatsapp(contacto.whatsapp, contacto.mensaje_demo)} capturas={capturasGymos} />
        : <PlataformaLanding planes={planes} linkDemo={linkWhatsapp(contacto.whatsapp, contacto.mensaje_demo)} capturas={capturasGymos} />}
    </>
  );
}
