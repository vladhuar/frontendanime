export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const STATUS_LABELS: Record<string, string> = {
  RELEASING: "En emisión",
  FINISHED: "Finalizado",
  HIATUS: "En pausa",
  NOT_YET_RELEASED: "Próximamente",
  CANCELLED: "Cancelado",
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function formatYear(year?: number | null): string | null {
  return year ? String(year) : null;
}

export function formatEpisodes(episodes?: number | null): string | null {
  if (!episodes) return null;
  return episodes === 1 ? "1 episodio" : `${episodes} episodios`;
}

export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

export function isHttpUrl(url?: string | null): boolean {
  if (!url) return false;
  return /^https?:\/\//i.test(url);
}
