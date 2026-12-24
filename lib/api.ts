import { cache } from "react";

import { perf, timer } from "@/lib/perf";
import type {
  AnimeCard,
  AnimeDetail,
  AnimePreset,
  ApiEnvelope,
  NewsDetail,
  NewsItem,
  NewsSlugEntry,
  SlugEntry,
} from "@/lib/types";

// Se lee en cada llamada y no al cargar el módulo: en Cloudflare Workers
// process.env se rellena en la primera request (y API_URL es variable de runtime).
function serverApiUrl(): string {
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080"
  ).replace(/\/+$/, "");
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class NotFoundError extends Error {
  constructor(message = "No encontramos el recurso solicitado.") {
    super(message);
    this.name = "NotFoundError";
  }
}

function internalHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const token = process.env.INTERNAL_API_TOKEN;
  if (token) {
    headers["X-Internal-Token"] = token;
  }
  return headers;
}

async function getData<T>(path: string, revalidate: number): Promise<T> {
  const url = `${serverApiUrl()}/api/v1${path}`;
  const stopFetch = timer();
  const res = await fetch(url, {
    headers: internalHeaders(),
    next: { revalidate },
  });
  perf("api.fetch", stopFetch(), path);

  if (!res.ok) {
    if (res.status === 404) {
      throw new NotFoundError();
    }
    let message = `La API respondió ${res.status}`;
    try {
      const body = (await res.json()) as { message?: string; error?: string };
      if (body?.message) message = body.message;
    } catch {
      // respuesta no JSON
    }
    throw new ApiError(message, res.status);
  }

  const stopJson = timer();
  const body = (await res.json()) as ApiEnvelope<T>;
  perf("api.json", stopJson(), path);
  return body.data;
}

// Catálogo sin segmentación por país: toda la disponibilidad es de LATAM.
// Si la API falla (p. ej. durante el build de Cloudflare) devuelve [] para no
// tumbar el prerender de la home.
export async function getPopular(limit = 24, revalidate = 3600): Promise<AnimeCard[]> {
  const params = new URLSearchParams({ limit: String(limit) });
  try {
    return await getData<AnimeCard[]>(`/animes/popular?${params.toString()}`, revalidate);
  } catch (err) {
    console.error("[popular] no se pudieron obtener los populares:", err);
    return [];
  }
}

/**
 * Ficha completa del anime.
 *
 * Se memoiza por petición con `cache()`: `generateMetadata` y la página (y
 * cualquier subcomponente) comparten UNA sola ejecución aunque llamen por
 * separado. Es la diferencia entre derivar la vista 1 vez o 2-3 veces.
 */
const animeDetailCached = cache((slug: string) =>
  getData<AnimeDetail>(`/animes/${encodeURIComponent(slug)}`, 86400),
);

export async function getAnimeDetail(slug: string): Promise<AnimeDetail | null> {
  try {
    return await animeDetailCached(slug);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return null;
    }
    throw err;
  }
}

export interface WarmSlug {
  slug: string;
}

/**
 * Slugs más populares para pre-generar la caché ISR en el build
 * (`generateStaticParams`). Si el backend aún no expone /animes/warm,
 * devuelve [] y el build sigue igual que antes (ISR bajo demanda).
 */
const warmSlugsCached = cache((limit: number) =>
  getData<WarmSlug[]>(`/animes/warm?limit=${limit}`, 86400),
);

export async function getWarmSlugs(limit: number): Promise<WarmSlug[]> {
  if (limit <= 0) return [];
  try {
    return await warmSlugsCached(limit);
  } catch (err) {
    console.warn("[warm] no se pudieron obtener los slugs calientes:", err);
    return [];
  }
}

export interface ServerPresetParams {
  type: "popular" | "releasing" | "season";
  year?: number;
  season?: string;
  limit?: number;
}

/**
 * Presets ligeros para el banco inicial del creador de Tier List / Top 9.
 * Si la API falla, devuelve [] para no romper la página (el cliente igual busca).
 */
export async function getPresets(
  params: ServerPresetParams,
  revalidate = 3600,
): Promise<AnimePreset[]> {
  const query = new URLSearchParams({ type: params.type });
  if (params.year) query.set("year", String(params.year));
  if (params.season) query.set("season", params.season);
  if (params.limit) query.set("limit", String(params.limit));

  try {
    return await getData<AnimePreset[]>(`/animes/presets?${query.toString()}`, revalidate);
  } catch (err) {
    console.error("[presets] no se pudieron obtener los presets:", err);
    return [];
  }
}

export async function getSlugs(revalidate = 3600): Promise<SlugEntry[]> {
  try {
    return await getData<SlugEntry[]>("/animes/slugs", revalidate);
  } catch (err) {
    console.error("[sitemap] no se pudieron obtener los slugs:", err);
    return [];
  }
}

export async function getNews(limit = 20, revalidate = 86400): Promise<NewsItem[]> {
  try {
    return await getData<NewsItem[]>(`/news?limit=${limit}`, revalidate);
  } catch (err) {
    console.error("[noticias] no se pudieron obtener las noticias:", err);
    return [];
  }
}

export async function getNewsDetail(
  slug: string,
  revalidate = 86400,
): Promise<NewsDetail | null> {
  try {
    return await getData<NewsDetail>(`/news/${encodeURIComponent(slug)}`, revalidate);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return null;
    }
    throw err;
  }
}

export async function getNewsSlugs(revalidate = 86400): Promise<NewsSlugEntry[]> {
  try {
    return await getData<NewsSlugEntry[]>("/news/slugs", revalidate);
  } catch (err) {
    console.error("[sitemap] no se pudieron obtener los slugs de noticias:", err);
    return [];
  }
}
