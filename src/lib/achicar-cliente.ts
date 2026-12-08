// VD-38: la foto del celular se achica en el celular (1600 px, JPEG) antes de mandarla: una foto de 5 MB no
// tiene que viajar entera por datos móviles. Si el navegador no puede (formato raro), se manda la original.
export async function achicarEnNavegador(archivo: File, lado = 1600, calidad = 0.82): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(archivo, { imageOrientation: "from-image" });
    const f = Math.min(1, lado / Math.max(bmp.width, bmp.height));
    if (f === 1 && archivo.size < 800 * 1024) { bmp.close(); return archivo; }
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.max(1, Math.round(bmp.width * f)); lienzo.height = Math.max(1, Math.round(bmp.height * f));
    lienzo.getContext("2d")!.drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", calidad));
    return blob && blob.size < archivo.size ? blob : archivo;
  } catch { return archivo; }
}

/**
 * Vuelta 1 · C3: un comprobante (foto de una transferencia) se sube en WebP y por debajo de 200 KB (de 1600 px para abajo, que se sigue
 * leyendo). Un PDF, o una foto que el navegador no puede abrir, van como vinieron: achicar nunca es motivo para que falle una subida.
 */
export async function comprobanteLiviano(archivo: File, tope = 200 * 1024): Promise<File> {
  if (!archivo.type.startsWith("image/") || archivo.size <= tope) return archivo;
  try {
    const bmp = await createImageBitmap(archivo, { imageOrientation: "from-image" });
    let mejor: Blob | null = null;
    for (const [lado, calidad] of [[1600, 0.8], [1600, 0.65], [1200, 0.65], [1000, 0.55], [900, 0.45], [800, 0.4]]) {
      const f = Math.min(1, lado / Math.max(bmp.width, bmp.height));
      const lienzo = document.createElement("canvas");
      lienzo.width = Math.max(1, Math.round(bmp.width * f)); lienzo.height = Math.max(1, Math.round(bmp.height * f));
      lienzo.getContext("2d")!.drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
      const aBlob = (tipo: string) => new Promise<Blob | null>((ok) => lienzo.toBlob(ok, tipo, calidad));
      // Safari no sabe escribir WebP (devuelve PNG): ahí va JPEG.
      const webp = await aBlob("image/webp");
      mejor = webp?.type === "image/webp" ? webp : await aBlob("image/jpeg");
      if (mejor && mejor.size <= tope) break;
    }
    bmp.close();
    if (!mejor || mejor.size >= archivo.size) return archivo;
    return new File([mejor], `comprobante.${mejor.type === "image/webp" ? "webp" : "jpg"}`, { type: mejor.type });
  } catch { return archivo; }
}
