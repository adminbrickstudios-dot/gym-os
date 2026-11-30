// Con la forma real de Manejo: encabezado, la fila de lo que está en el lateral y los grupos de botones grandes.
export default function Cargando() {
  const bloque = "rounded-[var(--radio)] bg-[var(--tarjeta)] esqueleto";
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Cargando">
      <div className={`${bloque} h-20 w-2/3`} />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${bloque} h-12`} />)}</div>
      {Array.from({ length: 3 }).map((_, g) => (
        <div key={g} className="space-y-2">
          <div className={`${bloque} h-4 w-24`} />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className={`${bloque} h-[5.25rem]`} />)}</div>
        </div>
      ))}
    </div>
  );
}
