"use client";
// Vuelta 1 · B: cambiar de día tarda lo que tarda la base; el día tocado late mientras tanto (antes no pasaba nada y se reservaba en el día viejo).
import { useLinkStatus } from "next/link";

export function Cargando({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return <span className={pending ? "animate-pulse" : undefined} aria-busy={pending}>{children}{pending ? "…" : ""}</span>;
}
