"use client";
// Ítem 9 (2/12): cuando entra la recepción, su caja se abre sola (abrir_caja_sola: la primera libre de la sede, con el saldo que quedó,
// aunque el turno anterior no se haya contado). Una vez por día y por dispositivo, sin frenar la pantalla. Lo decide la base: si no hay
// caja libre o ya tiene la suya, no pasa nada. Si se abrió, un aviso corto con el saldo y "Corregir" (lleva a Caja).
import Link from "@/components/Enlace";
import { useEffect, useState } from "react";
import { abrirCajaSola, type CajaSola } from "@/app/panel/vender/acciones";
import { formatearPesos } from "@/lib/formato";
import { Icono } from "@/components/ui/Icono";

export function AbrirCajaAlEntrar({ sedeId, hoy }: { sedeId: string; hoy: string }) {
  const [abierta, setAbierta] = useState<CajaSola | null>(null);
  useEffect(() => {
    const clave = `caja-sola:${sedeId}`;
    if (localStorage.getItem(clave) === hoy) return;
    localStorage.setItem(clave, hoy);
    void abrirCajaSola(sedeId).then((x) => { if (x.r?.abierta) setAbierta(x.r); });
  }, [sedeId, hoy]);
  useEffect(() => { if (!abierta) return; const t = setTimeout(() => setAbierta(null), 8000); return () => clearTimeout(t); }, [abierta]);
  if (!abierta) return null;
  return (
    <div role="status" className="hoja fixed inset-x-3 bottom-20 lg:bottom-6 lg:left-auto lg:right-6 lg:w-96 z-40 tarjeta p-3 flex items-center gap-3 shadow-lg" data-caja-abierta-sola>
      <Icono nombre="plata" />
      <span className="flex-1 min-w-0">Se abrió la {abierta.caja} con {formatearPesos(abierta.fondo ?? 0)}{abierta.fondo_sin_contar ? " (lo que quedó, sin contar)" : ""}.</span>
      <Link href="/panel/caja" className="boton" onClick={() => setAbierta(null)}>Corregir</Link>
    </div>
  );
}
