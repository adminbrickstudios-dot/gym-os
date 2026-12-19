"use client";
// El contenido de «La caja» y de «Para revisar» solo se ve al abrir su hoja: su código baja recién entonces y no pesa en la primera carga.
import dynamic from "next/dynamic";

const nada = () => <div className="esqueleto rounded-[var(--radio)] bg-[var(--tarjeta)] h-40" aria-busy="true" aria-label="Cargando" />;
export const TurnoAbierto = dynamic(() => import("./Turno").then((m) => m.TurnoAbierto), { ssr: false, loading: nada });
export const AbrirCaja = dynamic(() => import("./Turno").then((m) => m.AbrirCaja), { ssr: false, loading: nada });
export const ParaRevisar = dynamic(() => import("./ParaRevisar").then((m) => m.ParaRevisar), { ssr: false, loading: nada });
