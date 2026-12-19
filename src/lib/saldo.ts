// "Saldo pendiente": lo que quedó a cuenta viaja como aviso del acceso ("Debe $X a cuenta"), sin otra consulta.
export const saldoPendiente = (avisos: string[] | null | undefined) => {
  for (const a of avisos ?? []) { const m = /^Debe (.+) a cuenta$/.exec(a); if (m) return m[1]; }
  return null;
};
