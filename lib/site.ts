const FALLBACK_SITE_URL = "https://animwhere.com";

export const SITE_NAME = "Animwhere";

export const FALLBACK_CONTACT_EMAIL = "contacto@animwhere.com";

/**
 * Correo público de contacto. Configúralo con NEXT_PUBLIC_CONTACT_EMAIL
 * (puede ser un Gmail al lanzamiento) sin tocar código.
 */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || FALLBACK_CONTACT_EMAIL;

export function getSiteUrl(): string {
  const raw =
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
