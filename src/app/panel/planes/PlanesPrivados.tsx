"use client";
// Ítem 11 (2/12) · Planes privados: un plan que solo pueden tener los socios elegidos (la base lo exige al asignarlo y al cobrarlo, y Vender
// no se lo ofrece a los demás). Se llega también desde la ficha ("Plan a medida"): ese socio viene elegido y se suma al plan que toques.
// Solo el dueño lo cambia; el encargado lo ve.
import { useState, useTransition } from "react";
import { Icono } from "@/components/ui/Icono";
import { guardarPlanPrivado } from "./acciones";

type Persona = { socio_id: string; nombre: string };
export type DatosPlanesPrivados = { activa: boolean; socio: Persona | null; planes: { plan_id: string; nombre: string; tipo: string; privado: boolean; socios: Persona[] }[] };

export function PlanesPrivados({ datos: d, puede }: { datos: DatosPlanesPrivados; puede: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [hecho, setHecho] = useState<string | null>(null);
  const [ocupado, empezar] = useTransition();
  if (!d.activa) return null;
  const guardar = (planId: string, privado: boolean, socios: string[], texto: string) => empezar(async () => {
    setHecho(null);
    const r = await guardarPlanPrivado(planId, privado, socios);
    if (r.error) setError(r.error); else { setError(null); setHecho(texto); }
  });
  return (
    <section className="mt-12 space-y-3" data-planes-privados id="planes-privados">
      <h2 className="titulo text-2xl"><Icono nombre="candado" /> Planes privados</h2>
      <p className="texto-suave">Un plan privado no se ve en la página ni en la app, y solo lo pueden tener o pagar los socios que elijas. Cada medio de pago tiene su precio, como siempre.</p>
      {d.socio && (
        <p className="pildora pildora-amarillo whitespace-normal" data-privado-para={d.socio.socio_id}>
          Plan a medida para <b className="mx-1">{d.socio.nombre}</b>: tocá “Sumar a {d.socio.nombre.split(" ")[0]}” en el plan que le armaste (si todavía no existe, crealo arriba).
        </p>
      )}
      <ul className="space-y-2">
        {d.planes.map((p) => {
          const ids = p.socios.map((s) => s.socio_id);
          const yaEsta = d.socio ? ids.includes(d.socio.socio_id) : false;
          return (
            <li key={p.plan_id} className="tarjeta p-4 space-y-2" data-plan-privado={p.plan_id} data-privado={p.privado ? "si" : "no"}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold flex-1 min-w-40">{p.nombre}</span>
                {p.privado && <span className="pildora">Privado · {p.socios.length} {p.socios.length === 1 ? "socio" : "socios"}</span>}
                {puede && d.socio && !yaEsta && <button type="button" className="boton boton-principal" disabled={ocupado} data-sumar-socio
                  onClick={() => guardar(p.plan_id, true, [...ids, d.socio!.socio_id], `${d.socio!.nombre} ya puede tener “${p.nombre}”.`)}>Sumar a {d.socio.nombre.split(" ")[0]}</button>}
                {puede && !d.socio && !p.privado && <button type="button" className="boton" disabled={ocupado} onClick={() => guardar(p.plan_id, true, ids, `“${p.nombre}” es privado: sumale socios desde su ficha (Algo especial → Plan a medida).`)}>Hacer privado</button>}
                {puede && p.privado && <button type="button" className="boton" disabled={ocupado} onClick={() => guardar(p.plan_id, false, ids, `“${p.nombre}” vuelve a ser para todos.`)}>Hacer para todos</button>}
              </div>
              {p.privado && p.socios.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {p.socios.map((s) => (
                    <span key={s.socio_id} className="pildora">{s.nombre}
                      {puede && <button type="button" className="ml-1 texto-tenue" aria-label={`Sacar a ${s.nombre}`} disabled={ocupado}
                        onClick={() => guardar(p.plan_id, true, ids.filter((x) => x !== s.socio_id), `${s.nombre} ya no tiene “${p.nombre}” a mano.`)}>×</button>}
                    </span>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {error && <p role="alert">{error}</p>}
      {hecho && <p role="status" className="aparecer">{hecho}</p>}
    </section>
  );
}
