"use client";

import { useEffect, useState } from "react";

import { getPresets, type PresetType } from "@/lib/api-client";
import type { AnimePreset } from "@/lib/types";

export type PresetTab = PresetType;

export const SEASON_OPTIONS = [
  { value: "WINTER", label: "Invierno" },
  { value: "SPRING", label: "Primavera" },
  { value: "SUMMER", label: "Verano" },
  { value: "FALL", label: "Otoño" },
] as const;

export function seasonForDate(date = new Date()): string {
  const month = date.getMonth();
  if (month <= 2) return "WINTER";
  if (month <= 5) return "SPRING";
  if (month <= 8) return "SUMMER";
  return "FALL";
}

export function presetKey(tab: PresetTab, year: number, season: string): string {
  if (tab === "season") return `season:${year}:${season}`;
  return tab;
}

const LOAD_ERROR = "No pudimos cargar los animes. Revisa tu conexión e inténtalo de nuevo.";

/**
 * Carga los presets del backend (populares, en emisión o por temporada) con
 * caché en memoria por pestaña y cancelación de peticiones al cambiar de filtro.
 */
export function usePresetBank(initialPopular: AnimePreset[]) {
  const currentYear = new Date().getFullYear();
  const [tab, setTab] = useState<PresetTab>("popular");
  const [year, setYear] = useState<number>(currentYear);
  const [season, setSeason] = useState<string>(() => seasonForDate());

  const [cache, setCache] = useState<Record<string, AnimePreset[]>>((): Record<string, AnimePreset[]> => {
    if (initialPopular.length > 0) return { popular: initialPopular };
    return {};
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempt, setAttempt] = useState(0);

  const key = presetKey(tab, year, season);
  const cached = cache[key];
  const error = errors[key] ?? null;

  useEffect(() => {
    if (cached !== undefined) return;

    const controller = new AbortController();

    const request =
      tab === "season"
        ? getPresets({ type: "season", year, season, limit: 40 }, controller.signal)
        : getPresets({ type: tab, limit: 40 }, controller.signal);

    request
      .then((items) => {
        if (controller.signal.aborted) return;
        setCache((prev) => ({ ...prev, [key]: items }));
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if ((err as Error)?.name === "AbortError") return;
        setErrors((prev) => ({ ...prev, [key]: LOAD_ERROR }));
      });

    return () => {
      controller.abort();
    };
  }, [attempt, cached, key, season, tab, year]);

  const retry = () => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAttempt((n) => n + 1);
  };

  return {
    tab,
    setTab,
    year,
    setYear,
    season,
    setSeason,
    key,
    presets: cached ?? [],
    loading: cached === undefined && error === null,
    error,
    retry,
  };
}
