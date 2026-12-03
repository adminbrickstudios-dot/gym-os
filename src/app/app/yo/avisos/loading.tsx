// Con la forma real de Mis avisos: el título y las tres llaves.
export default function Cargando() {
  const bloque = "rounded-[var(--radio)] bg-[var(--tarjeta)] esqueleto";
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Cargando">
      <div className={`${bloque} h-10 w-1/2`} />
      <div className="space-y-2">{Array.from({ length: 3 }, (_, i) => <div key={i} className={`${bloque} h-16`} />)}</div>
    </div>
  );
}
