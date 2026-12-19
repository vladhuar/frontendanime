import { getPublicApiUrl } from "@/lib/site";
import type { AnimeCard, AnimePreset, ApiEnvelope, ReportCreated } from "@/lib/types";

export class ClientApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ClientApiError";
    this.status = status;
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string; error?: string };
    if (body?.message) return body.message;
    if (body?.error) return body.error;
  } catch {
    // sin cuerpo JSON
  }
  return `Error ${res.status}`;
}

export async function searchAnimes(
  query: string,
  signal?: AbortSignal,
): Promise<AnimeCard[]> {
  const params = new URLSearchParams({ q: query, limit: "30" });
  const res = await fetch(`${getPublicApiUrl()}/api/v1/animes/search?${params.toString()}`, {
    headers: { Accept: "application/json" },
    signal,
  });
  if (!res.ok) {
    throw new ClientApiError(await parseError(res), res.status);
  }
  const body = (await res.json()) as ApiEnvelope<AnimeCard[]>;
  return body.data ?? [];
}

export type PresetType = "popular" | "releasing" | "season";

export interface PresetParams {
  type: PresetType;
  year?: number;
  season?: string;
  limit?: number;
}

export async function getPresets(
  params: PresetParams,
  signal?: AbortSignal,
): Promise<AnimePreset[]> {
  const query = new URLSearchParams({ type: params.type });
  if (params.year) query.set("year", String(params.year));
  if (params.season) query.set("season", params.season);
  if (params.limit) query.set("limit", String(params.limit));
  const res = await fetch(
    `${getPublicApiUrl()}/api/v1/animes/presets?${query.toString()}`,
    {
      headers: { Accept: "application/json" },
      signal,
    },
  );
  if (!res.ok) {
    throw new ClientApiError(await parseError(res), res.status);
  }
  const body = (await res.json()) as ApiEnvelope<AnimePreset[]>;
  return body.data ?? [];
}

export interface DubReportInput {
  anime_slug: string;
  platform_name: string;
  notes?: string;
  has_latam_dub?: boolean;
  dub_episodes_count?: number;
  watch_url?: string;
}

export async function createDubReport(input: DubReportInput): Promise<ReportCreated> {
  const res = await fetch(`${getPublicApiUrl()}/api/v1/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new ClientApiError(await parseError(res), res.status);
  }
  const body = (await res.json()) as ApiEnvelope<ReportCreated>;
  return body.data;
}
