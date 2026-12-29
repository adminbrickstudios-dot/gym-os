"use client";
import { useEffect, useState } from "react";
import { COOKIE_DOBLE } from "@/lib/app/destino-cuenta";
import { Icono } from "@/components/ui/Icono";

/** Etapa 23 · 3: quien es equipo y socio del mismo gimnasio cambia entre el panel y su app. Carga de página completa, a propósito. */
export function CambiarDeParte({ a, className }: { a: "/app" | "/panel"; className: string }) {
  const [ver, setVer] = useState(false);
  useEffect(() => { setVer(document.cookie.includes(`${COOKIE_DOBLE}=`)); }, []);
  if (!ver) return null;
  return <a href={a} className={className} data-cambiar-de-parte><Icono nombre="repetir" sistema /> {a === "/app" ? "Ir a mi app" : "Ir al panel"}</a>;
}
