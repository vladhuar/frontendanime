"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import AnimeCover from "@/components/creator/AnimeCover";
import { ImageIcon, SearchIcon, SpinnerIcon, TrashIcon, XIcon } from "@/components/icons";
import { searchAnimes } from "@/lib/api-client";
import { CREATOR_IMAGE_ACCEPT, fileToCoverDataUrl } from "@/lib/creator-image";
import { cn, isHttpUrl } from "@/lib/format";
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

type PickerTab = "catalog" | "custom";

const MIN_QUERY = 2;
const DEBOUNCE_MS = 350;
const MAX_CUSTOM_TITLE = 80;

function toPickerAnime(anime: AnimeCard): PickerAnime {
  return {
    slug: anime.slug,
    title: anime.title,
    title_romaji: anime.title_romaji,
    cover_image: anime.cover_image,
    release_year: anime.release_year,
  };
}

function newCustomSlug(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function AnimeSearchPicker({
  open,
  onClose,
  onSelect,
  excludeSlugs = [],
  title = "Añadir título",
}: Props) {
  const [tab, setTab] = useState<PickerTab>("catalog");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PickerAnime[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const [customTitle, setCustomTitle] = useState("");
  const [customCover, setCustomCover] = useState<string | null>(null);
  const [customError, setCustomError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const customTitleRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const processToken = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const excluded = useMemo(() => new Set(excludeSlugs), [excludeSlugs]);
  const visible = useMemo(
    () => results.filter((item) => !excluded.has(item.slug)),
    [results, excluded],
  );

  // Reset al abrir + foco inicial en la pestaña activa.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setResults([]);
    setError(null);
    setActiveIndex(0);
    setCustomTitle("");
    setCustomCover(null);
    setCustomError(null);
    setProcessing(false);
    setDragActive(false);
    const timer = window.setTimeout(() => {
      if (tab === "custom") customTitleRef.current?.focus();
      else inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
    // `tab` se omite a propósito: solo debe reposicionar el foco al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Búsqueda en catálogo con debounce + cancelación.
  useEffect(() => {
    if (!open || tab !== "catalog") return;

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
  }, [query, open, tab]);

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

  const switchTab = (next: PickerTab) => {
    if (next === tab) return;
    setTab(next);
    setError(null);
    setCustomError(null);
    window.setTimeout(() => {
      if (next === "custom") customTitleRef.current?.focus();
      else inputRef.current?.focus();
    }, 30);
  };

  const handleFile = useCallback(async (file: File | null | undefined) => {
    if (!file) return;
    const token = ++processToken.current;
    setProcessing(true);
    setCustomError(null);
    try {
      const dataUrl = await fileToCoverDataUrl(file);
      if (processToken.current === token) setCustomCover(dataUrl);
    } catch (err) {
      if (processToken.current === token) {
        setCustomError(
          err instanceof Error ? err.message : "No se pudo procesar la imagen.",
        );
      }
    } finally {
      if (processToken.current === token) setProcessing(false);
    }
  }, []);

  const handleCustomSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = customTitle.trim();
    if (!cleanTitle) {
      setCustomError("Escribe un título para tu ítem.");
      customTitleRef.current?.focus();
      return;
    }
    if (processing) return;
    select({
      slug: newCustomSlug(),
      title: cleanTitle.slice(0, MAX_CUSTOM_TITLE),
      cover_image: customCover ?? undefined,
    });
  };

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

  const canSubmitCustom = customTitle.trim().length > 0 && !processing;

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
              {tab === "catalog"
                ? `Escribe al menos ${MIN_QUERY} caracteres`
                : "Título libre e imagen desde tu dispositivo"}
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
          <div
            role="tablist"
            aria-label="Origen del título"
            className="flex gap-1 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "catalog"}
              onClick={() => switchTab("catalog")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition",
                tab === "catalog"
                  ? "bg-white/[0.1] text-white shadow-card"
                  : "text-white/50 hover:bg-white/[0.05] hover:text-white/80",
              )}
            >
              <SearchIcon className="h-3.5 w-3.5" />
              Catálogo de anime
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "custom"}
              onClick={() => switchTab("custom")}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition",
                tab === "custom"
                  ? "bg-white/[0.1] text-white shadow-card"
                  : "text-white/50 hover:bg-white/[0.05] hover:text-white/80",
              )}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Imagen propia
            </button>
          </div>
        </div>

        {tab === "catalog" ? (
          <>
            <div className="px-5 pt-3">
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
                  Busca por título en español, inglés o romaji. ¿No aparece? Usa la pestaña
                  «Imagen propia» para agregarlo tú.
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

              {!loading &&
                !error &&
                query.trim().length >= MIN_QUERY &&
                visible.length === 0 && (
                  <p className="px-2 py-10 text-center text-sm text-white/45">
                    Sin resultados para “{query.trim()}”. Puedes agregarlo con la pestaña
                    «Imagen propia».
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
          </>
        ) : (
          <div className="mt-3 min-h-[220px] flex-1 overflow-y-auto px-5 pb-5">
            <form onSubmit={handleCustomSubmit} className="space-y-4 pt-1">
              <div>
                <label
                  htmlFor="picker-custom-title"
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300"
                >
                  Título
                </label>
                <input
                  ref={customTitleRef}
                  id="picker-custom-title"
                  type="text"
                  value={customTitle}
                  onChange={(event) => {
                    setCustomTitle(event.target.value);
                    if (customError) setCustomError(null);
                  }}
                  maxLength={MAX_CUSTOM_TITLE}
                  placeholder="Ej: Mi película favorita, Jujutsu Kaisen, GTA VI…"
                  autoComplete="off"
                  className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-2.5 text-sm text-white placeholder:text-white/25 transition focus:border-brand-400/60 focus:bg-white/[0.06] focus:outline-none"
                />
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
                  Portada (opcional)
                </span>
                <div className="mt-2 flex gap-3">
                  <div className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-ink-800">
                    <AnimeCover
                      src={customCover}
                      title={customTitle.trim() || "?"}
                      alt=""
                    />
                    {processing && (
                      <span className="absolute inset-0 grid place-items-center bg-ink-950/70">
                        <SpinnerIcon className="h-5 w-5 text-brand-300" />
                      </span>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={processing}
                      className="inline-flex items-center gap-2 rounded-xl border border-brand-400/30 bg-brand-500/10 px-3.5 py-2 text-xs font-bold text-brand-100 transition hover:border-brand-300/60 hover:bg-brand-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processing ? (
                        <SpinnerIcon className="h-3.5 w-3.5" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5" />
                      )}
                      {customCover ? "Cambiar imagen" : "Elegir imagen"}
                    </button>
                    {customCover && !processing && (
                      <button
                        type="button"
                        onClick={() => {
                          processToken.current += 1;
                          setCustomCover(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-white/60 transition hover:border-red-400/40 hover:text-red-200"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                        Quitar imagen
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={CREATOR_IMAGE_ACCEPT}
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) void handleFile(file);
                      }}
                    />
                    <p className="text-[11px] leading-relaxed text-white/40">
                      JPG, PNG, WebP o GIF (máx. 8 MB). Se procesa y guarda solo en tu
                      dispositivo; no se sube a ningún servidor.
                    </p>
                  </div>
                </div>

                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragActive(false);
                    const file = event.dataTransfer.files?.[0];
                    if (file) void handleFile(file);
                  }}
                  className={cn(
                    "mt-3 rounded-2xl border border-dashed px-3 py-4 text-center text-xs transition",
                    dragActive
                      ? "border-brand-400/60 bg-brand-500/10 text-brand-100"
                      : "border-white/12 bg-white/[0.02] text-white/40",
                  )}
                >
                  También puedes arrastrar una imagen aquí.
                </div>
              </div>

              {customError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200"
                >
                  {customError}
                </p>
              )}

              <button
                type="submit"
                disabled={!canSubmitCustom}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-3 text-sm font-extrabold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {processing && <SpinnerIcon className="h-4 w-4" />}
                {processing ? "Procesando imagen…" : "Usar este título"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
