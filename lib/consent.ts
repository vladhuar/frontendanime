"use client";

import { useEffect, useState } from "react";

export const CONSENT_STORAGE_KEY = "animwhere-cookie-consent";
export const CONSENT_CHANGE_EVENT = "animwhere:consent-change";
export const CONSENT_OPEN_EVENT = "animwhere:consent-open";

export type ConsentDecision = "accepted" | "rejected";

function isDecision(value: string | null): value is ConsentDecision {
  return value === "accepted" || value === "rejected";
}

export function readConsentDecision(): ConsentDecision | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return isDecision(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveConsentDecision(decision: ConsentDecision): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, decision);
  } catch {
    // localStorage bloqueado (modo privado, cookies desactivadas, etc.)
  }
  window.dispatchEvent(new CustomEvent<ConsentDecision>(CONSENT_CHANGE_EVENT, { detail: decision }));
}

export function requestConsentBanner(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

/**
 * Decisión de consentimiento del visitante.
 * `undefined` = aún no hidratado; `null` = sin decisión guardada.
 */
export function useConsentDecision(): ConsentDecision | null | undefined {
  const [decision, setDecision] = useState<ConsentDecision | null | undefined>(undefined);

  useEffect(() => {
    const sync = () => setDecision(readConsentDecision());
    sync();

    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<ConsentDecision | null>).detail;
      setDecision(isDecision(detail ?? null) ? detail : readConsentDecision());
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === CONSENT_STORAGE_KEY || event.key === null) sync();
    };

    window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return decision;
}
