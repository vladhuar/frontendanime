/**
 * Procesamiento local de imágenes subidas por el usuario para el creador.
 *
 * Todo ocurre en el navegador: el archivo nunca se sube a un servidor. La
 * imagen se redimensiona y se comprime a una data URL JPEG para que el canvas
 * pueda dibujarla sin CORS y para que quepa holgadamente en IndexedDB.
 */

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const CREATOR_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";

const ALLOWED_MIME = /^image\/(?:jpeg|png|webp|gif|avif|bmp)$/i;
const MAX_COVER_DIMENSION = 640;
const COVER_QUALITY = 0.8;
const FALLBACK_BACKGROUND = "#100e1a";

function loadLocalImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) resolve(img);
      else reject(new Error("No se pudo leer la imagen. Prueba con otro archivo."));
    };
    img.onerror = () => reject(new Error("No se pudo leer la imagen. Prueba con JPG o PNG."));
    img.src = src;
  });
}

/**
 * Valida, redimensiona y comprime una imagen local a data URL JPEG.
 * Lanza un `Error` con mensaje en español apto para mostrar al usuario.
 */
export async function fileToCoverDataUrl(file: File): Promise<string> {
  if (!ALLOWED_MIME.test(file.type)) {
    throw new Error("Formato no compatible. Usa JPG, PNG, WebP, GIF o AVIF.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("La imagen supera los 8 MB. Elige una más ligera.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadLocalImage(objectUrl);
    const scale = Math.min(
      1,
      MAX_COVER_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No se pudo procesar la imagen en este navegador.");

    // Fondo oscuro para que PNG/GIF con transparencia no queden en negro plano.
    ctx.fillStyle = FALLBACK_BACKGROUND;
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    return canvas.toDataURL("image/jpeg", COVER_QUALITY);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
