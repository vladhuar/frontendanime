"use client";

import { useEffect, useState } from "react";

import { DownloadIcon, ImageIcon, ShareIcon, SpinnerIcon } from "@/components/icons";
import { downloadBlob, shareBlob, type ExportFormat } from "@/lib/creator-canvas";
import { cn } from "@/lib/format";

const FORMATS: Array<{ id: ExportFormat; label: string; hint: string }> = [
  { id: "square", label: "1:1", hint: "Cuadrado · 1080×1080" },
  { id: "story", label: "9:16", hint: "Vertical · 1080×1920" },
];

interface ExportControlsProps {
  /** Genera el PNG en canvas nativo para el formato elegido. */
  render: (format: ExportFormat) => Promise<Blob>;
  fileName: (format: ExportFormat) => string;
  shareText: string;
  disabled?: boolean;
}

/**
 * Selector de formato (1:1 / 9:16) + botón "Descargar Imagen".
 * La imagen se dibuja 100% en <canvas> desde el estado: nunca captura el DOM,
 * así los anuncios de la página jamás entran en el PNG.
 */
export default function ExportControls({
  render,
  fileName,
  shareText,
  disabled = false,
}: ExportControlsProps) {
  const [format, setFormat] = useState<ExportFormat>("square");
  const [busy, setBusy] = useState<"download" | "share" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const activeFormat = FORMATS.find((f) => f.id === format) ?? FORMATS[0];

  const handleDownload = async () => {
    if (busy || disabled) return;
    setBusy("download");
    setError(null);
    try {
      const blob = await render(format);
      downloadBlob(blob, fileName(format));
    } catch (err) {
      console.error("[creator] error al exportar", err);
      setError("No se pudo generar la imagen. Inténtalo de nuevo.");
    } finally {
      setBusy(null);
    }
  };

  const handleShare = async () => {
    if (busy || disabled) return;
    setBusy("share");
    setError(null);
    try {
      const blob = await render(format);
      const shared = await shareBlob(blob, fileName(format), shareText);
      if (!shared) {
        downloadBlob(blob, fileName(format));
      }
    } catch (err) {
      console.error("[creator] error al compartir", err);
      setError("No se pudo compartir la imagen. Inténtalo de nuevo.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section
      aria-label="Exportar imagen"
      className="surface rounded-3xl p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
              <ImageIcon className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-white">Descargar Imagen</h2>
              <p className="text-xs text-white/45">
                PNG en canvas nativo con marca de agua Animwhere. Sin anuncios dentro de la imagen.
              </p>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label="Formato de la imagen"
            className="mt-4 flex w-full max-w-xs gap-1.5 rounded-2xl border border-white/[0.08] bg-ink-950/60 p-1"
          >
            {FORMATS.map((option) => {
              const active = option.id === format;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFormat(option.id)}
                  className={cn(
                    "flex flex-1 flex-col items-center rounded-xl px-3 py-2 transition",
                    active
                      ? "bg-gradient-to-r from-brand-400 to-brand-600 text-ink-950 shadow-glow"
                      : "text-white/60 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <span className="font-display text-sm font-extrabold leading-none">
                    {option.label}
                  </span>
                  <span
                    className={cn(
                      "mt-1 text-[10px] font-semibold uppercase tracking-wide",
                      active ? "text-ink-950/70" : "text-white/35",
                    )}
                  >
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {canShare && (
            <button
              type="button"
              onClick={handleShare}
              disabled={Boolean(busy) || disabled}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm font-bold text-white transition hover:border-brand-400/40 hover:bg-white/[0.09] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy === "share" ? (
                <SpinnerIcon className="h-4 w-4" />
              ) : (
                <ShareIcon className="h-4 w-4" />
              )}
              Compartir
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            disabled={Boolean(busy) || disabled}
            title={activeFormat.hint}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-3 text-sm font-extrabold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy === "download" ? (
              <SpinnerIcon className="h-4 w-4" />
            ) : (
              <DownloadIcon className="h-4 w-4" />
            )}
            {busy === "download" ? "Generando imagen…" : "Descargar Imagen"}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200">
          {error}
        </p>
      )}
    </section>
  );
}
