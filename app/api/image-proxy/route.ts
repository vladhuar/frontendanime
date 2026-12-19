import type { NextRequest } from "next/server";

/**
 * Proxy de imágenes same-origin para el canvas del creador.
 * - Evita el "taint" del canvas al exportar PNG (portadas de AniList).
 * - Solo GET, solo HTTPS y solo hosts permitidos (allowlist).
 * - Limita tamaño y tipo de contenido.
 */

const ALLOWED_HOSTS = ["s4.anilist.co", "img.anili.st"];
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const TIMEOUT_MS = 8000;

function isAllowed(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return ALLOWED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url");
  if (!raw) {
    return new Response("Falta el parámetro url", { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return new Response("URL inválida", { status: 400 });
  }

  if (target.protocol !== "https:") {
    return new Response("Solo se permiten URLs HTTPS", { status: 400 });
  }
  if (!isAllowed(target.hostname)) {
    return new Response("Host no permitido", { status: 403 });
  }
  if (target.href.length > 2000) {
    return new Response("URL demasiado larga", { status: 400 });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const upstream = await fetch(target.href, {
      headers: {
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "User-Agent": "Animwhere/1.0 (+https://animwhere.com)",
      },
      redirect: "follow",
      signal: controller.signal,
    });

    if (!upstream.ok || !upstream.body) {
      return new Response("No se pudo obtener la imagen", { status: 502 });
    }

    // El redirect puede acabar en un host no permitido.
    const finalURL = new URL(upstream.url || target.href);
    if (!isAllowed(finalURL.hostname)) {
      return new Response("Host no permitido", { status: 403 });
    }

    const contentType = upstream.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) {
      return new Response("El recurso no es una imagen", { status: 415 });
    }

    const declaredLength = Number(upstream.headers.get("content-length") ?? "0");
    if (declaredLength > MAX_BYTES) {
      return new Response("Imagen demasiado grande", { status: 413 });
    }

    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength > MAX_BYTES) {
      return new Response("Imagen demasiado grande", { status: 413 });
    }

    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Tiempo de espera agotado", { status: 504 });
  } finally {
    clearTimeout(timer);
  }
}
