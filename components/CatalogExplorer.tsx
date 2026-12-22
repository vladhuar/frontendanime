"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import AnimeCard from "@/components/AnimeCard";
import {
  AlertIcon,
  BroadcastIcon,
  CheckIcon,
  CompassIcon,
  SearchIcon,
  SparklesIcon,
  SpinnerIcon,
  XIcon,
} from "@/components/icons";
import { searchAnimes } from "@/lib/api-client";
import type { AnimeCard as AnimeCardType } from "@/lib/types";

interface Props {
  initialItems: AnimeCardType[];
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-850/60"
          aria-hidden="true"
        >
          <div className="skeleton aspect-[2/3] w-full" />
          <div className="space-y-2 p-3.5">
            <div className="skeleton h-3.5 w-11/12 rounded-full" />
            <div className="skeleton h-3.5 w-2/3 rounded-full" />
            <div className="skeleton h-4 w-1/2 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CatalogExplorer({ initialItems }: Props) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [searchResults, setSearchResults] = useState<AnimeCardType[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [onlyDub, setOnlyDub] = useState(false);
  const [onlyAiring, setOnlyAiring] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const typed = query.trim();
  const isSearchMode = typed.length >= 2;
  const hasFilters = onlyDub || onlyAiring;

  // Debounce de 350ms antes de consultar la API.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Búsqueda instantánea con cancelación de peticiones anteriores.
  useEffect(() => {
    const q = debounced;
    if (q.length < 2) {
      setSearchResults(null);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    searchAnimes(q, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setSearchResults(items);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof Error && err.name === "AbortError") return;
        setSearchResults([]);
        setError(
          err instanceof Error && err.name !== "TypeError"
            ? err.message
            : "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo otra vez.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debounced, retryToken]);

  const pendingTyping = isSearchMode && typed !== debounced;
  const busy = loading || pendingTyping;
  const freshSearch = searchResults === null || searchResults.length === 0;
  const showSkeleton = isSearchMode && freshSearch && (loading || pendingTyping) && !error;
  const showStaleResults = isSearchMode && loading && searchResults !== null && searchResults.length > 0;

  const baseList = isSearchMode ? (searchResults ?? []) : initialItems;
  const visible = baseList.filter(
    (anime) => (!onlyDub || anime.has_latam_dub) && (!onlyAiring || anime.is_airing),
  );

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    if (q.length < 2) return;
    setDebounced(q);
    if (q === debounced && error) {
      setRetryToken((n) => n + 1);
    }
  }

  function clearSearch() {
    setQuery("");
    setDebounced("");
    setSearchResults(null);
    setError(null);
    setLoading(false);
    inputRef.current?.focus();
  }

  function clearFilters() {
    setOnlyDub(false);
    setOnlyAiring(false);
  }

  return (
    <section id="explorar" aria-label="Buscar y explorar animes" className="scroll-mt-24">
      {/* Barra de búsqueda + filtros */}
      <div className="surface rounded-3xl p-4 shadow-card backdrop-blur-xl sm:p-5">
        <form onSubmit={onSubmit} role="search" className="relative">
          <label htmlFor="anime-search" className="sr-only">
            Buscar anime por título
          </label>
          <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-white/40">
            <SearchIcon className="h-5 w-5" />
          </div>
          <input
            id="anime-search"
            ref={inputRef}
            type="text"
            inputMode="search"
            role="searchbox"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Busca Chainsaw Man, Frieren, One Piece…"
            className="h-14 w-full rounded-2xl border border-white/10 bg-ink-950/70 pl-12 pr-12 text-base text-white placeholder:text-white/35 transition focus:border-brand-400/70 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
          />
          <div className="absolute inset-y-0 right-3 flex items-center">
            {busy ? (
              <span
                className="grid h-8 w-8 place-items-center text-brand-300"
                role="status"
                aria-label="Buscando"
              >
                <SpinnerIcon className="h-5 w-5" />
              </span>
            ) : query ? (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Limpiar búsqueda"
                className="grid h-8 w-8 place-items-center rounded-full text-white/45 transition hover:bg-white/10 hover:text-white"
              >
                <XIcon className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">
            Filtrar
          </span>

          <button
            type="button"
            aria-pressed={onlyDub}
            onClick={() => setOnlyDub((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition active:scale-[0.97] ${
              onlyDub
                ? "border-brand-300 bg-gradient-to-r from-brand-400 to-brand-600 text-ink-950 shadow-glow"
                : "border-white/10 bg-white/[0.04] text-white/70 hover:border-brand-400/40 hover:text-white"
            }`}
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            Con doblaje latino
            {onlyDub && <CheckIcon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            aria-pressed={onlyAiring}
            onClick={() => setOnlyAiring((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition active:scale-[0.97] ${
              onlyAiring
                ? "border-emerald-300 bg-emerald-400 text-ink-950 shadow-[0_10px_25px_-12px_rgba(52,211,153,0.9)]"
                : "border-white/10 bg-white/[0.04] text-white/70 hover:border-emerald-400/40 hover:text-white"
            }`}
          >
            <BroadcastIcon className="h-3.5 w-3.5" />
            En emisión
            {onlyAiring && <CheckIcon className="h-3.5 w-3.5" />}
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/45 transition hover:text-brand-300"
            >
              <XIcon className="h-3.5 w-3.5" />
              Quitar filtros
            </button>
          )}
        </div>
      </div>

      {/* Encabezado de resultados */}
      <div
        id="populares"
        className="mb-5 mt-9 flex scroll-mt-24 flex-wrap items-end justify-between gap-3"
      >
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
            {isSearchMode ? "Búsqueda" : "Disponibilidad · Latinoamérica"}
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-white sm:text-[1.75rem]">
            {isSearchMode ? (
              <>
                Resultados para <span className="text-gradient">“{typed}”</span>
              </>
            ) : (
              "Populares en Latinoamérica"
            )}
          </h2>
        </div>
        <p className="text-sm text-white/45" aria-live="polite">
          {showSkeleton
            ? "Buscando…"
            : `${visible.length} ${visible.length === 1 ? "título" : "títulos"}${
                hasFilters ? " con tus filtros" : ""
              }`}
        </p>
      </div>

      {isSearchMode && (
        <p className="-mt-2 mb-5 text-xs text-white/40">
          Buscamos en todo el catálogo; las plataformas mostradas corresponden a Latinoamérica.
        </p>
      )}

      {/* Contenido */}
      {showSkeleton ? (
        <SkeletonGrid />
      ) : isSearchMode && error ? (
        <div className="surface flex flex-col items-center rounded-3xl px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
            <AlertIcon className="h-7 w-7" />
          </span>
          <h3 className="mt-4 font-display text-xl font-bold text-white">
            No pudimos completar la búsqueda
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-white/55">{error}</p>
          <button
            type="button"
            onClick={() => setRetryToken((n) => n + 1)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/[0.07] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
          >
            Reintentar
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="surface flex flex-col items-center rounded-3xl px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/40">
            <CompassIcon className="h-7 w-7" />
          </span>
          <h3 className="mt-4 font-display text-xl font-bold text-white">
            {isSearchMode
              ? `Sin resultados para “${typed}”`
              : "Aún no hay animes para mostrar en Latinoamérica"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/55">
            {isSearchMode
              ? "Prueba con otro título, en inglés o romaji. Si tienes filtros activos, también pueden estar ocultando resultados."
              : "El catálogo se está sincronizando. Mientras tanto, puedes buscar por título o volver en unos minutos."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:from-brand-300 hover:to-brand-500"
              >
                Quitar filtros
              </button>
            )}
            {isSearchMode && (
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/[0.08] hover:text-white"
              >
                Ver populares
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 gap-4 transition-opacity duration-200 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 ${
            showStaleResults ? "pointer-events-none opacity-50" : "opacity-100"
          }`}
        >
          {visible.map((anime, index) => (
            <AnimeCard key={anime.slug} anime={anime} priority={index < 2} />
          ))}
        </div>
      )}
    </section>
  );
}
