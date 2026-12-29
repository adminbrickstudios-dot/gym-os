// Con la forma real de la Entrada (ítem 5): título, el campo grande y el botón "Más de Entrada" (lo demás está en la hoja).
export default function Cargando() {
  const bloque = "rounded-[var(--radio)] bg-[var(--tarjeta)] esqueleto";
  return (
    <div className="space-y-6 max-w-3xl min-h-dvh" aria-busy="true" aria-label="Cargando">
      <div className={`${bloque} h-24 w-2/3`} />
      <div className={`${bloque} h-16`} />
      <div className={`${bloque} h-12 w-56`} />
    </div>
  );
}
