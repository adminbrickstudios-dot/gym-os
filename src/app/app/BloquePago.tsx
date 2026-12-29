// Pagar desde la app: el aviso de lo informado, el pago online, la transferencia y "elegí tu plan". Lo usan Pagos y el Inicio de quien no pagó.
import Link from "@/components/Enlace";
import { Icono } from "@/components/ui/Icono";
import { formatearPesos } from "@/lib/formato";
import { Pagar } from "./Pagar";
import { PagarOnline } from "./PagarOnline";
import type { MiSocio } from "./datos";

export function BloquePago({ gimnasioId, socioId, yo, online, debePagar }: {
  gimnasioId: string; socioId: string; yo: MiSocio; online: { disponible: boolean; monto?: number; descripcion?: string } | null; debePagar: boolean;
}) {
  return (
    <>
      {yo.pendiente && (
        <p className="pildora pildora-azul !rounded-[var(--radio)] !px-4 !py-3 w-full"><Icono nombre="recibo" /> Informaste {formatearPesos(yo.pendiente.monto)}: el gimnasio lo está revisando.</p>
      )}
      {!yo.pendiente && online?.disponible && <PagarOnline socioId={socioId} monto={online.monto!} descripcion={online.descripcion!} adelantar={!debePagar} />}
      {/* P5: sin plan no se transfiere (no hay monto y el gimnasio no puede aprobarlo): primero elige uno. */}
      {!yo.pendiente && debePagar && yo.transferencia && !yo.plan && (
        <Link href={`/app/plan${yo.socios.length > 1 ? `?socio=${socioId}` : ""}`} className="boton boton-principal w-full" data-elegi-plan><Icono nombre="etiqueta" /> Elegí tu plan para pagar</Link>
      )}
      {!yo.pendiente && debePagar && yo.transferencia && yo.plan && (
        <Pagar gimnasioId={gimnasioId} socioId={socioId} monto={yo.plan.precio_transferencia ?? null} datos={yo.transferencia} secundario={!!online?.disponible} />
      )}
      {/* P7: al día también puede adelantar la cuota por transferencia (queda plegado). */}
      {!yo.pendiente && !debePagar && yo.transferencia && yo.plan && (
        <details data-adelantar-transferencia>
          <summary className="boton w-full cursor-pointer list-none"><Icono nombre="banco" /> Adelantar la cuota por transferencia</summary>
          <div className="mt-3"><Pagar gimnasioId={gimnasioId} socioId={socioId} monto={yo.plan.precio_transferencia ?? null} datos={yo.transferencia} secundario /></div>
        </details>
      )}
    </>
  );
}
