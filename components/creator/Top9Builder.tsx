"use client";

import { useMemo, useState } from "react";

import AnimeCover from "@/components/creator/AnimeCover";
import AnimeSearchPicker, { type PickerAnime } from "@/components/creator/AnimeSearchPicker";
import ExportControls from "@/components/creator/ExportControls";
import { GridIcon, PlusIcon, SearchIcon, XIcon } from "@/components/icons";
import {
  renderTopN,
  TOP_COUNT_MAX,
  TOP_COUNT_MIN,
  TOP_COUNT_PRESETS,
  topGridColumns,
  type CreatorAnime,
  type ExportFormat,
} from "@/lib/creator-canvas";
import { usePersistentCreatorState } from "@/lib/creator-storage";
import { cn } from "@/lib/format";

const STORAGE_KEY = "top-n-draft-v1";
const DEFAULT_COUNT = 9;

interface TopDraft {
  title: string;
  count: number;
  items: Array<CreatorAnime | null>;
}

function defaultTitleFor(count: number): string {
  return `Mis ${count} Favoritos de la Historia`;
}

function makeItems(count: number): Array<CreatorAnime | null> {
  return Array.from({ length: count }, () => null);
}

function makeDraft(count: number): TopDraft {
  return { title: defaultTitleFor(count), count, items: makeItems(count) };
}

function isCreatorAnime(value: unknown): value is CreatorAnime {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.slug === "string" &&
    typeof item.title === "string" &&
    (item.cover === undefined || item.cover === null || typeof item.cover === "string")
  );
}

function isTopDraft(value: unknown): value is TopDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as Record<string, unknown>;
  if (typeof draft.title !== "string") return false;
  if (
    typeof draft.count !== "number" ||
    !Number.isInteger(draft.count) ||
    draft.count < TOP_COUNT_MIN ||
    draft.count > TOP_COUNT_MAX
  ) {
    return false;
  }
  if (!Array.isArray(draft.items) || draft.items.length !== draft.count) return false;
  return draft.items.every((item) => item === null || isCreatorAnime(item));
}

export default function Top9Builder() {
  const [draft, setDraft] = usePersistentCreatorState<TopDraft>(
    STORAGE_KEY,
    () => makeDraft(DEFAULT_COUNT),
    isTopDraft,
  );
  const { title, count, items } = draft;
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const filledCount = useMemo(() => items.filter(Boolean).length, [items]);
  const cols = topGridColumns(count);
  const rows = Math.ceil(count / cols);

  const excludeSlugs = useMemo(
    () => items.map((item) => item?.slug).filter((slug): slug is string => Boolean(slug)),
    [items],
  );

  const changeTitle = (value: string) => {
    setDraft((prev) => ({ ...prev, title: value }));
  };

  const changeCount = (next: number) => {
    const clamped = Math.max(TOP_COUNT_MIN, Math.min(TOP_COUNT_MAX, next));
    if (clamped === count) return;
    setDraft((prev) => {
      if (clamped === prev.count) return prev;
      const nextItems = Array.from(
        { length: clamped },
        (_, index) => prev.items[index] ?? null,
      );
      const untouchedTitle =
        prev.title.trim() === "" || prev.title === defaultTitleFor(prev.count);
      return {
        title: untouchedTitle ? defaultTitleFor(clamped) : prev.title,
        count: clamped,
        items: nextItems,
      };
    });
    // Si el puesto que se estaba editando desaparece, cerramos el picker.
    if (pickerIndex !== null && pickerIndex >= clamped) setPickerIndex(null);
  };

  const handleSelect = (picked: PickerAnime) => {
    const item: CreatorAnime = {
      slug: picked.slug,
      title: picked.title,
      cover: picked.cover_image ?? null,
    };
    setDraft((prev) => {
      const next = [...prev.items];
      if (pickerIndex !== null && pickerIndex >= 0 && pickerIndex < prev.count) {
        next[pickerIndex] = item;
      }
      return { ...prev, items: next };
    });
  };

  const removeAt = (index: number) => {
    setDraft((prev) => {
      const next = [...prev.items];
      next[index] = null;
      return { ...prev, items: next };
    });
  };

  const clearAll = () => {
    setDraft((prev) => ({ ...prev, items: makeItems(prev.count) }));
  };

  const render = (format: ExportFormat) => renderTopN({ title, items }, format);

  const fileName = (format: ExportFormat) =>
    `animwhere-top-${count}-${format === "square" ? "1x1" : "9x16"}.png`;

  const editing = pickerIndex !== null ? items[pickerIndex] : null;

  const gridClass =
    cols === 1
      ? "max-w-[200px] grid-cols-1"
      : cols === 2
        ? "max-w-md grid-cols-2"
        : cols === 3
          ? "max-w-2xl grid-cols-3"
          : cols === 4
            ? "max-w-3xl grid-cols-3 sm:grid-cols-4"
            : "max-w-3xl grid-cols-3 sm:grid-cols-5";

  return (
    <div className="space-y-5">
      {/* Título y cantidad */}
      <div className="surface rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="top9-title"
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-300"
            >
              Título de tu Top {count}
            </label>
            <input
              id="top9-title"
              type="text"
              value={title}
              onChange={(event) => changeTitle(event.target.value)}
              maxLength={70}
              placeholder={`Ej: ${defaultTitleFor(DEFAULT_COUNT)}`}
              className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-2.5 font-display text-lg font-extrabold tracking-tight text-white placeholder:text-white/25 transition focus:border-brand-400/60 focus:bg-white/[0.06] focus:outline-none sm:text-xl"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:pt-6">
            <span className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white/60">
              {filledCount}/{count} puestos
            </span>
            <button
              type="button"
              onClick={clearAll}
              disabled={filledCount === 0}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white/70 transition hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Vaciar
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-300">
            Puestos
          </span>
          <div className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04]">
            <button
              type="button"
              onClick={() => changeCount(count - 1)}
              disabled={count <= TOP_COUNT_MIN}
              aria-label="Quitar un puesto"
              className="grid h-9 w-9 place-items-center rounded-l-xl text-base font-bold text-white/70 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              −
            </button>
            <span
              aria-live="polite"
              aria-label={`${count} puestos`}
              className="min-w-9 text-center font-display text-sm font-extrabold text-white"
            >
              {count}
            </span>
            <button
              type="button"
              onClick={() => changeCount(count + 1)}
              disabled={count >= TOP_COUNT_MAX}
              aria-label="Añadir un puesto"
              className="grid h-9 w-9 place-items-center rounded-r-xl text-base font-bold text-white/70 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              +
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {TOP_COUNT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => changeCount(preset)}
                aria-pressed={count === preset}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-bold transition",
                  count === preset
                    ? "border-brand-400/50 bg-brand-500/15 text-brand-100"
                    : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/20 hover:text-white",
                )}
              >
                Top {preset}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-white/45">
          Toca una casilla vacía para buscar en el catálogo o subir una imagen propia. Toca una
          portada para reemplazarla o la <strong className="font-bold text-white/65">×</strong>{" "}
          para quitarla. Puedes usar animes, películas, series, juegos o lo que quieras; tu
          ranking se guarda automáticamente en este dispositivo.
        </p>
      </div>

      {/* Tablero adaptable */}
      <section aria-label={`Tablero Top ${count}`} className="surface rounded-3xl p-3 sm:p-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 pb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">
          <span className="inline-flex items-center gap-1.5">
            <GridIcon className="h-3.5 w-3.5 text-brand-300" />
            Tu Top {count}
          </span>
          <span>
            Cuadrícula {cols}×{rows} · Formatos 1:1 y 9:16
          </span>
        </div>

        <div className={cn("mx-auto grid gap-2 sm:gap-3", gridClass)}>
          {items.map((item, index) => {
            const position = index + 1;
            if (!item) {
              return (
                <button
                  key={`empty-${index}`}
                  type="button"
                  onClick={() => setPickerIndex(index)}
                  aria-label={`${position} Buscar. Casilla vacía, añadir título.`}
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
                    Elegir
                  </span>
                </button>
              );
            }

            return (
              <div
                key={`${index}-${item.slug}`}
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
                  className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-ink-950/75 text-white/75 backdrop-blur transition hover:border-red-400/50 hover:text-red-300"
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
        shareText={`Mira mi Top ${count}: "${title || defaultTitleFor(count)}" — creado en Animwhere #top${count} #anime`}
        disabled={filledCount === 0}
      />

      <AnimeSearchPicker
        open={pickerIndex !== null}
        onClose={() => setPickerIndex(null)}
        onSelect={handleSelect}
        excludeSlugs={excludeSlugs}
        title={
          editing
            ? `Cambiar el puesto ${(pickerIndex ?? 0) + 1}`
            : `Elegir para el puesto ${(pickerIndex ?? 0) + 1}`
        }
      />
    </div>
  );
}
