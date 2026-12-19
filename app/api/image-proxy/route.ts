import type { NextRequest } from "next/server";

/**
 * Proxy de imágenes same-origin para el canvas del creador.
 * - Evita el "taint" del canvas al exportar PNG (portadas de AniList).
 * - Solo GET, solo HTTPS y solo hosts permitidos (allowlist).
 * - Limita tamaño y tipo de contenido.
 * - Si el Worker no puede alcanzar el CDN de AniList (p. ej. bloqueo de IPs de
 *   Cloudflare), reintenta la descarga a través del backend Go (`/api/v1/image-proxy`).
 */

const ALLOWED_HOSTS = ["s4.anilist.co", "img.anili.st"];
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const DIRECT_TIMEOUT_MS = 4500;
const BACKEND_TIMEOUT_MS = 8000;

function isAllowed(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return ALLOWED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

function serverApiUrl(): string {
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080"
  ).replace(/\/+$/, "");
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function fetchDirect(target: URL): Promise<Response> {
  return fetchWithTimeout(
    target.href,
    {
      headers: {
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "User-Agent":
          "Mozilla/5.0 (compatible; AnimwhereImageProxy/1.0; +https://animwhere.com)",
        Referer: "https://anilist.co/",
      },
      redirect: "follow",
      cache: "no-store",
    },
    DIRECT_TIMEOUT_MS,
  );
}

function fetchViaBackend(target: URL): Promise<Response> {
  const headers: Record<string, string> = { Accept: "image/*,*/*;q=0.8" };
  const token = process.env.INTERNAL_API_TOKEN;
  if (token) {
    headers["X-Internal-Token"] = token;
  }

  return fetchWithTimeout(
    `${serverApiUrl()}/api/v1/image-proxy?url=${encodeURIComponent(target.href)}`,
    { headers, redirect: "follow", cache: "no-store" },
    BACKEND_TIMEOUT_MS,
  );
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

  let upstream: Response | null = null;
  let source = "anilist";
  let directStatus = 0;

  try {
    const direct = await fetchDirect(target);
    if (direct.ok && direct.body) {
      const finalURL = new URL(direct.url || target.href);
      if (!isAllowed(finalURL.hostname)) {
        return new Response("Host no permitido", { status: 403 });
      }
      upstream = direct;
    } else {
      directStatus = direct.status;
      console.warn(`[image-proxy] descarga directa respondió ${direct.status}; probando backend`);
    }
  } catch (err) {
    console.warn("[image-proxy] descarga directa falló; probando backend:", err);
  }

  if (!upstream) {
    try {
      const viaBackend = await fetchViaBackend(target);
      if (viaBackend.ok && viaBackend.body) {
        upstream = viaBackend;
        source = "backend";
      } else {
        console.error(
          `[image-proxy] backend respondió ${viaBackend.status} (directo: ${directStatus})`,
        );
      }
    } catch (err) {
      console.error("[image-proxy] backend falló:", err);
    }
  }

  if (!upstream) {
    return new Response("No se pudo obtener la imagen", { status: 502 });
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
  if (buffer.byteLength === 0) {
    return new Response("No se pudo obtener la imagen", { status: 502 });
  }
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
      "X-Image-Source": source,
    },
  });
}
