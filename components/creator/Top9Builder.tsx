"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import AnimeCover from "@/components/creator/AnimeCover";
import AnimeSearchPicker, { type PickerAnime } from "@/components/creator/AnimeSearchPicker";
import ExportControls from "@/components/creator/ExportControls";
import RenameTitleDialog from "@/components/creator/RenameTitleDialog";
import { GridIcon, PencilIcon, PlusIcon, SearchIcon, SpinnerIcon, XIcon } from "@/components/icons";
import {
  renderTopN,
  TOP_COUNT_MAX,
  TOP_COUNT_MIN,
  TOP_COUNT_PRESETS,
  topGridColumns,
  type CreatorAnime,
  type ExportFormat,
} from "@/lib/creator-canvas";
import {
  fileToCreatorAnime,
  useFileDrop,
  useFileDropGuard,
} from "@/lib/creator-file-drop";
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
  const [renamingIndex, setRenamingIndex] = useState<number | null>(null);
  const [dropBusy, setDropBusy] = useState(false);
  const [dropMessage, setDropMessage] = useState<{ text: string; error: boolean } | null>(null);
  const dropBusyRef = useRef(false);

  useFileDropGuard();

  const addDroppedFiles = useCallback(
    async (files: File[], targetIndex?: number) => {
      if (dropBusyRef.current) return;
      dropBusyRef.current = true;
      setDropBusy(true);
      setDropMessage(null);

      const created: CreatorAnime[] = [];
      let error: string | null = null;
      for (const file of files) {
        try {
          created.push(await fileToCreatorAnime(file));
        } catch (err) {
          error = err instanceof Error ? err.message : "No se pudo procesar una imagen.";
        }
      }

      if (created.length > 0) {
        const nextItems = [...items];
        const queue = [...created];
        let placed = 0;

        if (
          typeof targetIndex === "number" &&
          targetIndex >= 0 &&
          targetIndex < nextItems.length &&
          queue.length > 0
        ) {
          nextItems[targetIndex] = queue.shift() ?? null;
          placed += 1;
        }

        for (const item of queue) {
          const empty = nextItems.findIndex((slot) => slot === null);
          if (empty === -1) break;
          nextItems[empty] = item;
          placed += 1;
        }

        if (placed > 0) {
          setDraft((prev) => ({ ...prev, items: nextItems.slice(0, prev.count) }));
        }

        if (placed === 0) {
          setDropMessage({
            text: "Tu top ya está completo. Toca una casilla para reemplazar su portada.",
            error: true,
          });
        } else if (error) {
          setDropMessage({
            text: `${placed} ${
              placed === 1 ? "imagen añadida" : "imágenes añadidas"
            }, pero una falló: ${error}`,
            error: true,
          });
        } else {
          setDropMessage({
            text: `${placed} ${
              placed === 1 ? "imagen añadida" : "imágenes añadidas"
            } desde tu dispositivo.`,
            error: false,
          });
        }
      } else if (error) {
        setDropMessage({ text: error, error: true });
      }

      dropBusyRef.current = false;
      setDropBusy(false);
    },
    [items, setDraft],
  );

  const boardDrop = useFileDrop({
    disabled: dropBusy,
    onFiles: (files) => void addDroppedFiles(files),
  });

  const renameAt = (index: number, nextTitle: string) => {
    setDraft((prev) => {
      const target = prev.items[index];
      if (!target) return prev;
      const nextItems = [...prev.items];
      nextItems[index] = { ...target, title: nextTitle };
      return { ...prev, items: nextItems };
    });
  };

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
          Toca una casilla vacía para buscar en el catálogo o subir una imagen propia. También
          puedes arrastrar imágenes desde tu equipo a una casilla. Toca una portada para
          reemplazarla, el lápiz para cambiar el título o la{" "}
          <strong className="font-bold text-white/65">×</strong> para quitarla. Tu ranking se
          guarda automáticamente en este dispositivo.
        </p>
      </div>

      {/* Tablero adaptable */}
      <section
        aria-label={`Tablero Top ${count}`}
        aria-busy={dropBusy}
        className="surface relative rounded-3xl p-3 sm:p-5"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 pb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35">
          <span className="inline-flex items-center gap-1.5">
            <GridIcon className="h-3.5 w-3.5 text-brand-300" />
            Tu Top {count}
          </span>
          <span>
            Cuadrícula {cols}×{rows} · Formatos 1:1 y 9:16
          </span>
        </div>

        <div className={cn("mx-auto grid gap-2 sm:gap-3", gridClass)} {...boardDrop.handlers}>
          {items.map((item, index) => (
            <TopSlot
              key={`slot-${index}`}
              item={item}
              index={index}
              position={index + 1}
              dropBusy={dropBusy}
              onDropFiles={(files, target) => void addDroppedFiles(files, target)}
              onPick={() => setPickerIndex(index)}
              onRemove={() => removeAt(index)}
              onRename={() => setRenamingIndex(index)}
            />
          ))}
        </div>

        {dropMessage && (
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "pt-3 text-center text-xs font-semibold",
              dropMessage.error ? "text-red-300" : "text-brand-200",
            )}
          >
            {dropMessage.text}
          </p>
        )}

        {dropBusy && (
          <div className="absolute inset-0 z-20 grid place-items-center rounded-3xl bg-ink-950/70 backdrop-blur-sm">
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-ink-900 px-4 py-2 text-xs font-bold text-white/80">
              <SpinnerIcon className="h-4 w-4 text-brand-300" />
              Procesando imágenes…
            </span>
          </div>
        )}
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

      <RenameTitleDialog
        open={renamingIndex !== null}
        initialTitle={renamingIndex !== null ? items[renamingIndex]?.title ?? "" : ""}
        onClose={() => setRenamingIndex(null)}
        onSave={(nextTitle) => {
          if (renamingIndex !== null) renameAt(renamingIndex, nextTitle);
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Casilla del tablero
// ---------------------------------------------------------------------------

interface TopSlotProps {
  item: CreatorAnime | null;
  index: number;
  position: number;
  dropBusy: boolean;
  onDropFiles: (files: File[], index: number) => void;
  onPick: () => void;
  onRemove: () => void;
  onRename: () => void;
}

function TopSlot({
  item,
  index,
  position,
  dropBusy,
  onDropFiles,
  onPick,
  onRemove,
  onRename,
}: TopSlotProps) {
  const { isOver, handlers } = useFileDrop({
    disabled: dropBusy,
    onFiles: (files) => onDropFiles(files, index),
  });

  return (
    <div
      className={cn("relative rounded-2xl transition", isOver && "ring-2 ring-brand-400/80")}
      {...handlers}
    >
      {item ? (
        <div className="group relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-800">
          <button
            type="button"
            onClick={onPick}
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
              onRemove();
            }}
            aria-label={`Quitar ${item.title} de la casilla ${position}`}
            title="Quitar"
            className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-ink-950/75 text-white/75 backdrop-blur transition hover:border-red-400/50 hover:text-red-300"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onRename();
            }}
            aria-label={`Cambiar título de ${item.title}`}
            title="Cambiar título"
            className="absolute right-1.5 top-9 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-ink-950/75 text-white/75 backdrop-blur transition hover:border-brand-300/60 hover:text-brand-100"
          >
            <PencilIcon className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onPick}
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
      )}

      {isOver && (
        <span className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-2xl bg-brand-500/20 p-2 text-center text-[11px] font-extrabold uppercase tracking-wide text-brand-100">
          Suelta aquí
        </span>
      )}
    </div>
  );
}
