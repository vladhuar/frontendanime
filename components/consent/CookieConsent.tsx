"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  CONSENT_OPEN_EVENT,
  readConsentDecision,
  saveConsentDecision,
  type ConsentDecision,
} from "@/lib/consent";

/**
 * Aviso de cookies no intrusivo (fixed, sin empujar el layout).
 * Los anuncios no se cargan hasta que el visitante pulsa «Aceptar».
 * La decisión puede cambiarse desde «Configurar cookies» en el footer.
 */
export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [decision, setDecision] = useState<ConsentDecision | null>(null);

  useEffect(() => {
    const sync = () => {
      const current = readConsentDecision();
      setDecision(current);
      setOpen(current === null);
    };
    sync();

    const onOpen = () => {
      setDecision(readConsentDecision());
      setOpen(true);
    };

    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  if (!open) return null;

  const choose = (value: ConsentDecision) => {
    saveConsentDecision(value);
    setDecision(value);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Preferencias de cookies"
      aria-live="polite"
      className="animate-fade-up fixed inset-x-0 bottom-0 z-[100] p-3 sm:p-4"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 rounded-2xl border border-white/10 bg-ink-900/95 p-4 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:p-5">
        <div className="min-w-0 flex-1 text-xs leading-relaxed text-white/65 sm:text-sm">
          <p className="font-display text-sm font-bold text-white sm:text-base">Cookies</p>
          <p className="mt-1">
            Usamos cookies necesarias para que el sitio funcione y, solo si las aceptas, cookies
            opcionales de terceros. Puedes cambiar tu decisión cuando quieras.{" "}
            <Link
              href="/cookies"
              className="font-semibold text-brand-300 underline underline-offset-2 transition-colors hover:text-brand-200"
            >
              Política de cookies
            </Link>{" "}
            ·{" "}
            <Link
              href="/privacidad"
              className="font-semibold text-brand-300 underline underline-offset-2 transition-colors hover:text-brand-200"
            >
              Privacidad
            </Link>
          </p>
          {decision && (
            <p className="mt-1 text-[11px] text-white/35">
              Decisión actual: {decision === "accepted" ? "aceptadas" : "rechazadas"}.
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {decision && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-2.5 text-xs font-semibold text-white/55 transition hover:bg-white/[0.06] hover:text-white"
            >
              Cerrar
            </button>
          )}
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.08]"
          >
            Rechazar
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 active:scale-[0.98]"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
