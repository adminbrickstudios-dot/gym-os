/** Llaves que dejaron de ser llaves: están prendidas en todos los gimnasios (reales y demo) desde la Etapa 18 y el diseño nuevo es el único.
 *  Es la MISMA lista que `privado.llaves_normales()` en la base (migración 20261222100000); `llaves-normales.test.ts` las compara. */
export const LLAVES_NORMALES = [
  "diseno_2", "hoy_2", "pase_2_organizacion", "socios_2", "clases_2", "interesados_2", "rutinas_2", "planes_2", "resultado_2",
  "app_2", "puerta_2", "tv_2", "kiosco_2", "novedades_d2", "caja_2", "sueldos_2", "cantina_2",
] as const;
export const esLlaveNormal = (clave: string) => (LLAVES_NORMALES as readonly string[]).includes(clave);
