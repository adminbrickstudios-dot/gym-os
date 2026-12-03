// Con la forma real del Registro de caja: título, pestañas, filtros y la tabla.
export default function Cargando() {
  const bloque = "rounded-[var(--radio)] bg-[var(--tarjeta)] esqueleto";
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Cargando">
      <div className={`${bloque} h-24 w-2/3`} />
      <div className={`${bloque} h-11 w-full`} />
      <div className={`${bloque} h-16`} />
      <div className={`${bloque} h-96`} />
    </div>
  );
}
