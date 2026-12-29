import type { Metadata, Viewport } from "next";
import { reglasEmojis } from "@/lib/emojis";
import { cookies, headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import { Hidratado } from "@/components/Hidratado";
import { NOMBRE_PRODUCTO } from "@/lib/producto";

// El título y el favicon de cada gimnasio salen de sus datos, en el
// layout de sus paneles. Este es el de la plataforma.
export const metadata: Metadata = {
  title: { default: NOMBRE_PRODUCTO, template: `%s · ${NOMBRE_PRODUCTO}` },
  description: "Sistema de gestión para gimnasios.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Regla 18 de FLUIDEZ: con el teclado abierto la página se achica (no se tapa con él): el botón de guardar y la barra de abajo quedan a la vista.
  interactiveWidget: "resizes-content",
  themeColor: "#F4F5F6",
};

// Barlow para el texto y Barlow Condensed para títulos y números (DISENO.md): archivos propios, sin pedidos a Google.
const barlow = localFont({
  src: [{ path: "./fuentes/barlow-latin-400-normal.woff2", weight: "400" }, { path: "./fuentes/barlow-latin-500-normal.woff2", weight: "500" }],
  variable: "--font-barlow", display: "swap",
});
const barlowCondensada = localFont({
  src: [{ path: "./fuentes/barlow-condensed-latin-600-normal.woff2", weight: "600" }, { path: "./fuentes/barlow-condensed-latin-700-normal.woff2", weight: "700" }],
  variable: "--font-barlow-condensed", display: "swap",
});

// Pista: títulos y números grandes en Big Shoulders Display 800, un solo archivo propio (OFL, ver fuentes/LICENCIA-BigShoulders.txt).
// Con preload (Etapa 23 · 4): el nombre del gimnasio es lo más grande de su página; si la fuente llega tarde, se vuelve a pintar y la página "carga" en 3 s.
const bigShoulders = localFont({
  src: [{ path: "./fuentes/big-shoulders-display-latin-800-normal.woff2", weight: "800" }],
  variable: "--font-big-shoulders", display: "swap",
});

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Pista es el único estilo (26/11). El modo lo pone el servidor en el <html>: lo que eligió la persona en Mi cuenta (cookie `tema`, D37) manda;
  // si no, el del gimnasio que ya resolvió el proxy con la dirección (no es un viaje más a la base), oscuro por defecto.
  const cab = await headers();
  // Sin gimnasio (la plataforma: /super, /admin, la página de venta, "gimnasio no encontrado") es siempre claro: esas pantallas no tienen envoltorio
  // [data-tono] y eran claras con el clásico; con un fondo oscuro de Pista y sus textos claros de la base quedarían oscuro sobre oscuro.
  const tema = (await cookies()).get("tema")?.value;
  const modo = cab.get("x-gymos-contexto") !== "gimnasio" ? "claro"
    : tema === "claro" || tema === "oscuro" ? tema : cab.get("x-gimnasio-modo") === "claro" ? "claro" : "oscuro";
  // Pista Semáforo (24/11): solo con la llave pista_semaforo del gimnasio. Sin el atributo, Pista queda como estaba.
  const semaforo = cab.get("x-gimnasio-semaforo") === "si" ? "si" : undefined;
  return (
    <html lang="es-AR" data-modo={modo} data-semaforo={semaforo} className={`${barlow.variable} ${barlowCondensada.variable} ${bigShoulders.variable}`}>
      {/* Pista Semáforo: los emojis del mapa único, solo con la llave (sin ella no baja ni un byte). */}
      {semaforo && <head><style dangerouslySetInnerHTML={{ __html: reglasEmojis() }} /></head>}
      <body className="antialiased">{children}<Hidratado /></body>
    </html>
  );
}
