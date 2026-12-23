export type PlatformScope = "region" | "global";
export type PlatformSource = "anilist" | "jikan" | "manual" | "tmdb" | "community";

export interface PlatformBadge {
  name: string;
  logo?: string;
  has_sub: boolean;
  has_latam_dub: boolean;
  /** "region" = confirmada en Latinoamérica; "global" = enlace oficial global sin región confirmada. */
  scope: PlatformScope;
  source: PlatformSource;
}

export interface AnimeCard {
  slug: string;
  title: string;
  title_romaji?: string;
  cover_image?: string;
  episodes?: number;
  release_year?: number;
  is_airing: boolean;
  has_latam_dub: boolean;
  /**
   * Chips de plataformas. Opcional: las tarjetas de "relacionados" viajan sin
   * plataformas para no gastar 2 consultas ni CPU en el servidor.
   */
  platforms?: PlatformBadge[];
}

export interface PlatformAvailability {
  platform_name: string;
  platform_logo?: string;
  seasons_available?: string;
  has_sub: boolean;
  has_latam_dub: boolean;
  dub_episodes_count: number;
  watch_url?: string;
  is_affiliate: boolean;
  verified_by_community: boolean;
  /** "region" = fila confirmada de availability; "global" = enlace oficial global. */
  scope: PlatformScope;
  source: PlatformSource;
}

export interface AnimeDetail {
  slug: string;
  title: string;
  title_romaji?: string;
  title_en?: string;
  synopsis?: string;
  synopsis_es?: string;
  cover_image?: string;
  banner_image?: string;
  episodes?: number;
  release_year?: number;
  status: string;
  is_airing: boolean;
  genres: string[];
  region: string;
  platforms: PlatformAvailability[];
  has_latam_dub: boolean;
  updated_at: string;
  /** Animes relacionados por género (o populares como relleno) para enlazado interno. */
  related?: AnimeCard[];
}

export interface AnimePreset {
  id: string;
  slug: string;
  title: string;
  title_es?: string;
  title_romaji?: string;
  cover_image?: string;
  release_year?: number;
}

export interface SlugEntry {
  slug: string;
  updated_at: string;
  /** Flags de utilidad de la ficha (la API los envía; opcionales por despliegues mixtos). */
  has_availability?: boolean;
  has_links?: boolean;
  has_synopsis?: boolean;
}

export interface ApiMeta {
  region?: string;
  count: number;
  limit?: number;
  query?: string;
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: ApiMeta;
}

export interface ReportCreated {
  id: string;
  status: string;
  created_at: string;
}

// --- Noticias ---------------------------------------------------------------

export interface NewsItem {
  slug: string;
  title: string;
  excerpt?: string;
  cover_image?: string;
  source_name?: string;
  source_url?: string;
  anime_slug?: string;
  anime_title?: string;
  published_at: string;
}

export interface NewsDetail extends NewsItem {
  body: string;
  updated_at: string;
}

export interface NewsSlugEntry {
  slug: string;
  updated_at: string;
  published_at: string;
  /** La ficha de noticia es indexable (cuerpo suficiente). Opcional por despliegue mixto. */
  is_indexable?: boolean;
}

// --- Administración ---------------------------------------------------------

export interface AdminReport {
  id: string;
  anime_id: string;
  anime_slug: string;
  anime_title: string;
  region_code: string;
  platform_name: string;
  notes?: string;
  has_latam_dub: boolean;
  dub_episodes_count: number;
  watch_url?: string;
  status: string;
  created_at: string;
  reviewed_at?: string;
}

export interface AdminAnimeListItem {
  slug: string;
  title: string;
  title_romaji: string;
  title_es?: string;
  title_en?: string;
  cover_image?: string;
  release_year?: number;
  status: string;
  is_airing: boolean;
  has_synopsis_es: boolean;
  availability_count: number;
  links_count: number;
  pending_reports: number;
  updated_at: string;
}

export interface AdminAnime {
  id: string;
  slug: string;
  title_romaji: string;
  title_en: string;
  title_es: string;
  synopsis: string;
  synopsis_es: string;
  synopsis_es_source: string;
  cover_image: string;
  banner_image: string;
  episodes?: number;
  release_year?: number;
  status: string;
  is_airing: boolean;
  genres: string[];
  updated_at: string;
}

export interface AdminAvailability {
  id: string;
  region_code: string;
  platform_name: string;
  platform_logo: string;
  seasons_available: string;
  has_sub: boolean;
  has_latam_dub: boolean;
  dub_episodes_count: number;
  watch_url: string;
  is_affiliate: boolean;
  verified_by_community: boolean;
  source: string;
  last_checked_at: string;
}

export interface AdminStreamingLink {
  id: string;
  platform_name: string;
  url: string;
  source: string;
  last_checked_at: string;
}

export interface AdminAnimeDetail {
  anime: AdminAnime;
  availability: AdminAvailability[];
  streaming_links: AdminStreamingLink[];
}

export interface AdminNewsItem {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  body?: string;
  cover_image?: string;
  source_name?: string;
  source_url?: string;
  anime_slug?: string;
  anime_title?: string;
  published_at: string;
  is_published: boolean;
  updated_at: string;
}
