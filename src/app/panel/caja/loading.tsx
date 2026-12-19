// Con la forma real de la Caja nueva: la cabecera (título, pestañas, estado), los botones de cobro y el carrito al costado.
export default function Cargando() {
  const bloque = "rounded-[var(--radio)] bg-[var(--tarjeta)] esqueleto";
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Cargando">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className={`${bloque} h-10 w-56`} />
        <div className={`${bloque} h-11 w-64`} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <div className={`${bloque} h-12`} />
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {Array.from({ length: 8 }, (_, i) => <div key={i} className={`${bloque} h-24`} />)}
          </div>
        </div>
        <div className={`${bloque} h-96`} />
      </div>
    </div>
  );
}
