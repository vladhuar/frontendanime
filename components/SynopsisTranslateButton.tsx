"use client";

import { useEffect, useState } from "react";

import { AlertIcon, GlobeIcon, SparklesIcon, SpinnerIcon } from "@/components/icons";

interface Props {
  slug: string;
  text: string;
}

interface TranslatorInstance {
  translate(input: string): Promise<string>;
  destroy?(): void;
}

interface ProgressEventLike {
  loaded: number;
  total: number;
}

interface TranslatorCreateOptions {
  sourceLanguage: string;
  targetLanguage: string;
  monitor?: (
    monitor: EventTarget & {
      addEventListener(
        type: "downloadprogress",
        listener: (event: Event & ProgressEventLike) => void,
      ): void;
    },
  ) => void;
}

interface TranslatorStatic {
  availability(options: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(options: TranslatorCreateOptions): Promise<TranslatorInstance>;
}

type WindowWithTranslator = Window & { Translator?: TranslatorStatic };

type Phase = "idle" | "checking" | "downloading" | "translating" | "done" | "error";

const CACHE_PREFIX = "aw:synopsis-es:v1";

// Hash FNV-1a de 32 bits: la clave cambia si el texto original cambia.
function textHash(value: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

function cacheKey(slug: string, text: string): string {
  return `${CACHE_PREFIX}:${slug}:${textHash(text)}`;
}

function readCache(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeCache(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // almacenamiento no disponible (modo privado/cuota): no es crítico
  }
}

/**
 * Fallback de traducción de sinopsis cuando el anime aún no tiene synopsis_es
 * en la base de datos. Usa la Translator API integrada en Chrome (en el
 * dispositivo) y guarda el resultado solo en localStorage. Nunca envía el
 * texto al backend.
 */
export default function SynopsisTranslateButton({ slug, text }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [translated, setTranslated] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  // Caché local por slug + hash del texto: si ya se tradujo en este
  // dispositivo, se muestra de inmediato sin volver a llamar a la API.
  useEffect(() => {
    const cached = readCache(cacheKey(slug, text));
    if (cached) {
      setTranslated(cached);
      setPhase("done");
    } else {
      setTranslated(null);
      setPhase("idle");
    }
    setProgress(null);
    setError(null);
    setShowOriginal(false);
  }, [slug, text]);

  async function handleTranslate() {
    const api = (window as WindowWithTranslator).Translator;
    if (!api) {
      setPhase("error");
      setError(
        "Tu navegador no tiene la traducción automática integrada. Prueba con Chrome actualizado de escritorio o Android, o usa la opción de traducir página del navegador.",
      );
      return;
    }

    setError(null);
    setProgress(null);
    setPhase("checking");

    try {
      const availability = await api.availability({ sourceLanguage: "en", targetLanguage: "es" });
      if (availability === "unavailable") {
        setPhase("error");
        setError(
          "Este navegador no puede traducir de inglés a español en este dispositivo ahora mismo.",
        );
        return;
      }

      if (availability === "downloadable" || availability === "downloading") {
        setPhase("downloading");
      }

      const translator = await api.create({
        sourceLanguage: "en",
        targetLanguage: "es",
        monitor(monitor) {
          monitor.addEventListener("downloadprogress", (event) => {
            setPhase("downloading");
            if (event.total > 0) {
              setProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
            }
          });
        },
      });

      setPhase("translating");
      setProgress(null);

      const result = (await translator.translate(text)).trim();
      translator.destroy?.();

      if (!result) {
        throw new Error("empty translation");
      }

      setTranslated(result);
      writeCache(cacheKey(slug, text), result);
      setShowOriginal(false);
      setPhase("done");
    } catch (err) {
      setPhase("error");
      if (err instanceof Error && err.name === "NotAllowedError") {
        setError(
          "El navegador necesita que permitas la descarga del modelo de traducción. Inténtalo de nuevo para continuar.",
        );
      } else {
        setError(
          "No se pudo traducir la sinopsis en este momento. Inténtalo otra vez o usa la traducción de página de tu navegador.",
        );
      }
    }
  }

  const busy = phase === "checking" || phase === "downloading" || phase === "translating";

  if (translated && phase === "done") {
    return (
      <div className="mt-3 max-w-2xl">
        {showOriginal ? (
          <p className="text-sm leading-relaxed text-white/65 sm:text-[0.95rem]">{text}</p>
        ) : (
          <p className="text-sm leading-relaxed text-white/75 sm:text-[0.95rem]">{translated}</p>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-white/35">
          <span className="inline-flex items-center gap-1.5">
            <GlobeIcon className="h-3.5 w-3.5 text-brand-300/80" />
            Traducción automática de tu navegador · solo en este dispositivo
          </span>
          <button
            type="button"
            onClick={() => setShowOriginal((v) => !v)}
            className="font-semibold text-brand-300/90 underline decoration-brand-300/30 underline-offset-2 transition hover:text-brand-200"
          >
            {showOriginal ? "Ver traducción" : "Ver original en inglés"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 max-w-2xl">
      <button
        type="button"
        onClick={handleTranslate}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-xl border border-brand-400/30 bg-brand-500/10 px-3.5 py-2 text-xs font-bold text-brand-200 transition hover:border-brand-400/50 hover:bg-brand-500/15 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
      >
        {busy ? (
          <SpinnerIcon className="h-3.5 w-3.5" />
        ) : (
          <SparklesIcon className="h-3.5 w-3.5" />
        )}
        {phase === "checking"
          ? "Comprobando traductor…"
          : phase === "downloading"
            ? progress !== null
              ? `Preparando traductor… ${progress}%`
              : "Preparando traductor…"
            : phase === "translating"
              ? "Traduciendo…"
              : "Traducir sinopsis al español"}
      </button>

      {phase === "error" && error && (
        <p
          role="alert"
          className="mt-2.5 flex items-start gap-2 text-xs leading-relaxed text-rose-200/85"
        >
          <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {phase !== "error" && !busy && (
        <p className="mt-2 text-[11px] leading-relaxed text-white/35">
          Sinopsis original en inglés. Se traduce en tu dispositivo con el traductor de Chrome; el
          texto no se envía al servidor.
        </p>
      )}
    </div>
  );
}
