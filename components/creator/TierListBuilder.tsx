"use client";

import {
  DndContext,
  DragOverlay,
  MouseSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useCallback, useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import {
  ChevronDownIcon,
  LayersIcon,
  PlusIcon,
  SearchIcon,
  SpinnerIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons";
import AnimeCover from "@/components/creator/AnimeCover";
import AnimeSearchPicker, { type PickerAnime } from "@/components/creator/AnimeSearchPicker";
import ExportControls from "@/components/creator/ExportControls";
import {
  SEASON_OPTIONS,
  usePresetBank,
  type PresetTab,
} from "@/components/creator/usePresetBank";
import {
  readableTextColor,
  renderTierList,
  type CreatorAnime,
  type ExportFormat,
  type TierRow,
} from "@/lib/creator-canvas";
import { usePersistentCreatorState } from "@/lib/creator-storage";
import { cn } from "@/lib/format";
import type { AnimePreset } from "@/lib/types";

interface Row extends TierRow {
  id: string;
}

type Selection =
  | { source: "bank"; slug: string }
  | { source: "row"; rowId: string; slug: string }
  | null;

type PickerTarget = { type: "bank" } | { type: "row"; rowId: string } | null;

type DragItemData =
  | { kind: "item"; from: "bank"; slug: string }
  | { kind: "item"; from: "row"; rowId: string; slug: string };

type DropData =
  | { kind: "row"; rowId: string }
  | { kind: "tile"; rowId: string; slug: string }
  | { kind: "bank" };

const DEFAULT_TITLE = "Mi Tier List";
const STORAGE_KEY = "tier-list-draft-v1";

const ROW_PALETTE = [
  "#ff6b6b",
  "#ffa94d",
  "#ffd43b",
  "#69db7c",
  "#38d9a9",
  "#4dabf7",
  "#748ffc",
  "#b197fc",
  "#f783ac",
  "#e9ecef",
];

function makeDefaultRows(): Row[] {
  return [
    { id: "s", label: "S", name: "Obra Maestra", color: "#ff6b6b", items: [] },
    { id: "a", label: "A", name: "Muy Bueno", color: "#ffa94d", items: [] },
    { id: "b", label: "B", name: "Entretenido", color: "#ffd43b", items: [] },
    { id: "c", label: "C", name: "Regular", color: "#69db7c", items: [] },
    { id: "d", label: "D", name: "Drop (Abandonado)", color: "#748ffc", items: [] },
  ];
}

interface TierDraft {
  title: string;
  rows: Row[];
  customItems: CreatorAnime[];
}

function makeDraft(): TierDraft {
  return { title: DEFAULT_TITLE, rows: makeDefaultRows(), customItems: [] };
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

function isTierRow(value: unknown): value is Row {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.label === "string" &&
    typeof row.name === "string" &&
    typeof row.color === "string" &&
    Array.isArray(row.items) &&
    row.items.every(isCreatorAnime)
  );
}

function isTierDraft(value: unknown): value is TierDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as Record<string, unknown>;
  return (
    typeof draft.title === "string" &&
    Array.isArray(draft.rows) &&
    draft.rows.every(isTierRow) &&
    Array.isArray(draft.customItems) &&
    draft.customItems.every(isCreatorAnime)
  );
}

const TABS: Array<{ id: PresetTab; label: string }> = [
  { id: "popular", label: "Populares" },
  { id: "releasing", label: "En emisión" },
  { id: "season", label: "Por temporada" },
];

function toCreatorAnime(preset: AnimePreset): CreatorAnime {
  return { slug: preset.slug, title: preset.title, cover: preset.cover_image ?? null };
}

function normalizeHex(hex: string): string {
  return /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#748ffc";
}

// ---------------------------------------------------------------------------
// Piezas arrastrables
// ---------------------------------------------------------------------------

function BankItem({
  anime,
  selected,
  onSelect,
  onRemove,
}: {
  anime: CreatorAnime;
  selected: boolean;
  onSelect: () => void;
  onRemove?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `bank:${anime.slug}`,
    data: { kind: "item", from: "bank", slug: anime.slug } satisfies DragItemData,
  });

  return (
    <div className="relative min-w-0">
      <button
        ref={setNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        aria-pressed={selected}
        aria-label={`${anime.title}. Selecciona y luego toca una fila, o arrástralo.`}
        title={anime.title}
        style={{
          transform: CSS.Translate.toString(transform),
          opacity: isDragging ? 0.35 : undefined,
          touchAction: "manipulation",
        }}
        className={cn(
          "group block w-full min-w-0 rounded-xl p-1 text-left transition",
          selected
            ? "bg-brand-500/20 ring-2 ring-brand-400"
            : "hover:bg-white/[0.06] focus-visible:bg-white/[0.06]",
        )}
      >
        <span className="relative block aspect-[2/3] w-full overflow-hidden rounded-lg border border-white/10 bg-ink-800">
          <AnimeCover src={anime.cover} title={anime.title} alt={`Portada de ${anime.title}`} />
        </span>
        <span className="mt-1 block truncate text-[10px] font-semibold leading-tight text-white/70 group-hover:text-white">
          {anime.title}
        </span>
      </button>
      {onRemove && !isDragging && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          aria-label={`Quitar ${anime.title} de mis imágenes`}
          title="Quitar de mis imágenes"
          className="absolute right-0 top-0 z-10 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-ink-900/95 text-white/75 shadow-card transition hover:border-red-400/60 hover:bg-red-500/20 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60"
        >
          <XIcon className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

function PlacedTile({
  anime,
  rowId,
  selected,
  onSelect,
  onRemove,
}: {
  anime: CreatorAnime;
  rowId: string;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  const drag = useDraggable({
    id: `tile:${rowId}:${anime.slug}`,
    data: { kind: "item", from: "row", rowId, slug: anime.slug } satisfies DragItemData,
  });
  const drop = useDroppable({
    id: `slot:${rowId}:${anime.slug}`,
    data: { kind: "tile", rowId, slug: anime.slug } satisfies DropData,
  });

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      drag.setNodeRef(node);
      drop.setNodeRef(node);
    },
    [drag.setNodeRef, drop.setNodeRef], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <div
      ref={setRefs}
      className="relative"
      style={{
        transform: CSS.Translate.toString(drag.transform),
        opacity: drag.isDragging ? 0.35 : undefined,
        zIndex: drag.isDragging ? 30 : undefined,
        touchAction: "manipulation",
      }}
    >
      <button
        type="button"
        {...drag.attributes}
        {...drag.listeners}
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        aria-pressed={selected}
        aria-label={`${anime.title}. Toca para seleccionar y luego elige una fila.`}
        title={anime.title}
        className={cn(
          "relative block aspect-[2/3] w-14 overflow-hidden rounded-xl border bg-ink-800 text-left transition sm:w-16",
          selected
            ? "border-brand-400 ring-2 ring-brand-400/70"
            : "border-white/10 hover:border-white/30",
        )}
      >
        <AnimeCover src={anime.cover} title={anime.title} alt={`Portada de ${anime.title}`} />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 block truncate bg-gradient-to-t from-ink-950/95 via-ink-950/70 to-transparent px-1 pb-1 pt-3 text-[9px] font-semibold leading-tight text-white/90">
          {anime.title}
        </span>
      </button>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onRemove();
        }}
        aria-label={`Quitar ${anime.title} de la fila`}
        title="Quitar de la fila"
        className="absolute -right-1.5 -top-1.5 z-10 grid h-5 w-5 place-items-center rounded-full border border-white/20 bg-ink-900 text-white/70 shadow-card transition hover:border-red-400/50 hover:text-red-300"
      >
        <XIcon className="h-3 w-3" />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

interface TierListBuilderProps {
  initialPresets: AnimePreset[];
}

export default function TierListBuilder({ initialPresets }: TierListBuilderProps) {
  const [draft, setDraft] = usePersistentCreatorState<TierDraft>(
    STORAGE_KEY,
    makeDraft,
    isTierDraft,
  );
  const { title, rows, customItems } = draft;

  const setTitle: Dispatch<SetStateAction<string>> = useCallback(
    (update) => {
      setDraft((prev) => {
        const next = typeof update === "function" ? update(prev.title) : update;
        return next === prev.title ? prev : { ...prev, title: next };
      });
    },
    [setDraft],
  );
  const setRows: Dispatch<SetStateAction<Row[]>> = useCallback(
    (update) => {
      setDraft((prev) => {
        const next = typeof update === "function" ? update(prev.rows) : update;
        return next === prev.rows ? prev : { ...prev, rows: next };
      });
    },
    [setDraft],
  );
  const setCustomItems: Dispatch<SetStateAction<CreatorAnime[]>> = useCallback(
    (update) => {
      setDraft((prev) => {
        const next = typeof update === "function" ? update(prev.customItems) : update;
        return next === prev.customItems ? prev : { ...prev, customItems: next };
      });
    },
    [setDraft],
  );

  const [selection, setSelection] = useState<Selection>(null);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const [activeDrag, setActiveDrag] = useState<CreatorAnime | null>(null);
  const draggingRef = useRef(false);

  const bank = usePresetBank(initialPresets);
  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(
    () => [currentYear - 1, currentYear, currentYear + 1],
    [currentYear],
  );

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
  );

  const presetsAsAnime = useMemo(() => bank.presets.map(toCreatorAnime), [bank.presets]);

  const placedSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const row of rows) for (const item of row.items) set.add(item.slug);
    return set;
  }, [rows]);

  const bankList = useMemo(() => {
    const seen = new Set<string>();
    const out: CreatorAnime[] = [];
    for (const item of [...customItems, ...presetsAsAnime]) {
      if (placedSlugs.has(item.slug) || seen.has(item.slug)) continue;
      seen.add(item.slug);
      out.push(item);
    }
    return out;
  }, [customItems, presetsAsAnime, placedSlugs]);

  const findAnime = useCallback(
    (slug: string): CreatorAnime | null => {
      for (const row of rows) {
        const found = row.items.find((item) => item.slug === slug);
        if (found) return found;
      }
      const custom = customItems.find((item) => item.slug === slug);
      if (custom) return custom;
      return presetsAsAnime.find((item) => item.slug === slug) ?? null;
    },
    [customItems, presetsAsAnime, rows],
  );

  const customSlugs = useMemo(() => new Set(customItems.map((item) => item.slug)), [customItems]);

  const removeCustomItem = useCallback(
    (slug: string) => {
      setCustomItems((prev) => prev.filter((item) => item.slug !== slug));
      setRows((prev) =>
        prev.map((row) => ({
          ...row,
          items: row.items.filter((item) => item.slug !== slug),
        })),
      );
      setSelection((prev) => (prev && prev.slug === slug ? null : prev));
    },
    [setCustomItems, setRows],
  );

  const clearCustomItems = () => {
    if (customItems.length === 0) return;
    setCustomItems([]);
    setRows((prev) =>
      prev.map((row) => ({
        ...row,
        items: row.items.filter((item) => !customSlugs.has(item.slug)),
      })),
    );
    setSelection((prev) => (prev && customSlugs.has(prev.slug) ? null : prev));
  };

  const placeItem = useCallback(
    (anime: CreatorAnime, targetRowId: string, beforeSlug?: string) => {
      setRows((prev) => {
        const cleaned = prev.map((row) => ({
          ...row,
          items: row.items.filter((item) => item.slug !== anime.slug),
        }));
        return cleaned.map((row) => {
          if (row.id !== targetRowId) return row;
          const beforeIndex = beforeSlug
            ? row.items.findIndex((item) => item.slug === beforeSlug)
            : -1;
          const insertAt = beforeIndex >= 0 ? beforeIndex : row.items.length;
          return {
            ...row,
            items: [...row.items.slice(0, insertAt), anime, ...row.items.slice(insertAt)],
          };
        });
      });
    },
    [],
  );

  const removeFromRow = useCallback((rowId: string, slug: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? { ...row, items: row.items.filter((item) => item.slug !== slug) }
          : row,
      ),
    );
    setSelection((prev) =>
      prev && prev.source === "row" && prev.rowId === rowId && prev.slug === slug ? null : prev,
    );
  }, []);

  const selectedAnime: CreatorAnime | null = useMemo(() => {
    if (!selection) return null;
    if (selection.source === "bank") {
      return bankList.find((item) => item.slug === selection.slug) ?? null;
    }
    const row = rows.find((r) => r.id === selection.rowId);
    return row?.items.find((item) => item.slug === selection.slug) ?? null;
  }, [bankList, rows, selection]);

  const toggleSelect = (next: NonNullable<Selection>) => {
    setSelection((prev) => {
      if (!prev) return next;
      if (prev.source === next.source && prev.slug === next.slug) {
        if (prev.source === "bank" || next.source === "bank") return null;
        return prev.rowId === next.rowId ? null : next;
      }
      return next;
    });
  };

  const placeSelectedInRow = useCallback(
    (rowId: string) => {
      if (draggingRef.current) return;
      if (!selection || !selectedAnime) return;
      if (selection.source === "row" && selection.rowId === rowId) {
        setSelection(null);
        return;
      }
      placeItem(selectedAnime, rowId);
      setSelection(null);
    },
    [placeItem, selectedAnime, selection],
  );

  // ----- Edición de filas ---------------------------------------------------
  const updateRow = (rowId: string, patch: Partial<Pick<Row, "label" | "name" | "color">>) => {
    setRows((prev) => prev.map((row) => (row.id === rowId ? { ...row, ...patch } : row)));
  };

  const removeRow = (rowId: string) => {
    setRows((prev) => prev.filter((row) => row.id !== rowId));
    setSelection((prev) => (prev?.source === "row" && prev.rowId === rowId ? null : prev));
  };

  const addRow = () => {
    setRows((prev) => {
      const usedColors = new Set(prev.map((row) => row.color.toLowerCase()));
      const color =
        ROW_PALETTE.find((c) => !usedColors.has(c)) ?? ROW_PALETTE[prev.length % ROW_PALETTE.length];
      const usedLabels = new Set(prev.map((row) => row.label.trim().toUpperCase()));
      const label =
        ["F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "T", "U", "V", "W", "X", "Y", "Z"].find(
          (letter) => !usedLabels.has(letter),
        ) ?? "★";
      const id = `row-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      return [...prev, { id, label, name: "Nueva categoría", color, items: [] }];
    });
  };

  const clearItems = () => {
    setRows((prev) => prev.map((row) => ({ ...row, items: [] })));
    setSelection(null);
  };

  const resetAll = () => {
    setRows(makeDefaultRows());
    setTitle(DEFAULT_TITLE);
    setCustomItems([]);
    setSelection(null);
  };

  // ----- Drag & drop --------------------------------------------------------
  const resolveDragAnime = (data: DragItemData | undefined): CreatorAnime | null => {
    if (!data) return null;
    if (data.from === "bank") return findAnime(data.slug);
    const row = rows.find((r) => r.id === data.rowId);
    return row?.items.find((item) => item.slug === data.slug) ?? null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    draggingRef.current = true;
    const data = event.active.data.current as DragItemData | undefined;
    setActiveDrag(resolveDragAnime(data));
    setSelection(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    window.setTimeout(() => {
      draggingRef.current = false;
    }, 0);
    setActiveDrag(null);

    const activeData = event.active.data.current as DragItemData | undefined;
    const overData = event.over?.data.current as DropData | undefined;
    if (!activeData || !overData) return;

    const anime = resolveDragAnime(activeData);
    if (!anime) return;

    if (overData.kind === "row") {
      placeItem(anime, overData.rowId);
    } else if (overData.kind === "tile") {
      placeItem(anime, overData.rowId, overData.slug);
    } else if (overData.kind === "bank") {
      if (activeData.from === "row") {
        removeFromRow(activeData.rowId, activeData.slug);
      }
    }
  };

  const handleDragCancel = () => {
    window.setTimeout(() => {
      draggingRef.current = false;
    }, 0);
    setActiveDrag(null);
  };

  // ----- Picker -------------------------------------------------------------
  const handlePickerSelect = (picked: PickerAnime) => {
    const item: CreatorAnime = {
      slug: picked.slug,
      title: picked.title,
      cover: picked.cover_image ?? null,
    };
    // Todo lo elegido en el picker queda en el banco local (incluidos los
    // títulos personalizados), para reutilizarlo aunque se coloque en una fila.
    setCustomItems((prev) =>
      prev.some((i) => i.slug === item.slug) ? prev : [item, ...prev],
    );
    const target = pickerTarget;
    if (target?.type === "row") {
      placeItem(item, target.rowId);
      return;
    }
    setSelection({ source: "bank", slug: item.slug });
  };

  const pickerExclude = useMemo(() => Array.from(placedSlugs), [placedSlugs]);

  // ----- Export -------------------------------------------------------------
  const render = (format: ExportFormat) =>
    renderTierList({ title, rows }, format);

  const fileName = (format: ExportFormat) =>
    `animwhere-tierlist-${format === "square" ? "1x1" : "9x16"}.png`;

  const presetTargetTitle =
    pickerTarget?.type === "row"
      ? `Añadir a «${rows.find((r) => r.id === pickerTarget.rowId)?.label || "fila"}»`
      : "Buscar o agregar un título";

  return (
    <div className="space-y-5">
      <DndContext
        id="tierlist-builder"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        {/* Título */}
        <div className="surface rounded-3xl p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="tierlist-title"
                className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-300"
              >
                Título de tu tier list
              </label>
              <input
                id="tierlist-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={70}
                placeholder="Ej: Mi Tier List de Anime, Películas o Videojuegos 2026"
                className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-2.5 font-display text-lg font-extrabold tracking-tight text-white placeholder:text-white/25 transition focus:border-brand-400/60 focus:bg-white/[0.06] focus:outline-none sm:text-xl"
              />
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:pt-6">
              <button
                type="button"
                onClick={clearItems}
                disabled={placedSlugs.size === 0}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white/70 transition hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Vaciar filas
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white/70 transition hover:border-white/25 hover:text-white"
              >
                Reiniciar
              </button>
            </div>
          </div>
        </div>

        {/* Aviso de selección */}
        <div
          aria-live="polite"
          className={cn(
            "flex min-h-[44px] flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-sm transition",
            selectedAnime
              ? "border-brand-400/40 bg-brand-500/10 text-brand-100"
              : "border-white/[0.06] bg-white/[0.02] text-white/45",
          )}
        >
          {selectedAnime ? (
            <>
              <span className="min-w-0">
                Seleccionaste{" "}
                <strong className="font-bold text-white">{selectedAnime.title}</strong>. Toca una
                fila para colocarlo o arrástralo.
              </span>
              <button
                type="button"
                onClick={() => setSelection(null)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs font-bold text-white/80 transition hover:bg-white/[0.1]"
              >
                <XIcon className="h-3.5 w-3.5" />
                Cancelar
              </button>
            </>
          ) : (
            <span>
              Toca un título y luego una fila para colocarlo. En escritorio también puedes
              arrastrarlo. Puedes usar anime, películas, juegos o lo que quieras.
            </span>
          )}
        </div>

        {/* Filas */}
        <div className="space-y-2.5">
          {rows.map((row) => (
            <TierRowView
              key={row.id}
              row={row}
              selection={selection}
              selectedAnime={selectedAnime}
              onUpdate={(patch) => updateRow(row.id, patch)}
              onRemoveRow={() => removeRow(row.id)}
              onOpenPicker={() => setPickerTarget({ type: "row", rowId: row.id })}
              onPlaceSelected={() => placeSelectedInRow(row.id)}
              onSelectTile={(slug) => toggleSelect({ source: "row", rowId: row.id, slug })}
              onRemoveTile={(slug) => removeFromRow(row.id, slug)}
            />
          ))}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-white/15 bg-white/[0.025] px-4 py-2.5 text-sm font-bold text-white/70 transition hover:border-brand-400/40 hover:bg-white/[0.05] hover:text-white"
            >
              <PlusIcon className="h-4 w-4" />
              Añadir fila
            </button>
            {rows.length === 0 && (
              <span className="text-xs text-white/40">
                Sin filas: añade una para empezar a clasificar.
              </span>
            )}
          </div>
        </div>

        {/* Banco de títulos */}
        <section aria-label="Banco de títulos" className="surface rounded-3xl p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-grape-400/25 bg-grape-500/10 text-grape-300">
                  <LayersIcon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Banco de títulos
                  </h2>
                  <p className="text-xs text-white/45">
                    Elige de los presets de anime, busca en el catálogo o sube tu propia imagen.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPickerTarget({ type: "bank" })}
                className="inline-flex items-center gap-2 rounded-xl border border-brand-400/30 bg-brand-500/10 px-3.5 py-2 text-xs font-bold text-brand-100 transition hover:border-brand-300/60 hover:bg-brand-500/20"
              >
                <SearchIcon className="h-3.5 w-3.5" />
                Buscar o agregar
              </button>
              {customItems.length > 0 && (
                <button
                  type="button"
                  onClick={clearCustomItems}
                  title="Elimina las imágenes propias de tu dispositivo, estén en el banco o colocadas en una fila"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-white/70 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-200"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  Vaciar imágenes ({customItems.length})
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Origen de los animes"
              className="flex flex-wrap gap-1 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-1"
            >
              {TABS.map((tab) => {
                const active = bank.tab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => bank.setTab(tab.id)}
                    className={cn(
                      "rounded-xl px-3 py-1.5 text-xs font-bold transition",
                      active
                        ? "bg-white/[0.1] text-white shadow-card"
                        : "text-white/50 hover:bg-white/[0.05] hover:text-white/80",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {bank.tab === "season" && (
              <div className="flex items-center gap-1.5">
                <label className="sr-only" htmlFor="tierlist-season-year">
                  Año de la temporada
                </label>
                <div className="relative">
                  <select
                    id="tierlist-season-year"
                    value={bank.year}
                    onChange={(event) => bank.setYear(Number(event.target.value))}
                    className="appearance-none rounded-xl border border-white/10 bg-white/[0.05] py-1.5 pl-3 pr-8 text-xs font-bold text-white/80 focus:border-brand-400/50 focus:outline-none"
                  >
                    {yearOptions.map((y) => (
                      <option key={y} value={y} className="bg-ink-900">
                        {y}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                </div>
                <label className="sr-only" htmlFor="tierlist-season">
                  Temporada
                </label>
                <div className="relative">
                  <select
                    id="tierlist-season"
                    value={bank.season}
                    onChange={(event) => bank.setSeason(event.target.value)}
                    className="appearance-none rounded-xl border border-white/10 bg-white/[0.05] py-1.5 pl-3 pr-8 text-xs font-bold text-white/80 focus:border-brand-400/50 focus:outline-none"
                  >
                    {SEASON_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value} className="bg-ink-900">
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                </div>
              </div>
            )}
          </div>

          <BankDropZone
            bank={bank}
            items={bankList}
            selection={selection}
            customSlugs={customSlugs}
            onRemoveCustom={removeCustomItem}
            onSelectBankItem={(slug) => toggleSelect({ source: "bank", slug })}
            onReturnSelected={() => {
              if (selection?.source === "row") {
                removeFromRow(selection.rowId, selection.slug);
              }
            }}
          />
        </section>

        <DragOverlay dropAnimation={null}>
          {activeDrag ? (
            <div className="flex w-20 rotate-2 flex-col items-center gap-1 rounded-xl border border-brand-400/60 bg-ink-900/95 p-1.5 shadow-2xl">
              <span className="block aspect-[2/3] w-full overflow-hidden rounded-lg bg-ink-800">
                <AnimeCover src={activeDrag.cover} title={activeDrag.title} />
              </span>
              <span className="w-full truncate text-center text-[10px] font-semibold text-white/85">
                {activeDrag.title}
              </span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Exportar (fuera de cualquier zona con anuncios) */}
      <ExportControls
        render={render}
        fileName={fileName}
        shareText={`Mira mi tier list: "${title || DEFAULT_TITLE}" — creada en Animwhere`}
        disabled={rows.every((row) => row.items.length === 0)}
      />

      <AnimeSearchPicker
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={handlePickerSelect}
        excludeSlugs={pickerExclude}
        title={presetTargetTitle}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fila
// ---------------------------------------------------------------------------

function TierRowView({
  row,
  selection,
  selectedAnime,
  onUpdate,
  onRemoveRow,
  onOpenPicker,
  onPlaceSelected,
  onSelectTile,
  onRemoveTile,
}: {
  row: Row;
  selection: Selection;
  selectedAnime: CreatorAnime | null;
  onUpdate: (patch: Partial<Pick<Row, "label" | "name" | "color">>) => void;
  onRemoveRow: () => void;
  onOpenPicker: () => void;
  onPlaceSelected: () => void;
  onSelectTile: (slug: string) => void;
  onRemoveTile: (slug: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `drop:${row.id}`,
    data: { kind: "row", rowId: row.id } satisfies DropData,
  });

  const showDropHint =
    selectedAnime !== null && !(selection?.source === "row" && selection.rowId === row.id);

  return (
    <div
      className={cn(
        "surface rounded-2xl p-2.5 transition sm:p-3",
        isOver && "border-brand-400/60 ring-1 ring-brand-400/40",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`row-color-${row.id}`}>
          Color de la fila {row.label}
        </label>
        <input
          id={`row-color-${row.id}`}
          type="color"
          value={normalizeHex(row.color)}
          onChange={(event) => onUpdate({ color: event.target.value })}
          title="Color de la fila"
          className="h-9 w-9 shrink-0 cursor-pointer rounded-xl border border-white/15 bg-transparent p-0.5"
        />
        <label className="sr-only" htmlFor={`row-label-${row.id}`}>
          Etiqueta corta
        </label>
        <input
          id={`row-label-${row.id}`}
          type="text"
          value={row.label}
          onChange={(event) => onUpdate({ label: event.target.value.slice(0, 3) })}
          maxLength={3}
          placeholder="S"
          title="Etiqueta corta (máx. 3 caracteres)"
          style={{ backgroundColor: normalizeHex(row.color), color: readableTextColor(row.color) }}
          className="h-9 w-14 shrink-0 rounded-xl px-1 text-center font-display text-base font-extrabold uppercase outline-none transition focus:ring-2 focus:ring-white/50"
        />
        <label className="sr-only" htmlFor={`row-name-${row.id}`}>
          Nombre de la fila
        </label>
        <input
          id={`row-name-${row.id}`}
          type="text"
          value={row.name}
          onChange={(event) => onUpdate({ name: event.target.value.slice(0, 28) })}
          maxLength={28}
          placeholder="Nombre de la categoría"
          className="h-9 min-w-0 flex-1 basis-36 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 text-sm font-semibold text-white placeholder:text-white/30 transition focus:border-brand-400/50 focus:bg-white/[0.06] focus:outline-none"
        />

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenPicker}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-bold text-white/75 transition hover:border-brand-400/40 hover:bg-white/[0.08] hover:text-white"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Anime
          </button>
          <button
            type="button"
            onClick={onRemoveRow}
            aria-label={`Eliminar fila ${row.label || row.name}`}
            title="Eliminar fila"
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white/50 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        onClick={onPlaceSelected}
        className={cn(
          "mt-2.5 flex min-h-[84px] flex-wrap content-start items-start gap-2 rounded-xl border border-dashed p-2 transition",
          isOver
            ? "border-brand-400/60 bg-brand-500/[0.07]"
            : showDropHint
              ? "cursor-pointer border-brand-400/35 bg-brand-500/[0.04] hover:border-brand-300/60 hover:bg-brand-500/[0.08]"
              : "border-white/[0.08] bg-ink-950/30",
        )}
      >
        {showDropHint && selectedAnime && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onPlaceSelected();
            }}
            className="inline-flex min-h-[84px] w-14 flex-col items-center justify-center gap-1 rounded-xl border border-brand-400/40 bg-brand-500/10 px-1 text-center text-[10px] font-bold leading-tight text-brand-100 transition hover:bg-brand-500/20 sm:w-16"
          >
            <PlusIcon className="h-4 w-4" />
            Colocar aquí
          </button>
        )}

        {row.items.map((item) => (
          <PlacedTile
            key={item.slug}
            anime={item}
            rowId={row.id}
            selected={
              selection?.source === "row" && selection.rowId === row.id && selection.slug === item.slug
            }
            onSelect={() => onSelectTile(item.slug)}
            onRemove={() => onRemoveTile(item.slug)}
          />
        ))}

        {row.items.length === 0 && !showDropHint && (
          <span className="flex min-h-[68px] flex-1 items-center justify-center px-2 text-center text-[11px] font-medium text-white/30">
            Arrastra animes aquí o toca esta fila después de seleccionar uno
          </span>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Zona del banco
// ---------------------------------------------------------------------------

function BankDropZone({
  bank,
  items,
  selection,
  customSlugs,
  onRemoveCustom,
  onSelectBankItem,
  onReturnSelected,
}: {
  bank: ReturnType<typeof usePresetBank>;
  items: CreatorAnime[];
  selection: Selection;
  customSlugs: Set<string>;
  onRemoveCustom: (slug: string) => void;
  onSelectBankItem: (slug: string) => void;
  onReturnSelected: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: "drop:bank",
    data: { kind: "bank" } satisfies DropData,
  });

  const canReturn = selection?.source === "row";

  return (
    <div
      ref={setNodeRef}
      onClick={canReturn ? onReturnSelected : undefined}
      className={cn(
        "mt-3 rounded-2xl border p-2 transition sm:p-3",
        isOver
          ? "border-brand-400/60 bg-brand-500/[0.07]"
          : "border-white/[0.06] bg-ink-950/30",
        canReturn && "cursor-pointer border-brand-400/25",
      )}
    >
      {canReturn && (
        <p className="mb-2 rounded-lg border border-brand-400/25 bg-brand-500/10 px-3 py-1.5 text-center text-[11px] font-semibold text-brand-100">
          Toca aquí para devolver el anime seleccionado al banco
        </p>
      )}
      {bank.error ? (
        <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
          <p className="text-sm text-white/60">{bank.error}</p>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              bank.retry();
            }}
            className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/[0.1]"
          >
            Reintentar
          </button>
        </div>
      ) : bank.loading ? (
        <>
          <p className="flex items-center justify-center gap-2 py-2 text-xs font-semibold text-white/40">
            <SpinnerIcon className="h-3.5 w-3.5" />
            Cargando animes…
          </p>
          <div className="mt-2 grid max-h-[360px] grid-cols-4 gap-2 overflow-hidden sm:grid-cols-6 lg:grid-cols-8">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <div className="skeleton aspect-[2/3] w-full rounded-lg" />
                <div className="skeleton h-2.5 w-4/5 rounded" />
              </div>
            ))}
          </div>
        </>
      ) : items.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-white/45">
          {bank.tab === "season"
            ? "No hay animes para esa temporada todavía. Prueba con otro año o temporada."
            : "No hay títulos disponibles en esta lista. Usa «Buscar o agregar» para añadir del catálogo o con tu propia imagen."}
        </p>
      ) : (
        <div className="grid max-h-[380px] grid-cols-4 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-6 sm:gap-2 lg:grid-cols-8">
          {items.map((item) => (
            <BankItem
              key={item.slug}
              anime={item}
              selected={selection?.source === "bank" && selection.slug === item.slug}
              onSelect={() => onSelectBankItem(item.slug)}
              onRemove={customSlugs.has(item.slug) ? () => onRemoveCustom(item.slug) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
