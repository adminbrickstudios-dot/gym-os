// Vuelta 3: ordenar los Interesados y bajarlos a una planilla.
import { OrdenLista } from "@/components/panel/OrdenLista";
import { Icono } from "@/components/ui/Icono";

export function Herramientas({ orden }: { orden: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-2" data-herramientas-interesados>
      <OrdenLista lista="interesados" actual={orden} opciones={[["llegada", "Como llegaron"], ["contacto", "Último contacto"]]} />
      <a href="/panel/prospectos/exportar" download className="boton boton-chico mb-3" data-exportar-interesados><Icono nombre="descargar" /> Exportar</a>
    </div>
  );
}
