"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";

import {
  AlertIcon,
  CheckIcon,
  ChevronDownIcon,
  SpinnerIcon,
  VolumeIcon,
  XIcon,
} from "@/components/icons";
import { ClientApiError, createDubReport } from "@/lib/api-client";

const COMMON_PLATFORMS = [
  "Crunchyroll",
  "Netflix",
  "Prime Video",
  "Max",
  "Disney+",
  "Star+",
  "Claro video",
  "Anime Onegai",
  "HIDIVE",
];

interface Props {
  slug: string;
  animeTitle?: string;
  platforms?: string[];
  label?: string;
  variant?: "primary" | "ghost";
  className?: string;
}

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-ink-900/90 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 transition focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/10";

export default function DubReportModal({
  slug,
  animeTitle,
  platforms = [],
  label = "Reportar doblaje o plataforma",
  variant = "primary",
  className = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);

  const [platformChoice, setPlatformChoice] = useState("");
  const [customPlatform, setCustomPlatform] = useState("");
  const [hasDub, setHasDub] = useState(false);
  const [dubEpisodes, setDubEpisodes] = useState("");
  const [watchUrl, setWatchUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const platformOptions = useMemo(() => {
    const merged = [...platforms, ...COMMON_PLATFORMS];
    return Array.from(new Set(merged.filter(Boolean)));
  }, [platforms]);

  function openModal() {
    setPlatformChoice("");
    setCustomPlatform("");
    setHasDub(false);
    setDubEpisodes("");
    setWatchUrl("");
    setNotes("");
    setError(null);
    setSuccess(false);
    setSubmitting(false);
    setOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        setOpen(false);
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => selectRef.current?.focus(), 40);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open, submitting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const platform =
      platformChoice === "__other__" ? customPlatform.trim() : platformChoice.trim();

    if (!platform) {
      setError("Elige o escribe una plataforma.");
      return;
    }
    if (platform.length > 40) {
      setError("El nombre de la plataforma no puede superar los 40 caracteres.");
      return;
    }
    if (notes.length > 500) {
      setError("Las notas no pueden superar los 500 caracteres.");
      return;
    }
    const trimmedUrl = watchUrl.trim();
    if (trimmedUrl && !/^https:\/\//i.test(trimmedUrl)) {
      setError("El enlace debe empezar por https://.");
      return;
    }
    if (trimmedUrl.length > 500) {
      setError("El enlace no puede superar los 500 caracteres.");
      return;
    }
    const episodesNumber = hasDub && dubEpisodes.trim() !== "" ? Number(dubEpisodes) : 0;
    if (!Number.isInteger(episodesNumber) || episodesNumber < 0) {
      setError("Los episodios doblados deben ser un número entero mayor o igual a 0.");
      return;
    }

    setSubmitting(true);
    try {
      // El backend asigna siempre la región LATAM: no se envía país.
      await createDubReport({
        anime_slug: slug,
        platform_name: platform,
        notes: notes.trim() || undefined,
        has_latam_dub: hasDub,
        dub_episodes_count: episodesNumber,
        watch_url: trimmedUrl || undefined,
      });
      setSuccess(true);
    } catch (err) {
      if (err instanceof ClientApiError && err.status === 429) {
        setError(
          "Has enviado demasiados reportes en la última hora. Intenta de nuevo más tarde.",
        );
      } else if (err instanceof Error && err.name === "TypeError") {
        setError("No pudimos conectar con el servidor. Revisa tu conexión e inténtalo otra vez.");
      } else {
        setError(err instanceof Error ? err.message : "No se pudo enviar el reporte.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const triggerClass =
    variant === "primary"
      ? "bg-gradient-to-r from-brand-400 to-brand-600 text-ink-950 shadow-glow hover:from-brand-300 hover:to-brand-500"
      : "border border-white/10 bg-white/[0.04] text-white hover:border-brand-400/40 hover:bg-white/[0.08]";

  const modal =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto bg-black/70 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-modal-title"
              className="animate-pop relative w-full max-w-lg rounded-t-3xl border border-white/10 bg-ink-850 shadow-2xl sm:rounded-3xl"
            >
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Cerrar"
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/[0.1] hover:text-white disabled:opacity-40"
              >
                <XIcon className="h-4 w-4" />
              </button>

              {success ? (
                <div className="flex flex-col items-center px-6 py-12 text-center sm:px-10">
                  <span className="grid h-16 w-16 place-items-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                    <CheckIcon className="h-8 w-8" />
                  </span>
                  <h2
                    id="report-modal-title"
                    className="mt-5 font-display text-2xl font-extrabold text-white"
                  >
                    ¡Reporte enviado!
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/60">
                    Gracias por ayudar a la comunidad. Revisaremos tu aporte
                    {animeTitle ? (
                      <>
                        {" "}
                        sobre <span className="font-semibold text-white/85">{animeTitle}</span>
                      </>
                    ) : null}{" "}
                    antes de publicarlo.
                  </p>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="mt-7 inline-flex items-center justify-center rounded-xl bg-white/[0.07] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.12]"
                  >
                    Cerrar
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-5 sm:p-7" noValidate>
                  <div className="pr-10">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-300">
                      Comunidad
                    </p>
                    <h2
                      id="report-modal-title"
                      className="mt-1 font-display text-xl font-extrabold text-white sm:text-2xl"
                    >
                      Reportar doblaje o plataforma
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/55">
                      {animeTitle ? (
                        <>
                          Ayúdanos a confirmar dónde se puede ver{" "}
                          <span className="font-semibold text-white/85">{animeTitle}</span> en
                          Latinoamérica y si tiene doblaje latino.
                        </>
                      ) : (
                        "Ayúdanos a confirmar dónde se puede ver en Latinoamérica y si tiene doblaje latino."
                      )}
                    </p>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="report-platform"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50"
                      >
                        Plataforma
                      </label>
                      <div className="relative">
                        <select
                          id="report-platform"
                          ref={selectRef}
                          value={platformChoice}
                          onChange={(event) => setPlatformChoice(event.target.value)}
                          className={`${fieldClass} appearance-none pr-9 ${
                            platformChoice ? "" : "text-white/40"
                          }`}
                        >
                          <option value="" disabled className="bg-ink-800 text-white/50">
                            Selecciona una…
                          </option>
                          {platformOptions.map((name) => (
                            <option key={name} value={name} className="bg-ink-800 text-white">
                              {name}
                            </option>
                          ))}
                          <option value="__other__" className="bg-ink-800 text-white">
                            Otra plataforma…
                          </option>
                        </select>
                        <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                      </div>
                    </div>

                    {platformChoice === "__other__" && (
                      <div className="animate-fade-in">
                        <label
                          htmlFor="report-custom-platform"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50"
                        >
                          Nombre de la plataforma
                        </label>
                        <input
                          id="report-custom-platform"
                          type="text"
                          value={customPlatform}
                          onChange={(event) => setCustomPlatform(event.target.value)}
                          maxLength={40}
                          placeholder="Ej. Crunchyroll, Netflix…"
                          className={fieldClass}
                          autoComplete="off"
                        />
                      </div>
                    )}

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          htmlFor="report-notes"
                          className="text-xs font-semibold uppercase tracking-wider text-white/50"
                        >
                          Notas <span className="font-normal normal-case text-white/35">(opcional)</span>
                        </label>
                        <span
                          className={`text-[11px] tabular-nums ${
                            notes.length > 460 ? "text-brand-300" : "text-white/30"
                          }`}
                        >
                          {notes.length}/500
                        </span>
                      </div>
                      <textarea
                        id="report-notes"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        maxLength={500}
                        rows={3}
                        placeholder="Ej. Tiene doblaje latino desde la temporada 1, 12 episodios doblados."
                        className={`${fieldClass} resize-none`}
                      />
                    </div>

                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                      <input
                        type="checkbox"
                        checked={hasDub}
                        onChange={(event) => setHasDub(event.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-brand-500"
                      />
                      <span className="text-sm text-white/80">
                        Esta plataforma tiene <span className="font-semibold">doblaje latino</span>
                      </span>
                    </label>

                    {hasDub && (
                      <div className="animate-fade-in">
                        <label
                          htmlFor="report-dub-episodes"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50"
                        >
                          Episodios doblados{" "}
                          <span className="font-normal normal-case text-white/35">(opcional)</span>
                        </label>
                        <input
                          id="report-dub-episodes"
                          type="number"
                          min={0}
                          step={1}
                          inputMode="numeric"
                          value={dubEpisodes}
                          onChange={(event) => setDubEpisodes(event.target.value)}
                          placeholder="Ej. 12"
                          className={fieldClass}
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="report-watch-url"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50"
                      >
                        Enlace oficial{" "}
                        <span className="font-normal normal-case text-white/35">(opcional)</span>
                      </label>
                      <input
                        id="report-watch-url"
                        type="url"
                        value={watchUrl}
                        onChange={(event) => setWatchUrl(event.target.value)}
                        maxLength={500}
                        placeholder="https://www.crunchyroll.com/..."
                        className={fieldClass}
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-200"
                    >
                      <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <p className="mt-4 text-xs leading-relaxed text-white/35">
                    Tu reporte queda pendiente de revisión y aplica a Latinoamérica. No incluyas
                    datos personales.
                  </p>

                  <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={submitting}
                      className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 disabled:cursor-wait disabled:opacity-70"
                    >
                      {submitting && <SpinnerIcon className="h-4 w-4" />}
                      {submitting ? "Enviando…" : "Enviar reporte"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openModal}
        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition active:scale-[0.98] ${triggerClass} ${className}`}
      >
        <VolumeIcon className="h-4 w-4" />
        {label}
      </button>
      {modal}
    </>
  );
}
