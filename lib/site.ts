// URL pública de producción mientras no haya dominio propio. Se puede
// sobreescribir con SITE_URL (variable de runtime en wrangler.jsonc) o con
// NEXT_PUBLIC_SITE_URL (build variable) al conectar un dominio.
const FALLBACK_SITE_URL = "https://animwhere.vladimirhuar.workers.dev";

export const SITE_NAME = "Animwhere";

export const FALLBACK_CONTACT_EMAIL = "contacto@animwhere.com";

/**
 * Correo público de contacto. Configúralo con NEXT_PUBLIC_CONTACT_EMAIL
 * (puede ser un Gmail al lanzamiento) sin tocar código.
 */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || FALLBACK_CONTACT_EMAIL;

export function getSiteUrl(): string {
  const env = process.env as Record<string, string | undefined>;
  const raw =
    // SITE_URL no lleva prefijo NEXT_PUBLIC_, así que se lee en runtime desde
    // las vars del Worker (wrangler.jsonc) sin quedar fijado en el build.
    env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    FALLBACK_SITE_URL;
  return raw.replace(/\/+$/, "");
}

export function getPublicApiUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");
}
