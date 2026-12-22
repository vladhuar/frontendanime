"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { MAX_CREATOR_TITLE } from "@/lib/creator-file-drop";

interface Props {
  open: boolean;
  initialTitle: string;
  onClose: () => void;
  onSave: (title: string) => void;
}

/**
 * Diálogo ligero para cambiar el título de una portada dentro del creador.
 * El cambio es local: no modifica el catálogo ni el backend.
 */
export default function RenameTitleDialog({ open, initialTitle, onClose, onSave }: Props) {
  const [value, setValue] = useState(initialTitle);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setValue(initialTitle);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [open, initialTitle]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const clean = value.trim().slice(0, MAX_CREATOR_TITLE);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!clean) return;
    onSave(clean);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/80 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (!panelRef.current?.contains(event.target as Node)) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rename-title-heading"
        className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-ink-900 p-5 shadow-2xl"
      >
        <h2 id="rename-title-heading" className="font-display text-base font-bold text-white">
          Cambiar título
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-white/45">
          Solo cambia el nombre en tu Top o Tier List. El catálogo de Animwhere no se modifica.
        </p>

        <form onSubmit={submit} className="mt-4 space-y-3">
          <label
            htmlFor="rename-title-input"
            className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300"
          >
            Título
          </label>
          <input
            ref={inputRef}
            id="rename-title-input"
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={MAX_CREATOR_TITLE}
            autoComplete="off"
            placeholder="Ej: Jujutsu Kaisen, Mi película favorita…"
            className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] px-3.5 py-2.5 text-sm text-white placeholder:text-white/25 transition focus:border-brand-400/60 focus:bg-white/[0.06] focus:outline-none"
          />
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-white/70 transition hover:border-white/25 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!clean}
              className="rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2 text-xs font-extrabold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
