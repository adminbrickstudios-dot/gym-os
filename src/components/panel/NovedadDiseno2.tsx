"use client";
// Etapa 18 (E.7) · «Novedades» del pase al diseño 2: un cartel que el dueño y el encargado ven una sola vez por navegador, con lo que cambió y cómo volver.
import { useEffect, useState } from "react";

const CLAVE = "pase.novedad.diseno2.visto";
export function NovedadDiseno2() {
  const [ver, setVer] = useState(false);
  useEffect(() => { try { setVer(localStorage.getItem(CLAVE) !== "1"); } catch { setVer(false); } }, []);
  if (!ver) return null;
  const cerrar = () => { try { localStorage.setItem(CLAVE, "1"); } catch { /* sin almacenamiento: vuelve a salir */ } setVer(false); };
  return (
    <div className="tarjeta p-4 mb-6 space-y-2" role="region" aria-label="Novedades" data-novedad-diseno2>
      <p className="titulo text-lg">Estrenás el diseño nuevo</p>
      <ul className="texto-suave text-sm space-y-1 list-disc pl-5">
        <li>El menú de la izquierda ahora es más corto: Hoy, Socios y Plata.</li>
        <li>Caja tiene tres pestañas: Cobrar y vender, Lo de hoy y El mes.</li>
        <li>Clases, Planes, Resultado, Interesados y Rutinas se rehicieron, con el «?» de ayuda arriba a la derecha.</li>
        <li>Todo lo que cargabas antes sigue ahí: no cambió ningún dato.</li>
      </ul>
      <p className="texto-suave text-sm">Si algo no te gusta o no lo encontrás, escribile a BRIK y lo volvemos atrás en un paso.</p>
      <button type="button" className="boton boton-principal min-h-11" onClick={cerrar} data-novedad-diseno2-cerrar>Entendido</button>
    </div>
  );
}
