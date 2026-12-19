"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { SearchIcon, SpinnerIcon, XIcon } from "@/components/icons";
import { searchAnimes } from "@/lib/api-client";
import { isHttpUrl } from "@/lib/format";
import type { AnimeCard } from "@/lib/types";

export interface PickerAnime {
  slug: string;
  title: string;
  title_romaji?: string;
  cover_image?: string;
  release_year?: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (anime: PickerAnime) => void;
  /** Slugs que ya están colocados y no deben repetirse. */
  excludeSlugs?: string[];
  title?: string;
}

const MIN_QUERY = 2;
const DEBOUNCE_MS = 320;

function toPickerAnime(anime: AnimeCard): PickerAnime {
  return {
    slug: anime.slug,
    title: anime.title,
    title_romaji: anime.title_romaji,
    cover_image: anime.cover_image,
    release_year: anime.release_year,
  };
}

export default function AnimeSearchPicker({
  open,
  onClose,
  onSelect,
  excludeSlugs = [],
  title = "Añadir anime",
}: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PickerAnime[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const excluded = useMemo(() => new Set(excludeSlugs), [excludeSlugs]);
  const visible = useMemo(
    () => results.filter((item) => !excluded.has(item.slug)),
    [results, excluded],
  );

  // Reset al abrir/cerrar + foco inicial.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setResults([]);
    setError(null);
    setActiveIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Bloquear el scroll del body mientras el modal está abierto.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Búsqueda con debounce + cancelación.
  useEffect(() => {
    if (!open) return;

    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const timer = window.setTimeout(async () => {
      try {
        const data = await searchAnimes(trimmed, controller.signal);
        setResults(data.map(toPickerAnime));
        setActiveIndex(0);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setResults([]);
        setError("No pudimos buscar ahora mismo. Inténtalo de nuevo.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, open]);

  const close = useCallback(() => {
    onClose();
  }, [onClose]);

  const select = useCallback(
    (anime: PickerAnime) => {
      onSelect(anime);
      onClose();
    },
    [onSelect, onClose],
  );

  // Esc para cerrar.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Mantener el elemento activo visible al navegar con el teclado.
  useEffect(() => {
    const node = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, visible.length - 1)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = visible[activeIndex] ?? visible[0];
      if (chosen) select(chosen);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-ink-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (!panelRef.current?.contains(event.target as Node)) close();
      }}
    >
      <div
        ref={panelRef}
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-white/[0.08] bg-ink-900/95 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-white">{title}</h2>
            <p className="mt-0.5 text-xs text-white/45">
              Escribe al menos {MIN_QUERY} caracteres
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar buscador"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/60 transition hover:border-white/20 hover:text-white"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2.5 focus-within:border-brand-400/60 focus-within:bg-white/[0.06]">
            <SearchIcon className="h-4 w-4 shrink-0 text-white/40" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Chainsaw Man, Frieren, One Piece…"
              autoComplete="off"
              spellCheck={false}
              aria-label="Buscar anime"
              aria-controls="anime-picker-results"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
            />
            {loading && <SpinnerIcon className="h-4 w-4 shrink-0 text-brand-400" />}
          </div>
        </div>

        <div className="mt-3 min-h-[220px] flex-1 overflow-y-auto px-3 pb-5">
          {query.trim().length < MIN_QUERY && (
            <p className="px-2 py-10 text-center text-sm text-white/40">
              Busca por título en español, inglés o romaji.
            </p>
          )}

          {query.trim().length >= MIN_QUERY && loading && visible.length === 0 && (
            <ul className="space-y-1.5 px-2 py-2" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl p-2">
                  <div className="skeleton h-16 w-11 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-2/3 rounded" />
                    <div className="skeleton h-2.5 w-1/3 rounded" />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <p className="px-2 py-8 text-center text-sm text-red-300">{error}</p>
          )}

          {!loading && !error && query.trim().length >= MIN_QUERY && visible.length === 0 && (
            <p className="px-2 py-10 text-center text-sm text-white/45">
              Sin resultados para “{query.trim()}”.
            </p>
          )}

          {visible.length > 0 && (
            <ul
              id="anime-picker-results"
              ref={listRef}
              role="listbox"
              aria-label="Resultados"
              className="space-y-1"
            >
              {visible.map((anime, index) => {
                const active = index === activeIndex;
                return (
                  <li key={anime.slug}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => select(anime)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition ${
                        active
                          ? "bg-brand-500/15 ring-1 ring-brand-400/40"
                          : "hover:bg-white/[0.05]"
                      }`}
                    >
                      <span className="relative block h-16 w-11 shrink-0 overflow-hidden rounded-lg bg-ink-800">
                        {isHttpUrl(anime.cover_image) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={anime.cover_image}
                            alt=""
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="grid h-full w-full place-items-center font-display text-lg font-bold text-white/20">
                            {anime.title.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">
                          {anime.title}
                        </span>
                        {anime.title_romaji && anime.title_romaji !== anime.title && (
                          <span className="mt-0.5 block truncate text-xs text-white/45">
                            {anime.title_romaji}
                          </span>
                        )}
                        {anime.release_year && (
                          <span className="mt-1 block text-[11px] font-medium text-white/35">
                            {anime.release_year}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
