"use client";
// Pase 2.0 · organización (26/11): las pestañas arriba de una entrada del menú que junta varias pantallas (/panel/bloque/<entrada>?pestana=).
// La pantalla de cada pestaña es la de siempre: el proxy reescribe la dirección por dentro (la del navegador queda como pestaña, así andan
// Atrás y los links), y acá solo se dibuja la fila de pestañas mirando la dirección. Las pestañas que llegan ya son las que el rol ve.
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export type PestanasDeBloque = { clave: string; titulo: string; pestanas: { seccion: string; titulo: string }[] };

export function PestanasBloque({ bloques }: { bloques: PestanasDeBloque[] }) {
  const ruta = usePathname();
  const sp = useSearchParams();
  const clave = /^\/panel\/bloque\/([a-z]+)$/.exec(ruta ?? "")?.[1];
  const bloque = bloques.find((b) => b.clave === clave);
  const pedida = sp.get("pestana");
  // En el celular las pestañas van en una línea que se corre de costado: la activa queda a la vista.
  useEffect(() => { document.querySelector('[data-pestanas-bloque] [aria-current="page"]')?.scrollIntoView({ inline: "center", block: "nearest" }); }, [pedida, clave]);
  if (!bloque || bloque.pestanas.length < 2) return null;
  const activa = bloque.pestanas.find((p) => p.seccion === pedida)
    ?? (sp.get("vista") === "interesados" ? bloque.pestanas.find((p) => p.seccion === "prospectos") : undefined)
    ?? bloque.pestanas[0];
  return (
    <nav aria-label={bloque.titulo} className="flex gap-2 mb-5 sm:flex-wrap max-sm:overflow-x-auto max-sm:-mx-4 max-sm:px-4 max-sm:pb-1 [&>a]:shrink-0" data-una-linea-celu data-pestanas-bloque data-bloque={bloque.clave} data-pestana-activa={activa.seccion}>
      {bloque.pestanas.map((p) => (
        <Link key={p.seccion} href={`/panel/bloque/${bloque.clave}?pestana=${p.seccion}`} className="pestana" data-transicion data-pestana-bloque={p.seccion}
          aria-current={p.seccion === activa.seccion ? "page" : undefined}>{p.titulo}</Link>
      ))}
    </nav>
  );
}
