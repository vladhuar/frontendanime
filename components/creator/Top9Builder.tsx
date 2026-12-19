"use client";

import { useMemo, useState } from "react";

import AnimeCover from "@/components/creator/AnimeCover";
import AnimeSearchPicker, { type PickerAnime } from "@/components/creator/AnimeSearchPicker";
import ExportControls from "@/components/creator/ExportControls";
import { GridIcon, PlusIcon, SearchIcon, XIcon } from "@/components/icons";
import {
  renderTop9,
  type CreatorAnime,
  type ExportFormat,
} from "@/lib/creator-canvas";
import { cn } from "@/lib/format";

const DEFAULT_TITLE = "Mis 9 Animes Favoritos de la Historia";
const CELLS = 9;

function emptyGrid(): Array<CreatorAnime | null> {
  return Array.from({ length: CELLS }, () => null);
}

export default function Top9Builder() {
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [items, setItems] = useState<Array<CreatorAnime | null>>(emptyGrid);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const filledCount = useMemo(() => items.filter(Boolean).length, [items]);

  const excludeSlugs = useMemo(
    () => items.map((item) => item?.slug).filter((slug): slug is string => Boolean(slug)),
    [items],
  );

  const handleSelect = (picked: PickerAnime) => {
    const item: CreatorAnime = {
      slug: picked.slug,
      title: picked.title,
      cover: picked.cover_image ?? null,
    };
    setItems((prev) => {
      const next = [...prev];
      if (pickerIndex !== null && pickerIndex >= 0 && pickerIndex < CELLS) {
        next[pickerIndex] = item;
      }
      return next;
    });
  };

  const removeAt = (index: number) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
  };

  const render = (format: ExportFormat) => renderTop9({ title, items }, format);

  const fileName = (format: ExportFormat) =>
    `animwhere-top-9-${format === "square" ? "1x1" : "9x16"}.png`;

  const editing = pickerIndex !== null ? items[pickerIndex] : null;

  return (
    <div className="space-y-5">
      {/* Título */}
      <div className="surface rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="top9-title"
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-300"
            >
              Título de tu Top 9
            </label>
            <input
              id="top9-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={70}
              placeholder="Ej: Mis 9 Animes Favoritos de la Historia"
              className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-2.5 font-display text-lg font-extrabold tracking-tight text-white placeholder:text-white/25 transition focus:border-brand-400/60 focus:bg-white/[0.06] focus:outline-none sm:text-xl"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:pt-6">
            <span className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white/60">
              {filledCount}/9 animes
            </span>
            <button
              type="button"
              onClick={() => setItems(emptyGrid())}
              disabled={filledCount === 0}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white/70 transition hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Vaciar
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-white/45">
          Toca una casilla vacía para buscar y elegir un anime. Toca una portada para reemplazarlo
          o la <strong className="font-bold text-white/65">×</strong> para quitarlo.
        </p>
      </div>

      {/* Tablero 3×3 (9 animes) */}
      <section aria-label="Tablero Top 9" className="surface rounded-3xl p-3 sm:p-5">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 pb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">
          <span className="inline-flex items-center gap-1.5">
            <GridIcon className="h-3.5 w-3.5 text-brand-300" />
            Tu Top 9
          </span>
          <span>Cuadrícula 3×3 · Formatos 1:1 y 9:16</span>
        </div>

        <div className="mx-auto grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
          {items.map((item, index) => {
            const position = index + 1;
            if (!item) {
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setPickerIndex(index)}
                  aria-label={`${position} Buscar. Casilla vacía, añadir anime.`}
                  className="group relative flex aspect-[2/3] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/12 bg-ink-950/40 text-white/30 transition hover:border-brand-400/50 hover:bg-brand-500/[0.07] hover:text-brand-200 active:scale-[0.98]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] transition group-hover:border-brand-400/40 group-hover:bg-brand-500/10">
                    <PlusIcon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-2xl font-extrabold text-white/10 transition group-hover:text-white/20">
                    {position}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide">
                    <SearchIcon className="h-3 w-3" />
                    Buscar
                  </span>
                </button>
              );
            }

            return (
              <div
                key={item.slug}
                className="group relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-800"
              >
                <button
                  type="button"
                  onClick={() => setPickerIndex(index)}
                  aria-label={`${position} ${item.title}. Casilla ${position}, toca para reemplazar.`}
                  title={`${item.title} — toca para reemplazar`}
                  className="absolute inset-0 block h-full w-full text-left"
                >
                  <AnimeCover
                    src={item.cover}
                    title={item.title}
                    alt={`Portada de ${item.title}`}
                    className="transition duration-300 group-hover:scale-[1.04]"
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 block bg-gradient-to-t from-ink-950/95 via-ink-950/75 to-transparent px-2 pb-2 pt-7">
                    <span className="line-clamp-2 block font-display text-[11px] font-bold leading-tight text-white sm:text-xs">
                      {item.title}
                    </span>
                  </span>
                  <span className="pointer-events-none absolute left-2 top-2 grid h-6 min-w-6 place-items-center rounded-lg border border-white/15 bg-ink-950/70 px-1 font-display text-[11px] font-extrabold text-white/80 backdrop-blur">
                    {position}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    removeAt(index);
                  }}
                  aria-label={`Quitar ${item.title} de la casilla ${position}`}
                  title="Quitar"
                  className={cn(
                    "absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-ink-950/75 text-white/75 backdrop-blur transition hover:border-red-400/50 hover:text-red-300",
                  )}
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Exportar */}
      <ExportControls
        render={render}
        fileName={fileName}
        shareText={`Mira mi Top 9 de anime: "${title || "Mis 9 Animes Favoritos"}" — creado en Animwhere #anime #top9`}
        disabled={filledCount === 0}
      />

      <AnimeSearchPicker
        open={pickerIndex !== null}
        onClose={() => setPickerIndex(null)}
        onSelect={handleSelect}
        excludeSlugs={excludeSlugs}
        title={
          editing
            ? `Cambiar anime de la casilla ${(pickerIndex ?? 0) + 1}`
            : `Elegir anime para la casilla ${(pickerIndex ?? 0) + 1}`
        }
      />
    </div>
  );
}
