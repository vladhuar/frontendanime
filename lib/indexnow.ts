import { getSiteUrl } from "@/lib/site";

// Clave pública de IndexNow (no es un secreto). El archivo que la valida vive
// en public/<clave>.txt y se sirve en https://animwhere.top/<clave>.txt.
// Se puede sobreescribir con INDEXNOW_KEY (y opcionalmente
// INDEXNOW_KEY_LOCATION) si se aloja el archivo de clave en otra ruta.
const DEFAULT_INDEXNOW_KEY = "9f2c7b41e6a84d3f9b1c5e7a2d4f6b80";
const DEFAULT_INDEXNOW_KEY_LOCATION = "/9f2c7b41e6a84d3f9b1c5e7a2d4f6b80.txt";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

/**
 * Avisa a IndexNow (Bing, Yandex, Seznam, Naver…) de URLs nuevas o modificadas.
 * Nunca lanza: un fallo de IndexNow no debe romper el guardado del admin.
 */
export async function notifyIndexNow(paths: string[]): Promise<void> {
  const env = process.env as Record<string, string | undefined>;
  const key = (env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY).trim();
  if (!key) return;

  const base = getSiteUrl();
  let host: string;
  try {
    host = new URL(base).host;
  } catch {
    return;
  }

  const keyLocation = env.INDEXNOW_KEY_LOCATION
    ? new URL(env.INDEXNOW_KEY_LOCATION, base).toString()
    : env.INDEXNOW_KEY
      ? `${base}/${key}.txt`
      : `${base}${DEFAULT_INDEXNOW_KEY_LOCATION}`;

  const urlList = Array.from(
    new Set(
      paths
        .filter(Boolean)
        .map((path) =>
          /^https?:\/\//i.test(path)
            ? path
            : `${base}${path.startsWith("/") ? path : `/${path}`}`,
        ),
    ),
  ).slice(0, 10_000);
  if (urlList.length === 0) return;

  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.warn(`[indexnow] respuesta ${res.status} al notificar ${urlList.length} URL(s)`);
    }
  } catch (err) {
    console.warn(
      "[indexnow] no se pudo notificar:",
      err instanceof Error ? err.message : err,
    );
  }
}
