"use client";

import { requestConsentBanner } from "@/lib/consent";

/** Permite reabrir el aviso de cookies para cambiar la decisión. */
export default function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={requestConsentBanner}
      className="text-left transition-colors hover:text-brand-300"
    >
      Configurar cookies
    </button>
  );
}
